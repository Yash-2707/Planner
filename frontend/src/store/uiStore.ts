import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UIState {
  activeView: 'daily' | 'weekly' | 'monthly' | 'tasks' | 'analytics' | 'inbox' | 'rituals';
  selectedDate: string;           
  weekOffset: number;             
  monthOffset: number;            
  isSidebarCollapsed: boolean;
  
  setView: (view: UIState['activeView']) => void;
  setSelectedDate: (date: string) => void;
  setWeekOffset: (n: number) => void;
  setMonthOffset: (n: number) => void;
  toggleSidebar: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      activeView: 'daily',
      selectedDate: new Date().toISOString().slice(0, 10),
      weekOffset: 0,
      monthOffset: 0,
      isSidebarCollapsed: false,
      
      setView: (activeView: UIState['activeView']) => set({ activeView }),
      setSelectedDate: (selectedDate: string) => set({ selectedDate }),
      setWeekOffset: (weekOffset: number) => set({ weekOffset }),
      setMonthOffset: (monthOffset: number) => set({ monthOffset }),
      toggleSidebar: () => set((state: UIState) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
    }),
    { name: 'proplanner-ui-v2' }
  )
);
