import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, Activity, Binary, BarChart } from 'lucide-react';
import { cn } from '../lib/utils';

const METHOD_OPTIONS = {
  classification: [
    { id: 'random_forest', name: 'Random Forest', description: 'Robust ensemble method' },
    { id: 'logistic_regression', name: 'Logistic Regression', description: 'Simple and interpretable' },
    { id: 'svm', name: 'Support Vector Machine', description: 'Effective in high dimensions' },
    { id: 'gradient_boosting', name: 'Gradient Boosting', description: 'High performance boosting' },
    { id: 'adaboost', name: 'AdaBoost', description: 'Adaptive boosting algorithm' },
    { id: 'knn', name: 'K-Nearest Neighbors', description: 'Instance-based learning' },
    { id: 'decision_tree', name: 'Decision Tree', description: 'Simple tree-based model' },
    { id: 'naive_bayes', name: 'Naive Bayes', description: 'Probabilistic classifier' },
  ],
  regression: [
    { id: 'random_forest', name: 'Random Forest Regressor', description: 'Handles non-linear data well' },
    { id: 'linear_regression', name: 'Linear Regression', description: 'Basic baseline model' },
    { id: 'svr', name: 'Support Vector Regression', description: 'Robust performance' },
    { id: 'gradient_boosting', name: 'Gradient Boosting', description: 'High performance boosting' },
    { id: 'ridge', name: 'Ridge Regression', description: 'L2 Regularization' },
    { id: 'lasso', name: 'Lasso Regression', description: 'L1 Regularization' },
    { id: 'elastic_net', name: 'ElasticNet', description: 'Combined L1/L2 Regularization' },
    { id: 'decision_tree', name: 'Decision Tree', description: 'Tree-based regression' },
    { id: 'knn', name: 'K-Nearest Neighbors', description: 'Instance-based regression' },
  ]
};

const TaskSelection = ({ columns, onStartTraining }) => {
  const [targetCol, setTargetCol] = useState('');
  const [task, setTask] = useState(''); // 'classification' | 'regression'
  const [method, setMethod] = useState('');

  const handleSubmit = () => {
    if (targetCol && task && method) {
      onStartTraining(targetCol, task, method);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-8"
    >
      <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
        <h2 className="text-2xl font-bold mb-6">Configuration</h2>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Target Column Selection */}
          <div className="space-y-4">
            <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              1. Select Target Column
            </label>
            <select
              className="w-full p-3 rounded-lg bg-black/40 border border-[#FFD700]/30 text-white focus:ring-2 focus:ring-[#FFD700] outline-none transition-all backdrop-blur-md shadow-lg"
              value={targetCol}
              onChange={(e) => setTargetCol(e.target.value)}
            >
              <option value="" className="bg-black text-white">-- Select Column --</option>
              {columns.map(col => (
                <option key={col} value={col} className="bg-black text-white">{col}</option>
              ))}
            </select>
          </div>

          {/* Task Selection */}
          <div className="space-y-4">
            <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              2. Select Task Type
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => {
                  console.log("Task selected: classification");
                  setTask('classification');
                  setMethod('');
                }}
                className={cn(
                  "p-4 rounded-lg border text-left transition-all hover:border-primary/50",
                  task === 'classification' ? "border-primary bg-primary/10" : "border-border bg-card"
                )}
              >
                <Binary className="w-6 h-6 mb-2 text-primary" />
                <div className="font-semibold">Classification</div>
                <div className="text-xs text-muted-foreground">Predict categories</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  console.log("Task selected: regression");
                  setTask('regression');
                  setMethod('');
                }}
                className={cn(
                  "p-4 rounded-lg border text-left transition-all hover:border-primary/50",
                  task === 'regression' ? "border-primary bg-primary/10" : "border-border bg-card"
                )}
              >
                <Activity className="w-6 h-6 mb-2 text-primary" />
                <div className="font-semibold">Regression</div>
                <div className="text-xs text-muted-foreground">Predict values</div>
              </button>
            </div>
          </div>
        </div>

        {/* Method Selection */}
        {task && METHOD_OPTIONS[task] && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-8 space-y-4"
          >
            <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              3. Select Method
            </label>
            <div className="grid gap-4 md:grid-cols-3">
              {METHOD_OPTIONS[task].map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => {
                    console.log("Method selected:", opt.id);
                    setMethod(opt.id);
                  }}
                  className={cn(
                    "p-4 rounded-lg border text-left transition-all hover:border-primary/50",
                    method === opt.id ? "border-primary bg-primary/10" : "border-border bg-card"
                  )}
                >
                  <div className="font-semibold">{opt.name}</div>
                  <div className="text-xs text-muted-foreground">{opt.description}</div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={!targetCol || !task || !method}
            className="px-8 py-3 bg-primary text-primary-foreground rounded-lg font-semibold shadow-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Start Analysis & Training
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default TaskSelection;
