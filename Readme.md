# ProPlanner — Full-Stack OKR & Daily Planner

> **For the AI agent:** This README is your complete build specification. Read it entirely before writing a single line of code. Every section is intentional. Build in the order laid out in the **Build Order** section. Do not skip models, do not invent endpoints, do not deviate from the data contracts defined here.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Repository Structure](#3-repository-structure)
4. [Environment Setup](#4-environment-setup)
5. [Database Schema & Django Models](#5-database-schema--django-models)
6. [Django REST API — All Endpoints](#6-django-rest-api--all-endpoints)
7. [Frontend Architecture](#7-frontend-architecture)
8. [Component Tree](#8-component-tree)
9. [State Management](#9-state-management)
10. [Feature Specifications](#10-feature-specifications)
11. [Business Logic Rules](#11-business-logic-rules)
12. [Authentication & Permissions](#12-authentication--permissions)
13. [Build Order](#13-build-order)
14. [Testing Checklist](#14-testing-checklist)
15. [Known Edge Cases](#15-known-edge-cases)

---

## 1. Project Overview

ProPlanner is a full-stack productivity and project management application that implements an OKR (Objectives and Key Results) goal hierarchy cascading from monthly goals → weekly milestones → daily tasks, feeding into a Kanban-style task board.

### Core Concept

```
Monthly Goal  (what you want to achieve this month)
    └── Weekly Milestone  (what moves the needle this week)
            └── Daily Plan Item  (what you actually do today)
                    └── Task  (tracked unit of work on the Kanban board)
```

A daily plan item can be **converted into a task** with one click, linking it to the Kanban board while preserving its origin. Progress bubbles upward: task completion → daily completion % → weekly milestone % → monthly goal %.

### Views

| View | Purpose |
|---|---|
| Daily | Time-blocked schedule for a single day. Add, complete, and convert plan items. |
| Weekly | 7-column grid showing all plan items across the week. Quick-add per day. |
| Monthly | OKR goal cards with progress tracking and cascade hierarchy. |
| Task Board | Kanban board (Backlog / To Do / In Progress / Review / Done). |
| Analytics | Completion rates, weekly velocity chart, OKR health, priority breakdown. |

---

## 2. Tech Stack

### Backend

| Layer | Technology | Version |
|---|---|---|
| Language | Python | 3.11+ |
| Framework | Django | 4.2 LTS |
| API | Django REST Framework | 3.14+ |
| Auth | djangorestframework-simplejwt | 5.3+ |
| Database | PostgreSQL | 15+ |
| CORS | django-cors-headers | 4.3+ |
| Env vars | python-decouple | 3.8+ |
| Dev server | Django runserver | — |

### Frontend

| Layer | Technology | Version |
|---|---|---|
| Language | TypeScript | 5.x |
| Framework | React | 18.x |
| Build tool | Vite | 5.x |
| Routing | React Router DOM | 6.x |
| State | Zustand | 4.x |
| Data fetching | TanStack Query (React Query) | 5.x |
| HTTP client | Axios | 1.x |
| Charts | Recharts | 2.x |
| Date utilities | date-fns | 3.x |
| Icons | Lucide React | 0.383.x |
| Styling | Tailwind CSS | 3.x |
| Forms | React Hook Form + Zod | latest |

### Infrastructure

- **Dev:** Django dev server + Vite dev server (separate ports)
- **Prod:** Gunicorn + Nginx (static files served by Nginx, API proxied)
- **DB migrations:** Django migrations (never raw SQL)

---

## 3. Repository Structure

```
proplanner/
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── config/
│   │   ├── __init__.py
│   │   ├── settings/
│   │   │   ├── __init__.py
│   │   │   ├── base.py
│   │   │   ├── development.py
│   │   │   └── production.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   └── apps/
│       ├── users/
│       │   ├── models.py
│       │   ├── serializers.py
│       │   ├── views.py
│       │   └── urls.py
│       ├── goals/
│       │   ├── models.py
│       │   ├── serializers.py
│       │   ├── views.py
│       │   └── urls.py
│       ├── plans/
│       │   ├── models.py
│       │   ├── serializers.py
│       │   ├── views.py
│       │   └── urls.py
│       └── tasks/
│           ├── models.py
│           ├── serializers.py
│           ├── views.py
│           └── urls.py
│
├── frontend/
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   ├── .env.example
│   ├── index.html
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── api/
│       │   ├── client.ts          # Axios instance + interceptors
│       │   ├── goals.ts
│       │   ├── plans.ts
│       │   ├── tasks.ts
│       │   └── auth.ts
│       ├── store/
│       │   ├── authStore.ts
│       │   └── uiStore.ts
│       ├── hooks/
│       │   ├── useGoals.ts
│       │   ├── usePlans.ts
│       │   ├── useTasks.ts
│       │   └── useAnalytics.ts
│       ├── types/
│       │   └── index.ts           # All TypeScript interfaces
│       ├── utils/
│       │   ├── dates.ts
│       │   └── formatting.ts
│       ├── components/
│       │   ├── ui/                # Reusable primitives
│       │   │   ├── Badge.tsx
│       │   │   ├── ProgressBar.tsx
│       │   │   ├── CircularProgress.tsx
│       │   │   ├── MetricCard.tsx
│       │   │   ├── Modal.tsx
│       │   │   └── Checkbox.tsx
│       │   ├── layout/
│       │   │   ├── Sidebar.tsx
│       │   │   ├── MainLayout.tsx
│       │   │   └── PageHeader.tsx
│       │   ├── goals/
│       │   │   ├── GoalCard.tsx
│       │   │   ├── GoalForm.tsx
│       │   │   ├── GoalHierarchyTree.tsx
│       │   │   └── ProgressSlider.tsx
│       │   ├── plans/
│       │   │   ├── DailyPlanItem.tsx
│       │   │   ├── TimeBlock.tsx
│       │   │   ├── WeekDayColumn.tsx
│       │   │   └── PlanItemForm.tsx
│       │   ├── tasks/
│       │   │   ├── TaskCard.tsx
│       │   │   ├── KanbanColumn.tsx
│       │   │   ├── TaskForm.tsx
│       │   │   └── SubtaskList.tsx
│       │   └── analytics/
│       │       ├── WeeklyBarChart.tsx
│       │       ├── PriorityBreakdown.tsx
│       │       ├── VelocityChart.tsx
│       │       └── OKRHealthTree.tsx
│       └── pages/
│           ├── DailyPage.tsx
│           ├── WeeklyPage.tsx
│           ├── MonthlyPage.tsx
│           ├── TaskBoardPage.tsx
│           ├── AnalyticsPage.tsx
│           └── LoginPage.tsx
│
├── docker-compose.yml
└── README.md                      # This file
```

---

## 4. Environment Setup

### Backend `.env`

```env
# backend/.env
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=postgres://proplanner:password@localhost:5432/proplanner_db
CORS_ALLOWED_ORIGINS=http://localhost:5173
ACCESS_TOKEN_LIFETIME_MINUTES=60
REFRESH_TOKEN_LIFETIME_DAYS=7
```

### Frontend `.env`

```env
# frontend/.env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

### Backend Setup Commands

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver      # Runs on http://localhost:8000
```

### Frontend Setup Commands

```bash
cd frontend
npm install
npm run dev                     # Runs on http://localhost:5173
```

### `requirements.txt`

```
Django==4.2.13
djangorestframework==3.14.0
djangorestframework-simplejwt==5.3.0
django-cors-headers==4.3.1
python-decouple==3.8
psycopg2-binary==2.9.9
Pillow==10.3.0
django-filter==23.5
```

---

## 5. Database Schema & Django Models

> **Rule:** Every model must have `created_at` and `updated_at` fields via an abstract `TimeStampedModel` base. All ForeignKeys use `on_delete=models.CASCADE` unless stated otherwise. All user-owned models filter by `user` in their queryset.

### Abstract Base

```python
# apps/core/models.py
from django.db import models

class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
```

---

### `apps/goals/models.py`

```python
from django.db import models
from django.contrib.auth import get_user_model
from apps.core.models import TimeStampedModel

User = get_user_model()

class GoalColor(models.TextChoices):
    BLUE   = 'blue',   'Blue'
    GREEN  = 'green',  'Green'
    PURPLE = 'purple', 'Purple'
    AMBER  = 'amber',  'Amber'
    CORAL  = 'coral',  'Coral'
    TEAL   = 'teal',   'Teal'

class Priority(models.TextChoices):
    CRITICAL = 'critical', 'Critical'
    HIGH     = 'high',     'High'
    MEDIUM   = 'medium',   'Medium'
    LOW      = 'low',      'Low'


class MonthlyGoal(TimeStampedModel):
    """Top level of OKR hierarchy. One goal per month per user."""
    user        = models.ForeignKey(User, on_delete=models.CASCADE, related_name='monthly_goals')
    title       = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    month       = models.PositiveSmallIntegerField()   # 1–12
    year        = models.PositiveSmallIntegerField()
    progress    = models.PositiveSmallIntegerField(default=0)  # 0–100, manually set
    color       = models.CharField(max_length=10, choices=GoalColor.choices, default=GoalColor.BLUE)
    priority    = models.CharField(max_length=10, choices=Priority.choices, default=Priority.MEDIUM)
    is_archived = models.BooleanField(default=False)

    class Meta:
        ordering = ['-year', '-month', 'title']

    def __str__(self):
        return f"{self.title} ({self.month}/{self.year})"


class WeeklyMilestone(TimeStampedModel):
    """Second level. Belongs to one MonthlyGoal. Tied to a specific week."""
    goal        = models.ForeignKey(MonthlyGoal, on_delete=models.CASCADE, related_name='milestones')
    title       = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    week_start  = models.DateField()   # Always a Monday
    progress    = models.PositiveSmallIntegerField(default=0)  # 0–100
    priority    = models.CharField(max_length=10, choices=Priority.choices, default=Priority.MEDIUM)

    class Meta:
        ordering = ['week_start']

    def __str__(self):
        return f"{self.title} (week of {self.week_start})"
```

---

### `apps/plans/models.py`

```python
from django.db import models
from django.contrib.auth import get_user_model
from apps.core.models import TimeStampedModel
from apps.goals.models import WeeklyMilestone, Priority

User = get_user_model()


class DailyPlanItem(TimeStampedModel):
    """
    A single planned activity for a specific day.
    Can be linked to a WeeklyMilestone (optional).
    Can be converted into a Task (one-time operation, not reversible).
    """
    user             = models.ForeignKey(User, on_delete=models.CASCADE, related_name='daily_plan_items')
    milestone        = models.ForeignKey(WeeklyMilestone, on_delete=models.SET_NULL,
                                         null=True, blank=True, related_name='daily_items')
    title            = models.CharField(max_length=300)
    date             = models.DateField()
    scheduled_time   = models.TimeField(null=True, blank=True)
    is_done          = models.BooleanField(default=False)
    is_converted     = models.BooleanField(default=False)  # True after converting to Task
    converted_task   = models.OneToOneField(
                            'tasks.Task', on_delete=models.SET_NULL,
                            null=True, blank=True, related_name='origin_plan_item'
                       )
    notes            = models.TextField(blank=True)
    priority         = models.CharField(max_length=10, choices=Priority.choices, default=Priority.MEDIUM)

    class Meta:
        ordering = ['date', 'scheduled_time']

    def __str__(self):
        return f"{self.title} on {self.date}"
```

---

### `apps/tasks/models.py`

```python
from django.db import models
from django.contrib.auth import get_user_model
from apps.core.models import TimeStampedModel
from apps.goals.models import Priority

User = get_user_model()


class TaskStatus(models.TextChoices):
    BACKLOG    = 'backlog',    'Backlog'
    TODO       = 'todo',      'To Do'
    INPROGRESS = 'inprogress','In Progress'
    REVIEW     = 'review',    'Review'
    DONE       = 'done',      'Done'


class TaskLabel(TimeStampedModel):
    """Shared label pool per user."""
    user  = models.ForeignKey(User, on_delete=models.CASCADE, related_name='labels')
    name  = models.CharField(max_length=50)
    color = models.CharField(max_length=20, default='blue')  # matches GoalColor choices

    class Meta:
        unique_together = [['user', 'name']]

    def __str__(self):
        return self.name


class Task(TimeStampedModel):
    """
    A trackable unit of work on the Kanban board.
    May originate from a DailyPlanItem (origin_plan_item reverse relation).
    """
    user        = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tasks')
    title       = models.CharField(max_length=300)
    description = models.TextField(blank=True)
    status      = models.CharField(max_length=15, choices=TaskStatus.choices, default=TaskStatus.TODO)
    priority    = models.CharField(max_length=10, choices=Priority.choices, default=Priority.MEDIUM)
    labels      = models.ManyToManyField(TaskLabel, blank=True, related_name='tasks')
    due_date    = models.DateField(null=True, blank=True)
    order       = models.PositiveIntegerField(default=0)   # position within its column

    class Meta:
        ordering = ['status', 'order', '-created_at']

    @property
    def from_daily_plan(self):
        return hasattr(self, 'origin_plan_item') and self.origin_plan_item is not None

    def __str__(self):
        return self.title


class Subtask(TimeStampedModel):
    task    = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='subtasks')
    title   = models.CharField(max_length=200)
    is_done = models.BooleanField(default=False)
    order   = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order', 'created_at']

    def __str__(self):
        return f"{self.title} ({'done' if self.is_done else 'pending'})"
```

---

## 6. Django REST API — All Endpoints

Base URL: `/api/v1/`

All endpoints require JWT `Authorization: Bearer <token>` header unless marked **[public]**.

### Auth Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register/` | Create account. Body: `{username, email, password}` |
| POST | `/auth/login/` | Get tokens. Body: `{username, password}`. Returns `{access, refresh}` |
| POST | `/auth/token/refresh/` | Refresh access token. Body: `{refresh}` |
| GET | `/auth/me/` | Get current user profile |
| PATCH | `/auth/me/` | Update profile |

---

### Goals Endpoints

#### Monthly Goals

| Method | Endpoint | Description |
|---|---|---|
| GET | `/goals/monthly/` | List goals. Query params: `?month=4&year=2026` |
| POST | `/goals/monthly/` | Create a monthly goal |
| GET | `/goals/monthly/{id}/` | Retrieve single goal with its milestones nested |
| PATCH | `/goals/monthly/{id}/` | Update goal (title, desc, progress, color, priority) |
| DELETE | `/goals/monthly/{id}/` | Delete goal (cascades to milestones) |

**POST/PATCH body:**
```json
{
  "title": "Launch Product MVP",
  "description": "Ship core features to beta users",
  "month": 4,
  "year": 2026,
  "progress": 45,
  "color": "blue",
  "priority": "critical"
}
```

**GET list response:**
```json
[
  {
    "id": 1,
    "title": "Launch Product MVP",
    "description": "Ship core features to beta users",
    "month": 4,
    "year": 2026,
    "progress": 45,
    "color": "blue",
    "priority": "critical",
    "milestones_count": 3,
    "created_at": "2026-04-01T10:00:00Z",
    "updated_at": "2026-04-02T08:30:00Z"
  }
]
```

#### Weekly Milestones

| Method | Endpoint | Description |
|---|---|---|
| GET | `/goals/milestones/` | List milestones. Query params: `?goal_id=1` or `?week_start=2026-03-30` |
| POST | `/goals/milestones/` | Create milestone under a goal |
| GET | `/goals/milestones/{id}/` | Retrieve with nested daily_items |
| PATCH | `/goals/milestones/{id}/` | Update |
| DELETE | `/goals/milestones/{id}/` | Delete |

**POST body:**
```json
{
  "goal": 1,
  "title": "Complete API endpoints",
  "description": "",
  "week_start": "2026-03-30",
  "progress": 0,
  "priority": "high"
}
```

---

### Plans Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/plans/daily/` | List items. Query: `?date=2026-04-02` or `?date_range_start=2026-03-30&date_range_end=2026-04-05` |
| POST | `/plans/daily/` | Create a plan item |
| GET | `/plans/daily/{id}/` | Retrieve single item |
| PATCH | `/plans/daily/{id}/` | Update (title, time, is_done, notes, priority, milestone) |
| DELETE | `/plans/daily/{id}/` | Delete |
| POST | `/plans/daily/{id}/convert/` | **Convert to task.** Creates a Task and marks `is_converted=True`. Returns `{task: {...}}` |
| PATCH | `/plans/daily/{id}/toggle/` | Toggle `is_done`. No body needed. Returns updated item. |

**POST body:**
```json
{
  "title": "Review API design doc",
  "date": "2026-04-02",
  "scheduled_time": "10:00:00",
  "priority": "high",
  "milestone": null
}
```

**GET response (single item):**
```json
{
  "id": 1,
  "title": "Review API design doc",
  "date": "2026-04-02",
  "scheduled_time": "10:00:00",
  "is_done": false,
  "is_converted": true,
  "converted_task_id": 5,
  "milestone": null,
  "notes": "",
  "priority": "high",
  "created_at": "2026-04-02T08:00:00Z",
  "updated_at": "2026-04-02T10:30:00Z"
}
```

**`/convert/` response:**
```json
{
  "plan_item": { ...updated plan item with is_converted: true... },
  "task": {
    "id": 5,
    "title": "Review API design doc",
    "status": "todo",
    "priority": "high",
    "from_daily_plan": true,
    ...
  }
}
```

---

### Tasks Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/tasks/` | List all tasks. Query: `?status=inprogress`, `?priority=high`, `?label=Backend` |
| POST | `/tasks/` | Create task |
| GET | `/tasks/{id}/` | Retrieve with subtasks nested |
| PATCH | `/tasks/{id}/` | Update task fields |
| DELETE | `/tasks/{id}/` | Delete task |
| PATCH | `/tasks/{id}/move/` | Change status. Body: `{"status": "inprogress"}` |
| POST | `/tasks/reorder/` | Reorder tasks within a column. Body: `{"status": "todo", "ordered_ids": [3,1,5]}` |

**POST body:**
```json
{
  "title": "Build onboarding flow",
  "description": "Design and implement user onboarding screens",
  "status": "todo",
  "priority": "high",
  "label_ids": [1, 2],
  "due_date": "2026-04-10"
}
```

**GET list response:**
```json
[
  {
    "id": 1,
    "title": "Build onboarding flow",
    "description": "...",
    "status": "todo",
    "priority": "high",
    "labels": [
      {"id": 1, "name": "Frontend", "color": "green"},
      {"id": 2, "name": "UX", "color": "purple"}
    ],
    "due_date": "2026-04-10",
    "is_overdue": false,
    "from_daily_plan": false,
    "origin_plan_item_id": null,
    "subtasks_total": 3,
    "subtasks_done": 1,
    "order": 0,
    "created_at": "...",
    "updated_at": "..."
  }
]
```

#### Subtask Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/tasks/{task_id}/subtasks/` | Add subtask. Body: `{"title": "..."}` |
| PATCH | `/tasks/{task_id}/subtasks/{id}/` | Update subtask |
| DELETE | `/tasks/{task_id}/subtasks/{id}/` | Delete |
| PATCH | `/tasks/{task_id}/subtasks/{id}/toggle/` | Toggle `is_done` |

#### Labels Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/tasks/labels/` | List user's labels |
| POST | `/tasks/labels/` | Create label. Body: `{"name": "Backend", "color": "blue"}` |
| DELETE | `/tasks/labels/{id}/` | Delete label |

---

### Analytics Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/analytics/daily-summary/` | Query: `?date=2026-04-02`. Returns completion for that day. |
| GET | `/analytics/weekly-summary/` | Query: `?week_start=2026-03-30`. Returns per-day stats for the week. |
| GET | `/analytics/monthly-summary/` | Query: `?month=4&year=2026`. Returns goal progress + task stats. |
| GET | `/analytics/velocity/` | Returns last 4 weeks completion % trend. |
| GET | `/analytics/task-stats/` | Returns count breakdown by status and priority. |

**`/weekly-summary/` response:**
```json
{
  "week_start": "2026-03-30",
  "week_end": "2026-04-05",
  "total_items": 18,
  "done_items": 11,
  "completion_rate": 61,
  "days": [
    {"date": "2026-03-30", "total": 3, "done": 3, "rate": 100},
    {"date": "2026-03-31", "total": 2, "done": 1, "rate": 50},
    {"date": "2026-04-01", "total": 4, "done": 4, "rate": 100},
    {"date": "2026-04-02", "total": 4, "done": 2, "rate": 50},
    {"date": "2026-04-03", "total": 2, "done": 0, "rate": 0},
    {"date": "2026-04-04", "total": 2, "done": 1, "rate": 50},
    {"date": "2026-04-05", "total": 1, "done": 0, "rate": 0}
  ]
}
```

**`/task-stats/` response:**
```json
{
  "by_status": {
    "backlog": 2, "todo": 3, "inprogress": 2, "review": 1, "done": 4
  },
  "by_priority": {
    "critical": {"total": 2, "done": 1},
    "high": {"total": 4, "done": 2},
    "medium": {"total": 4, "done": 1},
    "low": {"total": 2, "done": 0}
  },
  "total": 12,
  "done": 4,
  "completion_rate": 33
}
```

---

## 7. Frontend Architecture

### Axios Client (`src/api/client.ts`)

```typescript
import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT on every request
client.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401
client.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      const refreshed = await useAuthStore.getState().refresh();
      if (refreshed) return client(error.config);
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export default client;
```

### All TypeScript Interfaces (`src/types/index.ts`)

```typescript
export type Priority = 'critical' | 'high' | 'medium' | 'low';
export type GoalColor = 'blue' | 'green' | 'purple' | 'amber' | 'coral' | 'teal';
export type TaskStatus = 'backlog' | 'todo' | 'inprogress' | 'review' | 'done';

export interface User {
  id: number;
  username: string;
  email: string;
}

export interface MonthlyGoal {
  id: number;
  title: string;
  description: string;
  month: number;
  year: number;
  progress: number;
  color: GoalColor;
  priority: Priority;
  milestones_count: number;
  created_at: string;
  updated_at: string;
}

export interface WeeklyMilestone {
  id: number;
  goal: number;
  title: string;
  description: string;
  week_start: string;
  progress: number;
  priority: Priority;
  created_at: string;
  updated_at: string;
}

export interface DailyPlanItem {
  id: number;
  title: string;
  date: string;
  scheduled_time: string | null;
  is_done: boolean;
  is_converted: boolean;
  converted_task_id: number | null;
  milestone: number | null;
  notes: string;
  priority: Priority;
  created_at: string;
  updated_at: string;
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
  origin_plan_item_id: number | null;
  subtasks: Subtask[];
  subtasks_total: number;
  subtasks_done: number;
  order: number;
  created_at: string;
  updated_at: string;
}

export interface DaySummary {
  date: string;
  total: number;
  done: number;
  rate: number;
}

export interface WeeklySummary {
  week_start: string;
  week_end: string;
  total_items: number;
  done_items: number;
  completion_rate: number;
  days: DaySummary[];
}

export interface TaskStats {
  by_status: Record<TaskStatus, number>;
  by_priority: Record<Priority, { total: number; done: number }>;
  total: number;
  done: number;
  completion_rate: number;
}
```

### Zustand Auth Store (`src/store/authStore.ts`)

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import client from '@/api/client';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<boolean>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      login: async (username, password) => {
        const { data } = await client.post('/auth/login/', { username, password });
        set({ accessToken: data.access, refreshToken: data.refresh });
        const profile = await client.get('/auth/me/');
        set({ user: profile.data });
      },
      logout: () => set({ accessToken: null, refreshToken: null, user: null }),
      refresh: async () => {
        try {
          const { data } = await client.post('/auth/token/refresh/', {
            refresh: get().refreshToken,
          });
          set({ accessToken: data.access });
          return true;
        } catch {
          return false;
        }
      },
    }),
    { name: 'proplanner-auth', partialize: (s) => ({ accessToken: s.accessToken, refreshToken: s.refreshToken, user: s.user }) }
  )
);
```

### UI Store (`src/store/uiStore.ts`)

```typescript
import { create } from 'zustand';

interface UIState {
  activeView: 'daily' | 'weekly' | 'monthly' | 'tasks' | 'analytics';
  selectedDate: string;           // ISO date string YYYY-MM-DD
  weekOffset: number;             // 0 = current week
  monthOffset: number;            // 0 = current month
  setView: (view: UIState['activeView']) => void;
  setSelectedDate: (date: string) => void;
  setWeekOffset: (n: number) => void;
  setMonthOffset: (n: number) => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeView: 'daily',
  selectedDate: new Date().toISOString().slice(0, 10),
  weekOffset: 0,
  monthOffset: 0,
  setView: (activeView) => set({ activeView }),
  setSelectedDate: (selectedDate) => set({ selectedDate }),
  setWeekOffset: (weekOffset) => set({ weekOffset }),
  setMonthOffset: (monthOffset) => set({ monthOffset }),
}));
```

---

## 8. Component Tree

```
App
├── LoginPage               (public route)
└── MainLayout              (protected)
    ├── Sidebar
    │   ├── NavItem × 5
    │   └── TodayMiniWidget (progress bar + done count)
    │
    └── <Outlet>
        ├── DailyPage
        │   ├── PageHeader (date nav + progress bar + "+ Add plan" button)
        │   ├── TimeBlock (label="Morning") → DailyPlanItem × n
        │   ├── TimeBlock (label="Afternoon") → DailyPlanItem × n
        │   ├── TimeBlock (label="Evening") → DailyPlanItem × n
        │   └── PlanItemForm (modal/inline)
        │
        ├── WeeklyPage
        │   ├── PageHeader (week nav + progress bar)
        │   ├── WeeklyMilestoneBanner
        │   └── WeekDayColumn × 7
        │       ├── DayHeader
        │       ├── PlanChip × n  (compact task chip)
        │       └── InlineAddForm
        │
        ├── MonthlyPage
        │   ├── PageHeader (month nav)
        │   ├── MetricCard × 3
        │   ├── OverallProgressCard (CircularProgress + legend)
        │   ├── GoalHierarchyTree (collapsible OKR cascade)
        │   └── GoalCard × n
        │       └── ProgressSlider (inline, on demand)
        │
        ├── TaskBoardPage
        │   ├── TaskBoardToolbar (filter + add button)
        │   └── KanbanColumn × 5
        │       └── TaskCard × n
        │           └── SubtaskList (expanded state)
        │
        └── AnalyticsPage
            ├── MetricCard × 4
            ├── WeeklyBarChart
            ├── PriorityBreakdown
            ├── VelocityChart
            └── OKRHealthTree
```

---

## 9. State Management

### React Query Keys Convention

```typescript
// Always use these exact key factories — never raw strings
export const queryKeys = {
  goals:      (month: number, year: number) => ['goals', 'monthly', month, year],
  goal:       (id: number)                  => ['goals', 'monthly', id],
  milestones: (goalId?: number)             => ['goals', 'milestones', goalId],
  plans:      (date: string)                => ['plans', 'daily', date],
  plansRange: (start: string, end: string)  => ['plans', 'daily', 'range', start, end],
  tasks:      (filters?: object)            => ['tasks', filters ?? {}],
  task:       (id: number)                  => ['tasks', id],
  labels:     ()                            => ['tasks', 'labels'],
  analytics: {
    daily:   (date: string)                 => ['analytics', 'daily', date],
    weekly:  (weekStart: string)            => ['analytics', 'weekly', weekStart],
    monthly: (month: number, year: number)  => ['analytics', 'monthly', month, year],
    velocity: ()                            => ['analytics', 'velocity'],
    taskStats: ()                           => ['analytics', 'task-stats'],
  },
};
```

### Optimistic Updates Pattern

All toggle and move operations must use optimistic updates to keep the UI snappy:

```typescript
// Example: toggle plan item done
const toggleMutation = useMutation({
  mutationFn: (id: number) => client.patch(`/plans/daily/${id}/toggle/`),
  onMutate: async (id) => {
    await queryClient.cancelQueries({ queryKey: queryKeys.plans(selectedDate) });
    const prev = queryClient.getQueryData(queryKeys.plans(selectedDate));
    queryClient.setQueryData(queryKeys.plans(selectedDate), (old: DailyPlanItem[]) =>
      old.map((item) => item.id === id ? { ...item, is_done: !item.is_done } : item)
    );
    return { prev };
  },
  onError: (_, __, ctx) => {
    queryClient.setQueryData(queryKeys.plans(selectedDate), ctx?.prev);
  },
  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.plans(selectedDate) });
  },
});
```

Apply the same pattern to: task move (status change), subtask toggle, goal progress update.

---

## 10. Feature Specifications

### 10.1 Daily View

- Show all `DailyPlanItem` records where `date == selectedDate`, sorted by `scheduled_time ASC`, nulls last.
- Group into Morning (before 12:00), Afternoon (12:00–16:59), Evening (17:00+). Items with no time go in Morning.
- **Checkbox click:** calls `PATCH /plans/daily/{id}/toggle/` with optimistic update.
- **"→ Task" button:** visible on hover for items where `is_converted == false`. Calls `POST /plans/daily/{id}/convert/`. On success, show a "Task ↗" purple badge and navigate to Tasks view (optional).
- **"+ Add plan" button:** opens an inline form with fields: Title (required), Time (time input, optional), Priority (select), Milestone link (optional select from current week's milestones). Submits `POST /plans/daily/`.
- **Date navigation:** prev/next buttons update `selectedDate` in `uiStore`. Today button resets to today.
- **Completion progress bar** at top: `done_count / total_count * 100` calculated client-side from the fetched list.

### 10.2 Weekly View

- Fetch plans for `date_range_start=weekStart&date_range_end=weekEnd` in a single request.
- Display 7 columns (Mon–Sun). Today's column gets a 2px blue left accent border + `#EFF6FF` background tint.
- Each day column shows compact chips (not full cards): `time + truncated title`. Click chip = toggle done (optimistic).
- Quick-add within column: click "+" shows a minimal inline input. On Enter or "Add" → creates new item for that specific `date`.
- **Weekly milestone banner** at top: fetch milestones for `week_start` of current week. Show linked goal title + milestone title + progress bar.
- Week navigation: `weekOffset` in `uiStore`. Week always starts on Monday.

### 10.3 Monthly Goals View

- Fetch goals for `?month=M&year=Y`.
- **Progress update:** clicking "Update progress" shows a `<input type="range" min="0" max="100" step="1">` inline. On mouse-up/change, `PATCH /goals/monthly/{id}/` with new progress. Debounce 400ms.
- **Goal hierarchy tree:** For each goal, on expand: fetch milestones. For each milestone, on expand: fetch daily plan items for that week. Render as indented tree.
- **Color picker:** 5 circular swatches. Selection updates `color` field on the goal.
- **Add goal form:** Fields: title (required), description, month (locked to displayed month), year (locked), color (swatch picker), priority (select). Submit → `POST /goals/monthly/`.
- **Delete goal:** shows a confirmation ("Delete this goal and all its milestones?") before `DELETE /goals/monthly/{id}/`.

### 10.4 Task Board (Kanban)

- Fetch all tasks on mount. Group by `status` client-side.
- **5 columns:** Backlog → To Do → In Progress → Review → Done (in this order, left to right).
- **Move arrows on card:** ← moves to previous column, → moves to next column. Calls `PATCH /tasks/{id}/move/`. Optimistic update.
- **Expand card:** click task title → toggle expanded state (local React state, not router). Expanded view shows: description, full subtask list with checkboxes, status dropdown (for precise moves), "+ Add subtask" inline input.
- **Subtask toggle:** `PATCH /tasks/{task_id}/subtasks/{id}/toggle/`. Optimistic update.
- **"From daily" badge:** if `task.from_daily_plan == true`, show a small purple "From daily" pill on the card.
- **Overdue indicator:** if `task.due_date < today && task.status != 'done'`, show date in red with a warning icon.
- **Filter by priority:** client-side filter, no re-fetch needed.
- **Add task:** form in a modal (use a `<dialog>` element or a portal). Fields: title, description, status (default: todo), priority, due date, label checkboxes (fetched from `/tasks/labels/`).

### 10.5 Analytics

- All data fetched from analytics endpoints. No client-side computation beyond display formatting.
- **Weekly bar chart (Recharts):** use `ComposedChart` with a `Bar` for total (gray) and a `Bar` for done (green), stacked within the same bar. Alternatively, use `BarChart` with two bars side by side. Show 7 bars for the current week.
- **Velocity chart (Recharts):** use `AreaChart` with last 4 weeks' completion rate. X-axis: week labels ("Wk 1" etc.). Y-axis: 0–100%.
- **Priority breakdown:** custom horizontal bar components (not Recharts). Use `ProgressBar` UI component with appropriate colors.
- **Metric cards:** always show whole numbers. Never show decimals in counts. Completion rate rounds to nearest integer.

---

## 11. Business Logic Rules

These rules must be enforced on the **backend** (not just the frontend):

1. **Convert-to-task is irreversible.** Once `is_converted = True`, the plan item cannot be un-converted. The `POST /plans/daily/{id}/convert/` endpoint must return 400 if already converted.

2. **One task per plan item.** The `converted_task` field is `OneToOneField`. The convert endpoint must check this and reject duplicates.

3. **Goal ownership.** A `WeeklyMilestone` can only belong to a `MonthlyGoal` owned by the same user. Enforce in serializer validation.

4. **Date validation.** `WeeklyMilestone.week_start` must always be a Monday. Reject with 400 if not.

5. **Progress range.** `progress` on goals and milestones is 0–100 inclusive. Reject values outside this range.

6. **User isolation.** Every queryset must be filtered by `request.user`. A user must never see another user's data. Apply `get_queryset` filtering in every `ViewSet`.

7. **Task move validation.** Status transitions are unrestricted (can jump from Backlog to Done). No state machine enforcement — users can move freely.

8. **Subtask order.** New subtasks append to the end (`order = task.subtasks.count()`).

9. **Overdue computation.** `is_overdue` is a computed property: `due_date < today AND status != 'done'`. Compute on serializer, not stored in DB.

10. **Delete cascade.** Deleting a `MonthlyGoal` cascades to `WeeklyMilestone` → `DailyPlanItem` (milestone FK set null, not cascade). Deleting a `Task` does NOT delete the originating `DailyPlanItem` — it sets `converted_task = null` and `is_converted = True` remains (to prevent re-conversion).

---

## 12. Authentication & Permissions

### Django Settings (JWT)

```python
# config/settings/base.py
from datetime import timedelta

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
}

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_FILTER_BACKENDS': [
        'django_filters.rest_framework.DjangoFilterBackend',
    ],
}
```

### Frontend Route Protection

```typescript
// src/App.tsx
const ProtectedRoute = () => {
  const { accessToken } = useAuthStore();
  if (!accessToken) return <Navigate to="/login" replace />;
  return <Outlet />;
};

// Routes:
// /login         → LoginPage (public)
// /              → redirect to /daily
// /daily         → DailyPage (protected)
// /weekly        → WeeklyPage (protected)
// /monthly       → MonthlyPage (protected)
// /tasks         → TaskBoardPage (protected)
// /analytics     → AnalyticsPage (protected)
```

---

## 13. Build Order

Follow this exact sequence. Do not start the next phase until the current phase is working and tested.

### Phase 1 — Backend Foundation

1. Create Django project with `config/settings/base.py`, `development.py`
2. Create `apps/core/models.py` with `TimeStampedModel`
3. Create `apps/users/` — custom user model extending `AbstractUser`, register endpoint, login endpoint, `/auth/me/`
4. Configure JWT in settings, add urls
5. Configure CORS for `localhost:5173`
6. Run migrations, test auth with Postman/curl

### Phase 2 — Backend: Goals & Plans

7. Create `apps/goals/models.py` — `MonthlyGoal`, `WeeklyMilestone`
8. Write serializers (read + write), ViewSets, URLs
9. Create `apps/plans/models.py` — `DailyPlanItem`
10. Write serializers, ViewSets, URLs including `/convert/` and `/toggle/` custom actions
11. Run migrations, test all goal and plan endpoints

### Phase 3 — Backend: Tasks & Analytics

12. Create `apps/tasks/models.py` — `TaskLabel`, `Task`, `Subtask`
13. Write serializers (include computed `is_overdue`, `from_daily_plan`, nested `subtasks`)
14. Write ViewSets including `/move/` and `/reorder/` actions, subtask endpoints
15. Create `apps/analytics/views.py` — all 5 analytics endpoints (no model needed, queries only)
16. Test all task and analytics endpoints

### Phase 4 — Frontend Foundation

17. Scaffold Vite + React + TypeScript project
18. Install all dependencies from Tech Stack section
19. Configure Tailwind CSS
20. Create `src/types/index.ts` with all interfaces
21. Create `src/api/client.ts` with Axios + interceptors
22. Create `src/store/authStore.ts` and `src/store/uiStore.ts`
23. Build `LoginPage` and `MainLayout` with `Sidebar`
24. Configure React Router with protected routes
25. Test login flow end-to-end

### Phase 5 — Frontend: UI Primitives

26. Build `Badge.tsx` (priority + label variants)
27. Build `ProgressBar.tsx`
28. Build `CircularProgress.tsx`
29. Build `MetricCard.tsx`
30. Build `Modal.tsx` (uses `<dialog>` element)
31. Build `Checkbox.tsx`

### Phase 6 — Frontend: Daily & Weekly Views

32. Build `DailyPlanItem.tsx` component
33. Build `TimeBlock.tsx` (groups items by time of day)
34. Build `PlanItemForm.tsx`
35. Build `DailyPage.tsx` — wire up React Query hooks
36. Build `WeekDayColumn.tsx` with inline add
37. Build `WeeklyPage.tsx`

### Phase 7 — Frontend: Monthly & Tasks

38. Build `GoalCard.tsx` with `ProgressSlider.tsx`
39. Build `GoalHierarchyTree.tsx`
40. Build `GoalForm.tsx`
41. Build `MonthlyPage.tsx`
42. Build `TaskCard.tsx` with `SubtaskList.tsx`
43. Build `KanbanColumn.tsx`
44. Build `TaskForm.tsx`
45. Build `TaskBoardPage.tsx`

### Phase 8 — Frontend: Analytics & Polish

46. Build `WeeklyBarChart.tsx` (Recharts)
47. Build `VelocityChart.tsx` (Recharts)
48. Build `PriorityBreakdown.tsx`
49. Build `OKRHealthTree.tsx`
50. Build `AnalyticsPage.tsx`
51. Update `Sidebar` `TodayMiniWidget` with live data
52. Add loading skeletons to all pages
53. Add error boundary and empty states to all pages

---

## 14. Testing Checklist

Before calling any feature complete, verify all of the following:

### Auth
- [ ] Register creates user and returns tokens
- [ ] Login with wrong password returns 401
- [ ] Expired token auto-refreshes without user action
- [ ] Logged-out user is redirected to `/login`

### Daily View
- [ ] Items grouped correctly by time of day
- [ ] Checkbox toggles optimistically then syncs
- [ ] "→ Task" button converts item and creates Task
- [ ] Converted item shows "Task ↗" badge and hides "→ Task" button
- [ ] Calling convert twice on same item returns 400
- [ ] Date navigation moves between days correctly
- [ ] Add form creates item and appears in correct time block

### Weekly View
- [ ] Correct week dates shown for Mon–Sun
- [ ] Today's column is highlighted
- [ ] Plan chips toggle correctly
- [ ] Quick-add creates item in the correct date column
- [ ] Week navigation with offset works

### Monthly Goals
- [ ] Only goals for selected month/year appear
- [ ] Progress slider updates goal immediately (optimistic)
- [ ] Hierarchy tree loads milestones on expand
- [ ] Adding goal appears in list without full page reload
- [ ] Delete goal shows confirmation and removes from list

### Task Board
- [ ] 5 columns show correct tasks by status
- [ ] Arrow buttons move tasks to adjacent columns (optimistic)
- [ ] Expand shows subtasks with working checkboxes
- [ ] "From daily" badge appears on converted tasks
- [ ] Overdue tasks show red date
- [ ] Priority filter works client-side
- [ ] Add task modal submits and card appears in correct column

### Analytics
- [ ] All 4 stat cards show correct numbers
- [ ] Bar chart shows 7 days with correct proportions
- [ ] Velocity chart shows 4 weeks
- [ ] All numbers are whole integers (no decimals)

---

## 15. Known Edge Cases

| Scenario | Expected Behavior |
|---|---|
| User has no goals for selected month | Show empty state illustration + "Add your first goal" CTA |
| User has no plan items for selected day | Show empty state + "Add plan" button |
| A day has 0 items (weekly view) | Column is empty but still renders; "+" button visible |
| Task is deleted but its origin daily plan item still exists | `DailyPlanItem.is_converted` stays `True`. The "Task ↗" badge stays (don't show "→ Task" button again) |
| User navigates to future week with no items | Weekly view renders empty columns normally |
| Subtask added while task card is expanded | Optimistic add: subtask appears immediately, syncs in background |
| Progress set to 100% manually | Goal shows as "Done" (green indicator in analytics) |
| `due_date` is today | Not considered overdue — only dates strictly before today trigger overdue state |
| `scheduled_time` is null | Item sorted last within its time block group |
| Convert button clicked on slow connection | Button disabled and shows spinner while request is in flight |
| Milestone's `week_start` is not a Monday | Backend returns 400 with message: `"week_start must be a Monday"` |

---

*End of specification. Build ProPlanner.*