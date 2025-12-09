import React from 'react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend } from 'recharts';
import { PipelineMetrics } from '../types';

interface MetricsDisplayProps {
  metrics: PipelineMetrics;
}

export const MetricsDisplay: React.FC<MetricsDisplayProps> = ({ metrics }) => {
  const data = [
    { subject: 'Consistency', A: metrics.consistency_score * 100, fullMark: 100 },
    { subject: 'GPU Util', A: metrics.gpu_utilization, fullMark: 100 },
    { subject: 'Throughput', A: (metrics.throughput_fps / 60) * 100, fullMark: 100 },
    { subject: 'VRAM Eff.', A: (1 - (metrics.vram_peak / 80)) * 100, fullMark: 100 },
    { subject: 'Accuracy', A: metrics.semantic_accuracy * 100, fullMark: 100 },
    { subject: 'Dynamic Range', A: 95, fullMark: 100 },
  ];

  return (
    <div className="h-full w-full bg-[#0a0a0b] border border-gray-800 rounded-sm p-4 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-purple-600 opacity-20"></div>
        <h3 className="text-xs font-mono uppercase tracking-widest text-gray-500 mb-2">System Performance Telemetry</h3>
        <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
                <PolarGrid stroke="#333" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#666', fontSize: 10, fontFamily: 'monospace' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                    name="Current Batch"
                    dataKey="A"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    fill="#3b82f6"
                    fillOpacity={0.2}
                />
                </RadarChart>
            </ResponsiveContainer>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="flex justify-between items-center border-b border-gray-800 pb-1">
                <span className="text-gray-500">VRAM PEAK</span>
                <span className="text-emerald-400">{metrics.vram_peak.toFixed(1)} GB</span>
            </div>
            <div className="flex justify-between items-center border-b border-gray-800 pb-1">
                <span className="text-gray-500">FPS</span>
                <span className="text-blue-400">{metrics.throughput_fps.toFixed(1)}</span>
            </div>
        </div>
    </div>
  );
};
