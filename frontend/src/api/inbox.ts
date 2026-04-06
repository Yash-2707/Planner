import client from './client';
import { InboxItem, DailyPlanItem, Task } from '@/types';

export const inboxApi = {
  list: (processed: boolean = false) => client.get<InboxItem[]>('/inbox/inbox_items/', { params: { processed } }),
  
  create: (data: Partial<InboxItem>) => client.post<InboxItem>('/inbox/inbox_items/', data),
  
  delete: (id: number) => client.delete(`/inbox/inbox_items/${id}/`),
  
  toDaily: (id: number, date: string, scheduledTime?: string, priority?: string) => 
    client.post<{ detail: string; item_id: number }>(`/inbox/inbox_items/${id}/to_daily/`, { date, scheduled_time: scheduledTime, priority }),
  
  toTask: (id: number, status?: string, priority?: string) => 
    client.post<{ detail: string; task_id: number }>(`/inbox/inbox_items/${id}/to_task/`, { status, priority }),
  
  bulkProcess: (ids: number[], action: 'to_daily' | 'delete', date?: string) => 
    client.post<{ detail: string }>('/inbox/inbox_items/bulk_process/', { ids, action, date })
};
