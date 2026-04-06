import client from './client';
import { DailyPlanItem, Big3Selection } from '@/types';

export const plansApi = {
  list: (params?: { date?: string; date_range_start?: string; date_range_end?: string }) => 
    client.get<DailyPlanItem[]>('/plans/daily/', { params }),
  
  create: (data: Partial<DailyPlanItem>) => client.post<DailyPlanItem>('/plans/daily/', data),
  
  update: (id: number, data: Partial<DailyPlanItem>) => client.patch<DailyPlanItem>(`/plans/daily/${id}/`, data),
  
  delete: (id: number) => client.delete(`/plans/daily/${id}/`),
  
  toggle: (id: number) => client.patch<DailyPlanItem>(`/plans/daily/${id}/toggle/`),
  
  convert: (id: number) => client.post<{ plan_item: DailyPlanItem; task: any }>(`/plans/daily/${id}/convert/`),
  
  link: (id: number, milestoneId: number | null) => 
    client.patch<DailyPlanItem>(`/plans/daily/${id}/link/`, { milestone: milestoneId }),
  
  rollover: (date: string, action: 'tomorrow' | 'inbox') => 
    client.post<{ moved: number; to_inbox: number }>('/plans/daily/rollover/', { date, action }),

  big3: {
    get: (date: string) => client.get<Big3Selection>('/plans/big3/', { params: { date } }),
    update: (data: Partial<Big3Selection>) => client.put<Big3Selection>('/plans/big3/', data),
    status: (date: string) => client.get<{ slots_done: number; all_done: boolean; slots: any[] }>('/plans/big3/status/', { params: { date } }),
  }
};
