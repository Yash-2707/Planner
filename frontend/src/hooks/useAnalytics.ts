import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/api/queryKeys';
import { analyticsApi } from '@/api/analytics';

export const useDailySummary = (date: string) => {
  return useQuery({
    queryKey: queryKeys.analytics.daily(date),
    queryFn: async () => {
      const { data } = await analyticsApi.dailySummary(date);
      return data;
    },
  });
};

export const useWeeklySummary = (weekStart: string) => {
  return useQuery({
    queryKey: queryKeys.analytics.weekly(weekStart),
    queryFn: async () => {
      const { data } = await analyticsApi.weeklySummary(weekStart);
      return data;
    },
  });
};

export const useVelocity = () => {
  return useQuery({
    queryKey: queryKeys.analytics.velocity(),
    queryFn: async () => {
      const { data } = await analyticsApi.velocity();
      return data;
    },
    initialData: { data: [], average_velocity: 0 },
  });
};

export const useTaskStats = () => {
  return useQuery({
    queryKey: queryKeys.analytics.taskStats(),
    queryFn: async () => {
      const { data } = await analyticsApi.taskStats();
      return data;
    },
  });
};

export const useStreak = () => {
  return useQuery({
    queryKey: ['analytics', 'streak'],
    queryFn: async () => {
      const { data } = await analyticsApi.streak();
      return data;
    },
  });
};

export const useHeatmap = () => {
  return useQuery({
    queryKey: ['analytics', 'heatmap'],
    queryFn: async () => {
      const year = new Date().getFullYear();
      const { data } = await analyticsApi.heatmap(year);
      return data.days;
    },
  });
};
