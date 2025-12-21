from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil
import os
import ml_utils

app = FastAPI(title="Data Learning API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

class TrainRequest(BaseModel):
    dataset_id: str
    target_col: str
    task: str
    method: str

class PredictRequest(BaseModel):
    model_id: str
    input_data: dict

@app.get("/")
def read_root():
    return {"message": "Welcome to Data Learning API"}

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    if not file.filename.endswith(('.csv', '.xlsx')):
        raise HTTPException(status_code=400, detail="Invalid file format")
    
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    return {"dataset_id": file.filename, "message": "File uploaded successfully"}

@app.get("/analyze/{dataset_id}")
def analyze_dataset(dataset_id: str):
    file_path = os.path.join(UPLOAD_DIR, dataset_id)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    try:
        df = ml_utils.load_dataset(file_path)
        analysis = ml_utils.perform_eda(df)
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/train")
def train_model_endpoint(request: TrainRequest):
    file_path = os.path.join(UPLOAD_DIR, request.dataset_id)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    try:
        result = ml_utils.train_model(file_path, request.target_col, request.task, request.method)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict")
def predict_endpoint(request: PredictRequest):
    try:
        prediction = ml_utils.predict(request.model_id, request.input_data)
        # Convert numpy types to native python for JSON serialization
        if hasattr(prediction, "item"):
            prediction = prediction.item()
        return {"prediction": prediction}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
