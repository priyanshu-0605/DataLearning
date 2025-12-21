import React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter
} from 'recharts';

const AnalysisDashboard = ({ analysis, metrics, plots, onProceed }) => {
  // Extract correlation data for visualization or basic stats
  // analysis.description contains mean, std, min, max

  const numericStats = Object.keys(analysis.description).map(col => ({
    name: col,
    mean: analysis.description[col].mean,
    std: analysis.description[col].std
  })).filter(item => item.mean !== null);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div className="flex gap-6 flex-wrap">
        {/* Metrics Card */}
        {metrics && (
          <div className="flex-1 min-w-[300px] bg-card border border-border p-6 rounded-xl shadow-sm">
            <h3 className="text-xl font-bold mb-4">Model Performance</h3>
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(metrics).map(([key, value]) => (
                <div key={key} className="bg-secondary/50 p-4 rounded-lg">
                  <div className="text-sm text-muted-foreground capitalize">{key.replace('_', ' ')}</div>
                  <div className="text-2xl font-bold text-primary">{typeof value === 'number' ? value.toFixed(4) : value}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Dataset Info Card */}
        <div className="flex-1 min-w-[300px] bg-card border border-border p-6 rounded-xl shadow-sm">
          <h3 className="text-xl font-bold mb-4">Dataset Overview</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-secondary/50 p-4 rounded-lg">
              <div className="text-sm text-muted-foreground">Rows</div>
              <div className="text-2xl font-bold">{analysis.rows}</div>
            </div>
            <div className="bg-secondary/50 p-4 rounded-lg">
              <div className="text-sm text-muted-foreground">Columns</div>
              <div className="text-2xl font-bold">{analysis.cols}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced EDA Plots */}
      {plots && (
        <div className="space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Target Distribution */}
            {plots.target_distribution && (
              <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
                <h3 className="text-xl font-bold mb-4">Target Distribution</h3>
                <img
                  src={`data:image/png;base64,${plots.target_distribution}`}
                  alt="Target Distribution"
                  className="w-full h-auto rounded-lg"
                />
              </div>
            )}

            {/* Target Pie Chart */}
            {plots.target_pie && (
              <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
                <h3 className="text-xl font-bold mb-4">Target Distribution (Pie)</h3>
                <img
                  src={`data:image/png;base64,${plots.target_pie}`}
                  alt="Target Pie Chart"
                  className="w-full h-auto rounded-lg"
                />
              </div>
            )}
          </div>

          {/* Correlation Heatmap */}
          {plots.correlation_heatmap && (
            <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
              <h3 className="text-xl font-bold mb-4">Feature Correlation Heatmap</h3>
              <img
                src={`data:image/png;base64,${plots.correlation_heatmap}`}
                alt="Correlation Heatmap"
                className="w-full h-auto rounded-lg"
              />
            </div>
          )}

          {/* Feature Relationships */}
          {plots.feature_relations && plots.feature_relations.length > 0 && (
            <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
              <h3 className="text-xl font-bold mb-4">Top Feature Relationships with Target</h3>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {plots.feature_relations.map((plot, index) => (
                  <div key={index} className="space-y-2">
                    <h4 className="font-medium text-muted-foreground text-sm uppercase">{plot.name}</h4>
                    <img
                      src={`data:image/png;base64,${plot.image}`}
                      alt={`Relationship with ${plot.name}`}
                      className="w-full h-auto rounded-lg border border-border"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Basic Metrics Chart */}
      {numericStats.length > 0 && (
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm h-[400px]">
          <h3 className="text-xl font-bold mb-6">Feature Distribution (Mean)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={numericStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--popover))',
                  borderColor: 'hsl(var(--border))',
                  borderRadius: 'var(--radius)',
                  color: 'hsl(var(--popover-foreground))'
                }}
                itemStyle={{ color: 'hsl(var(--primary))' }}
                cursor={{ fill: 'hsl(var(--muted)/0.2)' }}
              />
              <Bar
                dataKey="mean"
                fill="hsl(var(--primary))"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="flex justify-end">
        <button
          onClick={onProceed}
          className="px-8 py-3 bg-primary text-primary-foreground rounded-lg font-semibold shadow-lg hover:bg-primary/90 transition-all"
        >
          Proceed to Prediction
        </button>
      </div>

    </motion.div>
  );
};

export default AnalysisDashboard;
