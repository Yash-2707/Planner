import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/api/queryKeys';
import { plansApi } from '@/api/plans';
import { DailyPlanItem, Big3Selection } from '@/types';

export const usePlans = (date: string) => {
  return useQuery({
    queryKey: queryKeys.plans(date),
    queryFn: async () => {
      const { data } = await plansApi.list({ date });
      return data;
    },
  });
};

export const usePlansRange = (start: string, end: string) => {
  return useQuery({
    queryKey: queryKeys.plansRange(start, end),
    queryFn: async () => {
      const { data } = await plansApi.list({ date_range_start: start, date_range_end: end });
      return data;
    },
  });
};

export const useTogglePlanItem = (selectedDate: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => plansApi.toggle(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.plans(selectedDate) });
      const prev = queryClient.getQueryData<DailyPlanItem[]>(queryKeys.plans(selectedDate));
      
      if (prev) {
        queryClient.setQueryData<DailyPlanItem[]>(queryKeys.plans(selectedDate), (old) =>
          old?.map((item) => item.id === id ? { ...item, is_done: !item.is_done } : item)
        );
      }
      return { prev };
    },
    onError: (_, __, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(queryKeys.plans(selectedDate), ctx.prev);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['plans', 'daily'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
};

export const useConvertPlanItem = (selectedDate: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => plansApi.convert(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.plans(selectedDate) });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
};

export const useCreatePlanItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: Partial<DailyPlanItem>) => plansApi.create(values),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.plans(data.data.date) });
    },
  });
};

export const useUpdatePlanItem = (selectedDate: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...values }: { id: number } & Partial<DailyPlanItem>) => 
      plansApi.update(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.plans(selectedDate) });
    },
  });
};

export const useDeletePlanItem = (selectedDate: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => plansApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.plans(selectedDate) });
      queryClient.invalidateQueries({ queryKey: queryKeys.big3(selectedDate) });
    },
  });
};

export const useRollover = (selectedDate: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (action: 'tomorrow' | 'inbox') => plansApi.rollover(selectedDate, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.plans(selectedDate) });
      queryClient.invalidateQueries({ queryKey: ['inbox'] });
    },
  });
};

export const useBig3 = (date: string) => {
  return useQuery({
    queryKey: queryKeys.big3(date),
    queryFn: async () => {
      try {
        const { data } = await plansApi.big3.get(date);
        return data;
      } catch (e) {
        return null;
      }
    },
  });
};

export const useUpdateBig3 = (date: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<Big3Selection>) => plansApi.big3.update({ ...data, date }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.big3(date) });
    },
  });
};
