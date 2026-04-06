import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/api/queryKeys';
import { tasksApi } from '@/api/tasks';
import { Task, TaskLabel, TaskStatus } from '@/types';

export const useTasks = (filters?: any) => {
  return useQuery({
    queryKey: queryKeys.tasks(filters),
    queryFn: async () => {
      const { data } = await tasksApi.list(filters);
      return data;
    },
  });
};

export const useTaskDetail = (id: number) => {
  return useQuery({
    queryKey: queryKeys.task(id),
    queryFn: async () => {
      const { data } = await tasksApi.retrieve(id);
      return data;
    },
  });
};

export const useLabels = () => {
  return useQuery({
    queryKey: queryKeys.labels(),
    queryFn: async () => {
      const { data } = await tasksApi.labels.list();
      return data;
    },
  });
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: Partial<Task>) => tasksApi.create(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
};

export const useMoveTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: number, status: TaskStatus }) => 
      tasksApi.move(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
};

export const useReorderTasks = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ status, orderedIds }: { status: TaskStatus, orderedIds: number[] }) => 
      tasksApi.reorder(status, orderedIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...values }: Partial<Task> & { id: number }) => 
      tasksApi.update(id, values),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.task(data.data.id) });
    },
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => tasksApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
};

export const useTaskFocus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => tasksApi.incrementFocus(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.task(id) });
    },
  });
};

export const useToggleSubtask = (taskId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (subtaskId: number) => tasksApi.subtasks.toggle(taskId, subtaskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.task(taskId) });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
};
