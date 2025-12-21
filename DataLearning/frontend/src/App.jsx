import React, { useState } from 'react';
import Navbar from './components/Navbar';
import UploadSection from './components/UploadSection';
import TaskSelection from './components/TaskSelection';
import AnalysisDashboard from './components/AnalysisDashboard';
import PredictionInterface from './components/PredictionInterface';
import { uploadDataset, analyzeDataset, trainModel } from './api';
import { Loader2 } from 'lucide-react';

function App() {
  const [step, setStep] = useState('upload'); // upload, task, analysis, predict
  const [datasetId, setDatasetId] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [trainingMetrics, setTrainingMetrics] = useState(null);
  const [plots, setPlots] = useState(null);
  const [modelId, setModelId] = useState(null);
  const [targetCol, setTargetCol] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUploadSuccess = async (file) => {
    setLoading(true);
    try {
      const data = await uploadDataset(file);
      setDatasetId(data.dataset_id);

      // Fetch analysis immediately to get columns
      const analysisData = await analyzeDataset(data.dataset_id);
      setAnalysis(analysisData);

      setStep('task');
    } catch (error) {
      console.error(error);
      alert("Error: " + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleStartTraining = async (target, task, method) => {
    setTargetCol(target);
    setLoading(true);
    try {
      const result = await trainModel(datasetId, target, task, method);
      setTrainingMetrics(result.metrics);
      setPlots(result.plots);
      setModelId(result.model_id);
      setStep('analysis');
    } catch (error) {
      console.error(error);
      alert("Training failed: " + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStep('upload');
    setDatasetId(null);
    setAnalysis(null);
    setTrainingMetrics(null);
    setPlots(null);
    setModelId(null);
    setTargetCol(null);
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <Navbar />
      <main className="container mx-auto px-4 py-8 pb-20">
        {loading && (
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
            <p className="text-xl font-medium">Processing...</p>
          </div>
        )}

        {step === 'upload' && (
          <div className="flex flex-col items-center justify-center space-y-8 mb-12">
            <div className="text-center space-y-4 max-w-3xl">
              <h2 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#FFD700] via-[#FBF9F2] to-[#FFD700] tracking-tight">
                Unlock Insights from Your Data
              </h2>
              <p className="text-xl text-[#FBF9F2]/80 font-light leading-relaxed">
                Upload your dataset, visualize trends, and train powerful models in minutes. <br />
                <span className="text-[#FFD700] font-medium">No coding required.</span>
              </p>
            </div>
            <UploadSection onUploadSuccess={handleUploadSuccess} />
          </div>
        )}

        {step === 'task' && analysis && (
          <TaskSelection
            columns={analysis.columns}
            onStartTraining={handleStartTraining}
          />
        )}

        {step === 'analysis' && analysis && trainingMetrics && (
          <AnalysisDashboard
            analysis={analysis}
            metrics={trainingMetrics}
            plots={plots}
            onProceed={() => setStep('predict')}
          />
        )}

        {step === 'predict' && modelId && analysis && (
          <PredictionInterface
            modelId={modelId}
            features={analysis.columns.filter(c => c !== targetCol)}
            dtypes={analysis.dtypes}
            onReset={handleReset}
          />
        )}
      </main>
    </div>
  );
}

export default App;
