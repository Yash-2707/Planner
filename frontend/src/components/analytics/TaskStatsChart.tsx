import React from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

interface TaskStatsChartProps {
  data: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
}

const TaskStatsChart: React.FC<TaskStatsChartProps> = ({ data }) => {
  const chartData = {
    labels: ['Critical', 'High', 'Medium', 'Low'],
    datasets: [
      {
        data: [data.critical, data.high, data.medium, data.low],
        backgroundColor: [
          '#f43f5e', // rose-500
          '#f59e0b', // amber-500
          '#3b82f6', // blue-500
          '#94a3b8', // slate-400
        ],
        borderColor: '#ffffff',
        borderWidth: 4,
        hoverOffset: 12,
        borderRadius: 8,
      },
    ],
  };

  const options = {
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 24,
          usePointStyle: true,
          pointStyle: 'circle',
          font: { size: 10, weight: 'bold' as const, family: 'Inter' },
          color: '#64748b',
        },
      },
      tooltip: {
        backgroundColor: '#0f172a',
        padding: 12,
        titleFont: { size: 10, weight: 'bold' as const, family: 'Inter' },
        bodyFont: { size: 12, weight: 'bold' as const, family: 'Inter' },
        cornerRadius: 12,
        displayColors: false,
      },
    },
    cutout: '65%',
    maintainAspectRatio: false,
  };

  const total = Object.values(data).reduce((a, b) => a + b, 0);

  return (
    <div className="w-full h-[360px] bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm relative group overflow-hidden">
       <div className="text-center mb-8">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-1">Priority Distribution</h3>
          <p className="text-[10px] font-bold text-slate-400">Task breakdown by intensity</p>
       </div>
       
       <div className="relative h-48">
          <Doughnut data={chartData} options={options} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -mt-4 text-center">
             <span className="text-3xl font-[900] text-slate-900 tracking-tighter">{total}</span>
             <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">Total Tasks</p>
          </div>
       </div>
    </div>
  );
};

export default TaskStatsChart;
