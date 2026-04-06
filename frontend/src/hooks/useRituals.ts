import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/api/queryKeys';
import { ritualsApi } from '@/api/rituals';
import { DailyRitual } from '@/types';

export const useRitualStatus = (date: string) => {
  return useQuery({
    queryKey: queryKeys.rituals(date),
    queryFn: async () => {
      const { data } = await ritualsApi.status(date);
      return data;
    },
  });
};

export const useMorningRitual = (date: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ energyLevel, intention }: { energyLevel: number; intention: string }) => 
      ritualsApi.morning(date, energyLevel, intention),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.rituals(date) });
    },
  });
};

export const useShutdownRitual = (date: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ dailyWin, dayRating }: { dailyWin: string; dayRating: number }) => 
      ritualsApi.shutdown(date, dailyWin, dayRating),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.rituals(date) });
    },
  });
};
