import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import client from '@/api/client';
import { queryKeys } from '@/api/queryKeys';
import { MonthlyGoal, WeeklyMilestone, GoalColor } from '@/types';

export const useGoals = (month: number, year: number) => {
  return useQuery({
    queryKey: queryKeys.goals(month, year),
    queryFn: async () => {
      const { data } = await client.get<MonthlyGoal[]>('/goals/monthly/', {
        params: { month, year },
      });
      return data;
    },
  });
};

export const useCreateGoal = (month: number, year: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: Partial<MonthlyGoal>) => client.post<MonthlyGoal>('/goals/monthly/', values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.goals(month, year) });
    },
  });
};

export const useUpdateGoal = (month: number, year: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...values }: Partial<MonthlyGoal> & { id: number }) => 
      client.patch<MonthlyGoal>(`/goals/monthly/${id}/`, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.goals(month, year) });
    },
  });
};

export const useDeleteGoal = (month: number, year: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => client.delete(`/goals/monthly/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.goals(month, year) });
    },
  });
};

export const useCreateMilestone = (month: number, year: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: Partial<WeeklyMilestone>) => client.post<WeeklyMilestone>('/goals/milestones/', values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.goals(month, year) });
    },
  });
};

export const useUpdateMilestone = (month: number, year: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...values }: Partial<WeeklyMilestone> & { id: number }) => 
      client.patch<WeeklyMilestone>(`/goals/milestones/${id}/`, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.goals(month, year) });
    },
  });
};

export const useDeleteMilestone = (month: number, year: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => client.delete(`/goals/milestones/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.goals(month, year) });
    },
  });
};
