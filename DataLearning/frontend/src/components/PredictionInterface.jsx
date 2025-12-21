import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import { predict } from '../api';

const PredictionInterface = ({ modelId, features, dtypes, onReset }) => {
  const [inputs, setInputs] = useState({});
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (feature, value) => {
    setInputs(prev => ({
      ...prev,
      [feature]: value
    }));
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Convert inputs based on dtypes if necessary, but backend handles simple casting usually.
      // However, for better API usage, let's try to parse numbers.
      const processedInputs = { ...inputs };
      features.forEach(f => {
        const type = dtypes[f];
        if ((type.includes('int') || type.includes('float')) && processedInputs[f]) {
          processedInputs[f] = Number(processedInputs[f]);
        }
      });

      const result = await predict(modelId, processedInputs);
      setPrediction(result.prediction);
    } catch (error) {
      console.error(error);
      alert("Prediction failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-2xl mx-auto"
    >
      <div className="bg-card border border-border rounded-xl p-8 shadow-lg">
        <div className="flex items-center gap-3 mb-8">
          <Sparkles className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold">Make Predictions</h2>
        </div>

        <form onSubmit={handlePredict} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {features.map(feature => (
              <div key={feature} className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">
                  {feature}
                </label>
                <input
                  type={dtypes[feature]?.includes('int') || dtypes[feature]?.includes('float') ? "number" : "text"}
                  step="any"
                  className="w-full p-3 rounded-lg bg-secondary border-none focus:ring-2 focus:ring-primary outline-none transition-all"
                  placeholder={`Enter ${feature}`}
                  onChange={(e) => handleInputChange(feature, e.target.value)}
                  required
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-primary text-primary-foreground rounded-lg font-bold shadow-lg hover:bg-primary/90 disabled:opacity-70 transition-all flex items-center justify-center gap-2"
          >
            {loading ? "Calculating..." : (
              <>
                Predict Result <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {prediction !== null && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 p-6 bg-success/10 border border-success/20 rounded-xl text-center"
          >
            <div className="text-sm text-muted-foreground uppercase tracking-wider mb-2">Prediction Result</div>
            <div className="text-4xl font-bold text-foreground">
              {typeof prediction === 'number' ? prediction.toFixed(4) : prediction}
            </div>
          </motion.div>
        )}

        <div className="mt-8 text-center">
          <button onClick={onReset} className="text-sm text-muted-foreground hover:text-primary underline">
            Start Over
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default PredictionInterface;
