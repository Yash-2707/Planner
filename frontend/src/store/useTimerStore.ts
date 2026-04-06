import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface TimerState {
  isActive: boolean;
  timeLeft: number; // in seconds
  mode: 'focus' | 'break';
  currentTaskId: number | null;
  
  start: (taskId?: number) => void;
  pause: () => void;
  reset: () => void;
  tick: () => void;
  setMode: (mode: 'focus' | 'break') => void;
}

export const useTimerStore = create<TimerState>()(
  persist(
    (set) => ({
      isActive: false,
      timeLeft: 25 * 60,
      mode: 'focus',
      currentTaskId: null,

      start: (taskId) => set((state) => ({ 
        isActive: true, 
        currentTaskId: taskId !== undefined ? taskId : state.currentTaskId 
      })),
      
      pause: () => set({ isActive: false }),
      
      reset: () => set((state) => ({
        isActive: false,
        timeLeft: state.mode === 'focus' ? 25 * 60 : 5 * 60,
      })),
      
      setMode: (mode) => set({
        mode,
        isActive: false,
        timeLeft: mode === 'focus' ? 25 * 60 : 5 * 60,
      }),

      tick: () => set((state) => {
        if (!state.isActive) return state;
        if (state.timeLeft <= 0) return { isActive: false, timeLeft: 0 };
        return { timeLeft: state.timeLeft - 1 };
      }),
    }),
    { name: 'proplanner-timer-v2' }
  )
);
