// Always use these exact key factories — never raw strings
export const queryKeys = {
  goals:      (month: number, year: number) => ['goals', 'monthly', month, year],
  goal:       (id: number)                  => ['goals', 'monthly', id],
  milestones: (goalId?: number)             => ['goals', 'milestones', goalId],
  plans:      (date: string)                => ['plans', 'daily', date],
  plansRange: (start: string, end: string)  => ['plans', 'daily', 'range', start, end],
  big3:       (date: string)                => ['plans', 'big3', date],
  big3Status: (date: string)                => ['plans', 'big3', 'status', date],
  
  tasks:      (filters?: object)            => ['tasks', filters ?? {}],
  task:       (id: number)                  => ['tasks', id],
  labels:     ()                            => ['tasks', 'labels'],

  rituals:    (date: string)                => ['rituals', date],
  
  inbox:      (processed: boolean)          => ['inbox', processed],

  analytics: {
    daily:   (date: string)                 => ['analytics', 'daily', date],
    weekly:  (weekStart: string)            => ['analytics', 'weekly', weekStart],
    monthly: (month: number, year: number)  => ['analytics', 'monthly', month, year],
    velocity: ()                            => ['analytics', 'velocity'],
    taskStats: ()                           => ['analytics', 'task-stats'],
    streak:   ()                            => ['analytics', 'streak'],
    heatmap:  (year: number)                => ['analytics', 'heatmap', year],
  },
};
