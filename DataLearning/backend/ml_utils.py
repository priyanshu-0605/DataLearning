import pandas as pd
import numpy as np
import os
import joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.impute import SimpleImputer
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor, GradientBoostingClassifier, GradientBoostingRegressor, AdaBoostClassifier
from sklearn.linear_model import LogisticRegression, LinearRegression, Ridge, Lasso, ElasticNet
from sklearn.svm import SVC, SVR
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor
from sklearn.neighbors import KNeighborsClassifier, KNeighborsRegressor
from sklearn.naive_bayes import GaussianNB
from sklearn.metrics import accuracy_score, f1_score, mean_squared_error, r2_score
import matplotlib.pyplot as plt
import seaborn as sns
import io
import base64

MODELS_DIR = "models"
os.makedirs(MODELS_DIR, exist_ok=True)

def load_dataset(file_path):
    if file_path.endswith('.csv'):
        return pd.read_csv(file_path)
    elif file_path.endswith('.xlsx'):
        return pd.read_excel(file_path)
    else:
        raise ValueError("Unsupported file format")

def perform_eda(df):
    description = df.describe(include='all').to_dict()
    
    # Handle NaN for json serialization
    # Fill NaN in description
    for col, stats in description.items():
        for stat_name, value in stats.items():
            if pd.isna(value):
                description[col][stat_name] = None

    numeric_df = df.select_dtypes(include=[np.number])
    correlation = {}
    if not numeric_df.empty:
        # Fill NaNs before correlation
        corr_df = numeric_df.corr()
        # Replace NaNs in correlation matrix (e.g. constant columns) with 0 or None
        corr_df = corr_df.fillna(0)
        correlation = corr_df.to_dict()

    # Get sample data for histograms/scatter
    # Limit to first 100 rows or random sample for frontend performance
    sample = df.head(500).replace({np.nan: None}).to_dict(orient='records')
    
    return {
        "description": description,
        "correlation": correlation,
        "columns": list(df.columns),
        "dtypes": {k: str(v) for k, v in df.dtypes.items()},
        "sample": sample,
        "rows": len(df),
        "cols": len(df.columns)
    }

from sklearn.preprocessing import LabelEncoder, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline

def preprocess_data(df, target_col, task):
    # Separate Features and Target
    X = df.drop(columns=[target_col])
    y = df[target_col]
    
    # 1. Drop ID-like columns (high cardinality string columns)
    # Heuristic: unique values == len(df) and dtype object
    cols_to_drop = []
    for col in X.columns:
        if X[col].dtype == 'object' or X[col].dtype == 'string':
            if X[col].nunique() >= len(X) * 0.95: # 95% unique, likely ID
                cols_to_drop.append(col)
    
    if cols_to_drop:
        print(f"Dropping ID-like columns: {cols_to_drop}")
        X = X.drop(columns=cols_to_drop)
    
    # Handle Missing Values & Encoding
    num_cols = X.select_dtypes(include=[np.number]).columns
    cat_cols = X.select_dtypes(exclude=[np.number]).columns
    
    # Pipelines
    num_pipeline = Pipeline([
        ('imputer', SimpleImputer(strategy='mean')),
    ])
    
    cat_pipeline = Pipeline([
        ('imputer', SimpleImputer(strategy='most_frequent')),
        ('encoder', OneHotEncoder(handle_unknown='ignore', sparse_output=False))
    ])
    
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', num_pipeline, num_cols),
            ('cat', cat_pipeline, cat_cols)
        ]
    )
    
    # Fit transform Features
    X_processed = preprocessor.fit_transform(X)
    
    # Get feature names after encoding
    feature_names = []
    if len(num_cols) > 0:
        feature_names.extend(num_cols)
    if len(cat_cols) > 0:
        # cat_pipeline.named_steps['encoder'] needs to be fitted
        # We access it from preprocessor
        cat_encoder = preprocessor.named_transformers_['cat'].named_steps['encoder']
        feature_names.extend(cat_encoder.get_feature_names_out(cat_cols))
        
    X_df = pd.DataFrame(X_processed, columns=feature_names)

    # Handle Target
    label_encoder = None
    if task == 'classification':
        label_encoder = LabelEncoder()
        y = label_encoder.fit_transform(y)
    elif task == 'regression':
         # Ensure target is numeric
         y = pd.to_numeric(y, errors='coerce')
         # Drop rows where target became NaN
         if y.isnull().any():
             # We need to sync X and y dropping
             mask = ~y.isnull()
             X_df = X_df[mask]
             y = y[mask]

    if len(y) == 0:
        if task == 'regression':
             raise ValueError(f"No data remains after preprocessing. You selected '{target_col}' for Regression, but it appears to contain non-numeric data. Please select a numeric column for Regression or switch to Classification.")
        else:
             raise ValueError(f"No data remains after preprocessing. The target column '{target_col}' might be entirely missing or invalid.")


    return X_df, y, label_encoder, preprocessor

def generate_advanced_eda(df, target_col, task):
    plots = {}
    
    # Use non-interactive backend
    plt.switch_backend('Agg')
    
    # Set plotting style for Glossy Black & Gold
    plt.style.use('dark_background')
    plt.rcParams.update({
        'axes.facecolor': '#000000',
        'figure.facecolor': '#000000',
        'text.color': '#FFD700',
        'axes.labelcolor': '#FFD700',
        'xtick.color': '#FBF9F2',
        'ytick.color': '#FBF9F2',
        'grid.color': '#333333',
        'axes.edgecolor': '#FFD700',
        'axes.prop_cycle': plt.cycler(color=['#FFD700', '#FBF9F2', '#D4AF37', '#B8860B', '#FFFacd'])
    })
    
    try:
        # 1. Target Distribution
        plt.figure(figsize=(10, 6))
        if task == 'classification':
             if df[target_col].nunique() < 20: # Only plot if reasonable number of classes
                # Bar Chart
                sns.countplot(x=target_col, data=df, palette='YlOrBr')
                plt.title(f'Distribution of Target: {target_col}', color='#FFD700')
                plt.xticks(rotation=45, color='#FBF9F2')
                plt.yticks(color='#FBF9F2')
                
                # Save to buffer
                buf = io.BytesIO()
                plt.savefig(buf, format='png', bbox_inches='tight')
                plots['target_distribution'] = base64.b64encode(buf.getvalue()).decode('utf-8')
                plt.close()
                
                # Pie Chart
                plt.figure(figsize=(8, 8))
                df[target_col].value_counts().plot.pie(autopct='%1.1f%%', startangle=90, cmap='YlOrBr', textprops={'color': '#000000'}) # Black text on gold pie
                plt.title(f'Pie Chart of Target: {target_col}', color='#FFD700')
                plt.ylabel('')
                buf = io.BytesIO()
                plt.savefig(buf, format='png', bbox_inches='tight')
                plots['target_pie'] = base64.b64encode(buf.getvalue()).decode('utf-8')
                plt.close()

        elif task == 'regression':
            sns.histplot(df[target_col], kde=True, color='#FFD700')
            plt.title(f'Distribution of Target: {target_col}', color='#FFD700')
            
            buf = io.BytesIO()
            plt.savefig(buf, format='png', bbox_inches='tight')
            plots['target_distribution'] = base64.b64encode(buf.getvalue()).decode('utf-8')
            plt.close()
            
        # 2. Correlation Heatmap (Numerical)
        numeric_df = df.select_dtypes(include=[np.number])
        if not numeric_df.empty and numeric_df.shape[1] > 1:
            plt.figure(figsize=(12, 10))
            corr = numeric_df.corr()
            sns.heatmap(corr, annot=True, fmt='.2f', cmap='YlOrBr', square=True, cbar_kws={'label': 'Correlation'})
            plt.title('Feature Correlation Heatmap', color='#FFD700')
            
            buf = io.BytesIO()
            plt.savefig(buf, format='png', bbox_inches='tight')
            plots['correlation_heatmap'] = base64.b64encode(buf.getvalue()).decode('utf-8')
            plt.close()
            
        # 3. Feature vs Target Relationships
        # Limit to top 5 correlated features (if regression) or just top 5 numeric for classification
        if task == 'regression':
            # Calculate correlation with target
            correlations = numeric_df.corrwith(df[target_col]).abs().sort_values(ascending=False)
            top_features = correlations.index[1:6] # Skip target itself
            
            feature_plots = []
            for feat in top_features:
                plt.figure(figsize=(8, 6))
                sns.scatterplot(x=feat, y=target_col, data=df, alpha=0.6, color='#FFD700')
                plt.title(f'{feat} vs {target_col}', color='#FFD700')
                
                buf = io.BytesIO()
                plt.savefig(buf, format='png', bbox_inches='tight')
                feature_plots.append({
                    "name": feat,
                    "image": base64.b64encode(buf.getvalue()).decode('utf-8')
                })
                plt.close()
            plots['feature_relations'] = feature_plots
            
        elif task == 'classification':
             # Box plots for top numeric features split by target class
             # Only if we have numeric features
             num_cols = numeric_df.columns
             num_cols = [c for c in num_cols if c != target_col]
             
             feature_plots = []
             # Take up to 5 numeric features
             for feat in num_cols[:5]:
                plt.figure(figsize=(8, 6))
                sns.boxplot(x=target_col, y=feat, data=df, palette='YlOrBr')
                plt.title(f'{feat} Distribution by {target_col}', color='#FFD700')
                plt.xticks(rotation=45, color='#FBF9F2')
                plt.yticks(color='#FBF9F2')
                
                buf = io.BytesIO()
                plt.savefig(buf, format='png', bbox_inches='tight')
                feature_plots.append({
                    "name": feat,
                    "image": base64.b64encode(buf.getvalue()).decode('utf-8')
                })
                plt.close()
             plots['feature_relations'] = feature_plots

    except Exception as e:
        print(f"Error generating plots: {e}")
        # Don't fail the whole request if plotting fails
        pass

    return plots

def train_model(dataset_path, target_col, task, method):
    df = load_dataset(dataset_path)
    X, y, label_encoder, preprocessor = preprocess_data(df, target_col, task)
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Generate Advanced EDA Plots (before splitting/training, using full dataset)
    plots = generate_advanced_eda(df, target_col, task)

    model = None
    if task == 'classification':
        if method == 'logistic_regression':
            model = LogisticRegression(max_iter=1000)
        elif method == 'random_forest':
            model = RandomForestClassifier()
        elif method == 'svm':
            model = SVC()
        elif method == 'gradient_boosting':
            model = GradientBoostingClassifier()
        elif method == 'adaboost':
            model = AdaBoostClassifier()
        elif method == 'knn':
            model = KNeighborsClassifier()
        elif method == 'decision_tree':
            model = DecisionTreeClassifier()
        elif method == 'naive_bayes':
            model = GaussianNB()
        else:
            raise ValueError(f"Unknown method: {method}")
            
        model.fit(X_train, y_train)
        preds = model.predict(X_test)
        metrics = {
            "accuracy": accuracy_score(y_test, preds),
            "f1_score": f1_score(y_test, preds, average='weighted')
        }
        
    elif task == 'regression':
        if method == 'linear_regression':
            model = LinearRegression()
        elif method == 'random_forest':
            model = RandomForestRegressor()
        elif method == 'svr':
            model = SVR()
        elif method == 'gradient_boosting':
            model = GradientBoostingRegressor()
        elif method == 'ridge':
            model = Ridge()
        elif method == 'lasso':
            model = Lasso()
        elif method == 'elastic_net':
            model = ElasticNet()
        elif method == 'decision_tree':
            model = DecisionTreeRegressor()
        elif method == 'knn':
            model = KNeighborsRegressor()
        else:
            raise ValueError(f"Unknown method: {method}")
            
        model.fit(X_train, y_train)
        preds = model.predict(X_test)
        metrics = {
            "rmse": np.sqrt(mean_squared_error(y_test, preds)),
            "r2_score": r2_score(y_test, preds)
        }
        
    # Save Model
    model_id = f"{task}_{method}_{np.random.randint(1000, 9999)}"
    model_path = os.path.join(MODELS_DIR, f"{model_id}.joblib")
    joblib.dump({
        "model": model, 
        "label_encoder": label_encoder,
        "preprocessor": preprocessor,
        "feature_names": list(X.columns)
    }, model_path)
    
    return {"model_id": model_id, "metrics": metrics, "plots": plots}

def predict(model_id, input_data):
    # input_data is a dict {feature: value}
    model_path = os.path.join(MODELS_DIR, f"{model_id}.joblib")
    if not os.path.exists(model_path):
        raise ValueError("Model not found")
        
    saved_data = joblib.load(model_path)
    model = saved_data["model"]
    label_encoder = saved_data.get("label_encoder")
    preprocessor = saved_data.get("preprocessor")
    
    input_df = pd.DataFrame([input_data])
    
    # Preprocessing
    if preprocessor:
        # Preprocessor expects specific columns. 
        # But for prediction, input_data might just have the raw fields.
        # We need to ensure input_df has the same columns as the original training data 
        # (excluding target) that went INTO the preprocessor.
        # Since we don't save the original X columns before preprocess, we rely on input_data matching keys.
        # Ideally we valid against input schema.
        
        # Transform using the pipeline
        input_processed = preprocessor.transform(input_df)
        
        # The model was trained on the output of preprocessor (which is a numpy array or dense matrix)
        # So we pass it directly to predict
        prediction = model.predict(input_processed)
    else:
        # Fallback if old model without preprocessor (shouldn't happen with new code)
        # ... logic as before ...
        pass
    
    if label_encoder:
        prediction = label_encoder.inverse_transform(prediction)
        
    return prediction[0]
