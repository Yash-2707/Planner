import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/api/queryKeys';
import { inboxApi } from '@/api/inbox';
import { InboxItem } from '@/types';

export const useInbox = (processed: boolean = false) => {
  return useQuery({
    queryKey: queryKeys.inbox(processed),
    queryFn: async () => {
      const { data } = await inboxApi.list(processed);
      return data;
    },
  });
};

export const useCreateInboxItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<InboxItem>) => inboxApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inbox(false) });
    },
  });
};

export const useConvertInboxToDaily = (processed: boolean = false) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, date, scheduledTime, priority }: { id: number; date: string; scheduledTime?: string; priority?: string }) => 
      inboxApi.toDaily(id, date, scheduledTime, priority),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inbox'] });
      queryClient.invalidateQueries({ queryKey: ['plans', 'daily'] });
    },
  });
};

export const useConvertInboxToTask = (processed: boolean = false) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status, priority }: { id: number; status?: string; priority?: string }) => 
      inboxApi.toTask(id, status, priority),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inbox'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
};

export const useDeleteInboxItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => inboxApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inbox(false) });
    },
  });
};
