import client from './client';
import { Task, TaskLabel, Subtask, TaskStatus } from '@/types';

export const tasksApi = {
  list: (params?: { status?: TaskStatus; priority?: string; label?: number; goal_id?: number }) => 
    client.get<Task[]>('/tasks/', { params }),
  
  retrieve: (id: number) => client.get<Task>(`/tasks/${id}/`),
  
  create: (data: Partial<Task>) => client.post<Task>('/tasks/', data),
  
  update: (id: number, data: Partial<Task>) => client.patch<Task>(`/tasks/${id}/`, data),
  
  delete: (id: number) => client.delete(`/tasks/${id}/`),
  
  move: (id: number, status: TaskStatus) => 
    client.patch<Task>(`/tasks/${id}/move/`, { status }),
  
  reorder: (status: TaskStatus, orderedIds: number[]) => 
    client.post<{ detail: string }>('/tasks/reorder/', { status, ordered_ids: orderedIds }),
  
  incrementFocus: (id: number) => 
    client.patch<{ focus_sessions: number }>(`/tasks/${id}/focus_session/`),

  subtasks: {
    create: (taskId: number, title: string) => 
      client.post<Subtask>(`/tasks/${taskId}/subtasks/`, { title }),
    
    update: (taskId: number, id: number, data: Partial<Subtask>) => 
      client.patch<Subtask>(`/tasks/${taskId}/subtasks/${id}/`, data),
    
    delete: (taskId: number, id: number) => 
      client.delete(`/tasks/${taskId}/subtasks/${id}/`),
    
    toggle: (taskId: number, id: number) => 
      client.patch<Subtask>(`/tasks/${taskId}/subtasks/${id}/toggle/`),
  },

  labels: {
    list: () => client.get<TaskLabel[]>('/tasks/labels/'),
    create: (data: Partial<TaskLabel>) => client.post<TaskLabel>('/tasks/labels/', data),
    delete: (id: number) => client.delete(`/tasks/labels/${id}/`),
  }
};
