import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
);

interface VelocityChartProps {
  data: {
    date: string;
    completed_count: number;
  }[];
}

const VelocityChart: React.FC<VelocityChartProps> = ({ data }) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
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
    scales: {
      x: {
        grid: { display: false },
        ticks: { 
          font: { size: 10, weight: 'bold' as const, family: 'Inter' },
          color: '#94a3b8' 
        },
      },
      y: {
        grid: { color: '#f1f5f9' },
        ticks: { 
          font: { size: 10, weight: 'bold' as const, family: 'Inter' },
          color: '#94a3b8',
          stepSize: 1
        },
        beginAtZero: true,
      },
    },
  };

  const safeData = Array.isArray(data) ? data : [];

  const chartData = {
    labels: safeData.map(d => (d?.date ? d.date.slice(5) : '')),
    datasets: [
      {
        fill: true,
        label: 'Tasks Completed',
        data: safeData.map(d => d?.completed_count || 0),
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.05)',
        tension: 0.4,
        pointBackgroundColor: '#2563eb',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  return (
    <div className="w-full h-[300px] bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm relative group overflow-hidden">
       <div className="absolute top-6 left-6 z-10">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-1">Weekly Velocity</h3>
          <p className="text-[10px] font-bold text-slate-400">Total tasks completed per day</p>
       </div>
       <div className="w-full h-full pt-16">
          <Line options={options} data={chartData} />
       </div>
    </div>
  );
};

export default VelocityChart;
