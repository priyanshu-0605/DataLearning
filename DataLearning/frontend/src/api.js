import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const uploadDataset = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const analyzeDataset = async (datasetId) => {
  const response = await api.get(`/analyze/${datasetId}`);
  return response.data;
};

export const trainModel = async (datasetId, targetCol, task, method) => {
  const response = await api.post('/train', {
    dataset_id: datasetId,
    target_col: targetCol,
    task,
    method
  });
  return response.data;
};

export const predict = async (modelId, inputData) => {
  const response = await api.post('/predict', {
    model_id: modelId,
    input_data: inputData
  });
  return response.data;
};

export default api;
