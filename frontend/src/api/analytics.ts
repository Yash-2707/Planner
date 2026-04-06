import client from './client';
import { HeatmapDay, StreakData } from '@/types';

export const analyticsApi = {
  dailySummary: (date: string) => client.get('/analytics/daily-summary/', { params: { date } }),
  
  weeklySummary: (weekStart: string) => client.get('/analytics/weekly-summary/', { params: { week_start: weekStart } }),
  
  monthlySummary: (month: number, year: number) => 
    client.get('/analytics/monthly-summary/', { params: { month, year } }),
  
  velocity: () => client.get<{ week_start: string; rate: number }[]>('/analytics/velocity/'),
  
  taskStats: () => client.get('/analytics/task-stats/'),
  
  streak: () => client.get<StreakData>('/analytics/streak/'),
  
  heatmap: (year: number) => client.get<{ year: number; days: HeatmapDay[] }>('/analytics/heatmap/', { params: { year } }),
};
