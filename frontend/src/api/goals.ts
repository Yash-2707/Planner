import client from './client';
import { MonthlyGoal, WeeklyMilestone } from '@/types';

export const goalsApi = {
  list: (params?: any) => client.get<MonthlyGoal[]>('/goals/monthly/', { params }),
  retrieve: (id: number) => client.get<MonthlyGoal>(`/goals/monthly/${id}/`),
  create: (data: Partial<MonthlyGoal>) => client.post<MonthlyGoal>('/goals/monthly/', data),
  update: (id: number, data: Partial<MonthlyGoal>) => client.patch<MonthlyGoal>(`/goals/monthly/${id}/`, data),
  delete: (id: number) => client.delete(`/goals/monthly/${id}/`),
  
  milestones: {
    create: (data: Partial<WeeklyMilestone>) => client.post<WeeklyMilestone>('/goals/milestones/', data),
    update: (id: number, data: Partial<WeeklyMilestone>) => client.patch<WeeklyMilestone>(`/goals/milestones/${id}/`, data),
    delete: (id: number) => client.delete(`/goals/milestones/${id}/`),
  }
};
