// src/types/index.ts

export type Priority   = 'critical' | 'high' | 'medium' | 'low';
export type GoalColor  = 'blue' | 'green' | 'purple' | 'amber' | 'coral' | 'teal' | 'indigo';
export type TaskStatus = 'backlog' | 'todo' | 'inprogress' | 'review' | 'done';
export type CascadeHealth = 'active' | 'partial' | 'none';

export interface User {
  id: number;
  username: string;
  email: string;
  profile: UserProfile;
}

export interface UserProfile {
  streak_minimum_tasks: number;
  current_streak: number;
  longest_streak: number;
  last_active_date: string | null;
  morning_ritual_time: string | null;
  shutdown_ritual_time: string | null;
}

export interface MonthlyGoal {
  id: number;
  title: string;
  description: string;
  month: number;
  year: number;
  progress: number;           // computed, read-only
  color: GoalColor;
  priority: Priority;
  milestones_count: number;
  milestones?: WeeklyMilestone[];
  created_at: string;
  updated_at: string;
}

export interface WeeklyMilestone {
  id: number;
  goal: number;
  title: string;
  description: string;
  week_start: string;
  progress: number;           // computed, read-only
  priority: Priority;
  daily_items_total?: number;
  daily_items_done?: number;
  created_at: string;
  updated_at: string;
}

export interface CascadeInfo {
  goal:       { id: number; title: string; color: GoalColor } | null;
  milestone:  { id: number; title: string; week_start: string } | null;
  plan_item:  { id: number; title: string; date: string } | null;
}

export interface DailyPlanItem {
  id: number;
  title: string;
  date: string;
  scheduled_time: string | null;
  is_done: boolean;
  is_converted: boolean;
  converted_task: number | null;
  is_rolled_over: boolean;
  original_date: string | null;
  notes: string;
  priority: Priority;
  focus_sessions: number;
  estimated_minutes: number;
  actual_minutes: number;
  milestone?: number;
  milestone_detail: {
    id: number;
    title: string;
    week_start: string;
    goal: { id: number; title: string; color: GoalColor };
  } | null;
  created_at: string;
  updated_at: string;
}

export interface Big3Selection {
  id?: number;
  date: string;
  slot_1: DailyPlanItem | number | null;
  slot_2: DailyPlanItem | number | null;
  slot_3: DailyPlanItem | number | null;
  slots_done: number;
  all_done: boolean;
}

export interface TaskLabel {
  id: number;
  name: string;
  color: string;
}

export interface Subtask {
  id: number;
  title: string;
  is_done: boolean;
  order: number;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  labels: TaskLabel[];
  due_date: string | null;
  is_overdue: boolean;
  from_daily_plan: boolean;
  focus_sessions: number;
  estimated_minutes: number;
  actual_minutes: number;
  cascade: CascadeInfo;
  subtasks: Subtask[];
  subtasks_total: number;
  subtasks_done: number;
  order: number;
  created_at: string;
  updated_at: string;
}

export interface InboxItem {
  id: number;
  title: string;
  notes: string;
  source: 'strip' | 'cmdk' | 'api';
  is_processed: boolean;
  created_at: string;
}

export interface DailyRitual {
  date: string;
  morning_done: boolean;
  shutdown_done: boolean;
  energy_level: number | null;
  intention: string;
  daily_win: string;
  day_rating: number | null;
}

export interface HeatmapDay {
  date: string;
  total: number;
  done: number;
  rate: number;
}

export interface StreakData {
  current_streak: number;
  longest_streak: number;
  last_active_date: string | null;
  this_month_active_days: number;
}

export interface VelocityData {
  week_start: string;
  rate: number;
}

export interface VelocityResponse {
  data: VelocityData[];
  average_velocity: number;
}
