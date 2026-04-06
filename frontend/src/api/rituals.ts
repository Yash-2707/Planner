import client from './client';
import { DailyRitual } from '@/types';

export const ritualsApi = {
  morning: (date: string, energyLevel: number, intention: string) => 
    client.post<DailyRitual>('/rituals/morning/', { date, energy_level: energyLevel, intention }),
  
  shutdown: (date: string, dailyWin: string, dayRating: number) => 
    client.post<DailyRitual>('/rituals/shutdown/', { date, daily_win: dailyWin, day_rating: dayRating }),
  
  status: (date: string) => client.get<DailyRitual>('/rituals/today_status/', { params: { date } }),
};
