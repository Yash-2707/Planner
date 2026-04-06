# ProPlanner v2 — Full-Stack Build Specification

> **For Antigravity:** Read this document completely before writing any code. Every model, endpoint, component, and business rule is defined here. Build in the exact order specified in Section 13. Do not invent fields, endpoints, or behaviour not described here. When something is ambiguous, default to the simpler interpretation and leave a `# TODO:` comment.

---

## Table of Contents

1. [What Is New in v2](#1-what-is-new-in-v2)
2. [Tech Stack](#2-tech-stack)
3. [Repository Structure](#3-repository-structure)
4. [Environment Setup](#4-environment-setup)
5. [Database Schema & Django Models](#5-database-schema--django-models)
6. [Django REST API — All Endpoints](#6-django-rest-api--all-endpoints)
7. [Frontend Architecture](#7-frontend-architecture)
8. [TypeScript Types](#8-typescript-types)
9. [State Management](#9-state-management)
10. [Feature Specifications](#10-feature-specifications)
11. [Business Logic Rules](#11-business-logic-rules)
12. [Authentication & Permissions](#12-authentication--permissions)
13. [Build Order](#13-build-order)
14. [Testing Checklist](#14-testing-checklist)
15. [Edge Cases](#15-edge-cases)

---

## 1. What Is New in v2

v1 had Monthly Goals, Weekly Milestones, Daily Plan Items, and Tasks as four isolated silos. The user could not see how a daily task connected to a weekly milestone or a monthly goal. v2 fixes this completely.

### The Core Problem v2 Solves

```
v1 (broken):
  Monthly Goal  ←——— no visual connection ———→  Weekly Milestone
  Weekly Milestone ←— no visual connection —→  Daily Plan Item
  Daily Plan Item ←—— no visual connection ——→  Task (Kanban)

v2 (fixed):
  Monthly Goal
      │  (live % derived from children)
      └── Weekly Milestone  [week_start = Monday of this week]
              │  (live % derived from children)
              └── Daily Plan Item  [date = any day of that week]
                      │  (on convert)
                      └── Task  [Kanban card, carries origin chain]
```

Every item at every level knows its parent, and progress rolls up automatically.

### New Features Added in v2

| Feature | Description |
|---|---|
| Cascade context bar | Persistent 3-node breadcrumb on every screen showing goal → milestone → day linkage |
| Connection indicators | Visual dots, breadcrumbs, and top bars on every item showing cascade membership |
| Big 3 system | Daily ritual: pick 3 non-negotiable tasks, tracked separately |
| Focus timer | Pomodoro-style 25/5 timer attached to a specific task |
| Quick capture inbox | Global ⌘K capture → Inbox → process to daily/task/goal |
| Morning startup ritual | Guided 3-step modal: energy check-in, set intention, pick Big 3 |
| End-of-day shutdown | Guided close: rollover incomplete items, log a win, rate the day |
| Streak tracking | Consecutive active-day counter with configurable threshold |
| Activity heatmap | GitHub-style full-year completion calendar |
| Auto-rollover | Incomplete items get deferred to tomorrow or inbox at day close |
| Cascade auto-progress | Goal/milestone % computed from children, not set manually |
| Origin trail | Every task card shows its full chain: Goal → Milestone → Daily Item → Task |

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
| Env | python-decouple | 3.8+ |
| Filtering | django-filter | 23.5 |

### Frontend

| Layer | Technology | Version |
|---|---|---|
| Language | TypeScript | 5.x |
| Framework | React | 18.x |
| Build | Vite | 5.x |
| Routing | React Router DOM | 6.x |
| State | Zustand | 4.x |
| Data fetching | TanStack Query v5 | 5.x |
| HTTP | Axios | 1.x |
| Charts | Recharts | 2.x |
| Dates | date-fns | 3.x |
| Icons | Lucide React | 0.383.x |
| Styling | Tailwind CSS | 3.x |
| Forms | React Hook Form + Zod | latest |

---

## 3. Repository Structure

```
proplanner/
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── config/
│   │   ├── settings/
│   │   │   ├── base.py
│   │   │   ├── development.py
│   │   │   └── production.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   └── apps/
│       ├── core/
│       │   └── models.py          # TimeStampedModel abstract base
│       ├── users/
│       │   ├── models.py          # UserProfile (streak, settings)
│       │   ├── serializers.py
│       │   ├── views.py
│       │   └── urls.py
│       ├── goals/
│       │   ├── models.py          # MonthlyGoal, WeeklyMilestone
│       │   ├── serializers.py
│       │   ├── views.py
│       │   └── urls.py
│       ├── plans/
│       │   ├── models.py          # DailyPlanItem, Big3Selection
│       │   ├── serializers.py
│       │   ├── views.py
│       │   └── urls.py
│       ├── tasks/
│       │   ├── models.py          # Task, Subtask, TaskLabel
│       │   ├── serializers.py
│       │   ├── views.py
│       │   └── urls.py
│       ├── inbox/
│       │   ├── models.py          # InboxItem
│       │   ├── serializers.py
│       │   ├── views.py
│       │   └── urls.py
│       ├── rituals/
│       │   ├── models.py          # DailyRitual (morning + shutdown log)
│       │   ├── serializers.py
│       │   ├── views.py
│       │   └── urls.py
│       └── analytics/
│           └── views.py           # Read-only computed endpoints
│
└── frontend/
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.ts
    ├── tsconfig.json
    ├── index.html
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── api/
        │   ├── client.ts
        │   ├── goals.ts
        │   ├── plans.ts
        │   ├── tasks.ts
        │   ├── inbox.ts
        │   ├── rituals.ts
        │   └── auth.ts
        ├── store/
        │   ├── authStore.ts
        │   ├── uiStore.ts
        │   └── timerStore.ts      # Pomodoro timer state
        ├── hooks/
        │   ├── useGoals.ts
        │   ├── usePlans.ts
        │   ├── useTasks.ts
        │   ├── useInbox.ts
        │   ├── useRituals.ts
        │   ├── useStreak.ts
        │   └── useAnalytics.ts
        ├── types/index.ts
        ├── utils/
        │   ├── dates.ts
        │   ├── cascade.ts         # Helpers for computing cascade health
        │   └── formatting.ts
        ├── components/
        │   ├── ui/
        │   │   ├── Badge.tsx
        │   │   ├── ProgressBar.tsx
        │   │   ├── CircularProgress.tsx
        │   │   ├── MetricCard.tsx
        │   │   ├── Modal.tsx
        │   │   ├── Checkbox.tsx
        │   │   └── Toast.tsx
        │   ├── layout/
        │   │   ├── Sidebar.tsx
        │   │   ├── MainLayout.tsx
        │   │   └── CascadeContextBar.tsx   # NEW — persistent top bar
        │   ├── cascade/
        │   │   ├── CascadeTree.tsx         # NEW — the connected hierarchy tree
        │   │   ├── CascadeNodeL1.tsx       # Monthly goal node
        │   │   ├── CascadeNodeL2.tsx       # Weekly milestone node
        │   │   ├── CascadeNodeL3.tsx       # Daily item node
        │   │   ├── OriginTrail.tsx         # NEW — goal→milestone→daily→task chain
        │   │   ├── LinkPickerModal.tsx     # NEW — link an item to a milestone/goal
        │   │   └── CascadeHealthPill.tsx   # NEW — green/amber/red health indicator
        │   ├── goals/
        │   │   ├── GoalCard.tsx
        │   │   ├── GoalForm.tsx
        │   │   └── MilestoneCard.tsx
        │   ├── plans/
        │   │   ├── DailyPlanItem.tsx       # Updated with connection dot
        │   │   ├── TimeBlock.tsx
        │   │   ├── WeekDayColumn.tsx       # Updated with milestone tag
        │   │   ├── MilestoneTrack.tsx      # NEW — weekly swimlane
        │   │   ├── Big3Card.tsx            # NEW
        │   │   ├── FocusTimerBar.tsx       # NEW
        │   │   └── QuickCaptureStrip.tsx   # NEW
        │   ├── tasks/
        │   │   ├── TaskCard.tsx            # Updated with cascade indicators
        │   │   ├── KanbanColumn.tsx
        │   │   ├── TaskForm.tsx            # Updated with cascade picker
        │   │   └── SubtaskList.tsx
        │   ├── inbox/
        │   │   ├── InboxItem.tsx           # NEW
        │   │   ├── ProcessActions.tsx      # NEW — defer/schedule/convert actions
        │   │   └── CmdKOverlay.tsx         # NEW — global capture overlay
        │   ├── rituals/
        │   │   ├── MorningRitual.tsx       # NEW — 3-step startup modal
        │   │   └── ShutdownRitual.tsx      # NEW — end-of-day modal
        │   └── analytics/
        │       ├── HeatmapCalendar.tsx     # NEW
        │       ├── StreakCard.tsx          # NEW
        │       ├── WeeklyBarChart.tsx
        │       ├── VelocityChart.tsx
        │       └── PriorityBreakdown.tsx
        └── pages/
            ├── DailyPage.tsx
            ├── WeeklyPage.tsx
            ├── MonthlyPage.tsx
            ├── TaskBoardPage.tsx
            ├── InboxPage.tsx              # NEW
            ├── AnalyticsPage.tsx
            └── LoginPage.tsx
```

---

## 4. Environment Setup

### Backend `.env`

```env
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=postgres://proplanner:password@localhost:5432/proplanner_db
CORS_ALLOWED_ORIGINS=http://localhost:5173
ACCESS_TOKEN_LIFETIME_MINUTES=60
REFRESH_TOKEN_LIFETIME_DAYS=7
STREAK_MINIMUM_TASKS=3
```

### Frontend `.env`

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

### `requirements.txt`

```
Django==4.2.13
djangorestframework==3.14.0
djangorestframework-simplejwt==5.3.0
django-cors-headers==4.3.1
python-decouple==3.8
psycopg2-binary==2.9.9
django-filter==23.5
```

### Setup Commands

```bash
# Backend
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver       # → http://localhost:8000

# Frontend
cd frontend
npm install
npm run dev                      # → http://localhost:5173
```

---

## 5. Database Schema & Django Models

### Abstract Base (`apps/core/models.py`)

```python
from django.db import models

class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
```

---

### `apps/users/models.py`

```python
from django.contrib.auth.models import AbstractUser
from django.db import models
from apps.core.models import TimeStampedModel


class User(AbstractUser):
    pass


class UserProfile(TimeStampedModel):
    """
    Extended settings and streak data for each user.
    Created automatically via post_save signal when User is created.
    """
    user                  = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    streak_minimum_tasks  = models.PositiveSmallIntegerField(default=3)
    current_streak        = models.PositiveIntegerField(default=0)
    longest_streak        = models.PositiveIntegerField(default=0)
    last_active_date      = models.DateField(null=True, blank=True)
    morning_ritual_time   = models.TimeField(null=True, blank=True)   # preferred trigger time
    shutdown_ritual_time  = models.TimeField(null=True, blank=True)

    def __str__(self):
        return f"Profile({self.user.username})"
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
    INDIGO = 'indigo', 'Indigo'


class Priority(models.TextChoices):
    CRITICAL = 'critical', 'Critical'
    HIGH     = 'high',     'High'
    MEDIUM   = 'medium',   'Medium'
    LOW      = 'low',      'Low'


class MonthlyGoal(TimeStampedModel):
    """
    Top level of the OKR cascade.
    progress is AUTO-COMPUTED from its milestones — never set manually.
    """
    user        = models.ForeignKey(User, on_delete=models.CASCADE, related_name='monthly_goals')
    title       = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    month       = models.PositiveSmallIntegerField()          # 1–12
    year        = models.PositiveSmallIntegerField()
    color       = models.CharField(max_length=10, choices=GoalColor.choices, default=GoalColor.INDIGO)
    priority    = models.CharField(max_length=10, choices=Priority.choices, default=Priority.MEDIUM)
    is_archived = models.BooleanField(default=False)

    class Meta:
        ordering = ['-year', '-month', 'title']

    @property
    def progress(self):
        """Average progress across all milestones. 0 if no milestones."""
        milestones = self.milestones.all()
        if not milestones.exists():
            return 0
        return round(sum(m.progress for m in milestones) / milestones.count())

    def __str__(self):
        return f"{self.title} ({self.month}/{self.year})"


class WeeklyMilestone(TimeStampedModel):
    """
    Second level. Always tied to a Monday (week_start).
    progress is AUTO-COMPUTED from linked DailyPlanItems.
    """
    goal        = models.ForeignKey(MonthlyGoal, on_delete=models.CASCADE, related_name='milestones')
    title       = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    week_start  = models.DateField()                          # MUST be a Monday
    priority    = models.CharField(max_length=10, choices=Priority.choices, default=Priority.MEDIUM)

    class Meta:
        ordering = ['week_start']

    @property
    def progress(self):
        """% of linked daily plan items that are done."""
        items = self.daily_items.all()
        if not items.exists():
            return 0
        done = items.filter(is_done=True).count()
        return round((done / items.count()) * 100)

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
    A planned activity for a specific day.
    Can be optionally linked to a WeeklyMilestone (which links it to a MonthlyGoal).
    Can be converted to a Task exactly once.
    """
    user           = models.ForeignKey(User, on_delete=models.CASCADE, related_name='daily_plan_items')
    milestone      = models.ForeignKey(
                         WeeklyMilestone, on_delete=models.SET_NULL,
                         null=True, blank=True, related_name='daily_items'
                     )
    title          = models.CharField(max_length=300)
    date           = models.DateField()
    scheduled_time = models.TimeField(null=True, blank=True)
    is_done        = models.BooleanField(default=False)
    is_converted   = models.BooleanField(default=False)
    converted_task = models.OneToOneField(
                         'tasks.Task', on_delete=models.SET_NULL,
                         null=True, blank=True, related_name='origin_plan_item'
                     )
    is_rolled_over = models.BooleanField(default=False)   # True if moved from a previous day
    original_date  = models.DateField(null=True, blank=True)  # set if rolled over
    notes          = models.TextField(blank=True)
    priority       = models.CharField(max_length=10, choices=Priority.choices, default=Priority.MEDIUM)
    focus_sessions = models.PositiveSmallIntegerField(default=0)  # pomodoro sessions completed

    class Meta:
        ordering = ['date', 'scheduled_time']

    @property
    def cascade_goal(self):
        if self.milestone:
            return self.milestone.goal
        return None

    def __str__(self):
        return f"{self.title} on {self.date}"


class Big3Selection(TimeStampedModel):
    """
    The user's 3 chosen non-negotiable tasks for a given day.
    Exactly 3 slots. Each slot can be filled or empty.
    """
    user   = models.ForeignKey(User, on_delete=models.CASCADE, related_name='big3_selections')
    date   = models.DateField()
    slot_1 = models.ForeignKey(DailyPlanItem, on_delete=models.SET_NULL, null=True, blank=True, related_name='+')
    slot_2 = models.ForeignKey(DailyPlanItem, on_delete=models.SET_NULL, null=True, blank=True, related_name='+')
    slot_3 = models.ForeignKey(DailyPlanItem, on_delete=models.SET_NULL, null=True, blank=True, related_name='+')

    class Meta:
        unique_together = [['user', 'date']]

    @property
    def slots_done(self):
        count = 0
        for slot in [self.slot_1, self.slot_2, self.slot_3]:
            if slot and slot.is_done:
                count += 1
        return count

    @property
    def all_done(self):
        return (
            self.slot_1 and self.slot_1.is_done and
            self.slot_2 and self.slot_2.is_done and
            self.slot_3 and self.slot_3.is_done
        )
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
    BACKLOG    = 'backlog',     'Backlog'
    TODO       = 'todo',       'To Do'
    INPROGRESS = 'inprogress', 'In Progress'
    REVIEW     = 'review',     'Review'
    DONE       = 'done',       'Done'


class TaskLabel(TimeStampedModel):
    user  = models.ForeignKey(User, on_delete=models.CASCADE, related_name='labels')
    name  = models.CharField(max_length=50)
    color = models.CharField(max_length=20, default='blue')

    class Meta:
        unique_together = [['user', 'name']]


class Task(TimeStampedModel):
    """
    A unit of work on the Kanban board.
    Carries its full cascade origin (goal + milestone + plan_item) for the origin trail.
    """
    user        = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tasks')
    title       = models.CharField(max_length=300)
    description = models.TextField(blank=True)
    status      = models.CharField(max_length=15, choices=TaskStatus.choices, default=TaskStatus.TODO)
    priority    = models.CharField(max_length=10, choices=Priority.choices, default=Priority.MEDIUM)
    labels      = models.ManyToManyField(TaskLabel, blank=True, related_name='tasks')
    due_date    = models.DateField(null=True, blank=True)
    order       = models.PositiveIntegerField(default=0)
    focus_sessions = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ['status', 'order', '-created_at']

    @property
    def from_daily_plan(self):
        return hasattr(self, 'origin_plan_item') and self.origin_plan_item is not None

    @property
    def cascade_goal(self):
        if self.from_daily_plan and self.origin_plan_item.milestone:
            return self.origin_plan_item.milestone.goal
        return None

    @property
    def cascade_milestone(self):
        if self.from_daily_plan and self.origin_plan_item.milestone:
            return self.origin_plan_item.milestone
        return None

    @property
    def is_overdue(self):
        from django.utils import timezone
        if self.due_date and self.status != TaskStatus.DONE:
            return self.due_date < timezone.localdate()
        return False


class Subtask(TimeStampedModel):
    task    = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='subtasks')
    title   = models.CharField(max_length=200)
    is_done = models.BooleanField(default=False)
    order   = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order', 'created_at']
```

---

### `apps/inbox/models.py`

```python
from django.db import models
from django.contrib.auth import get_user_model
from apps.core.models import TimeStampedModel

User = get_user_model()


class InboxItem(TimeStampedModel):
    """
    Raw captured thought. No date, no status, no goal.
    Gets processed into a DailyPlanItem, Task, or discarded.
    """
    class Source(models.TextChoices):
        QUICK_STRIP = 'strip',   'Quick strip'
        CMD_K       = 'cmdk',    'Cmd+K overlay'
        API         = 'api',     'API / email'

    user         = models.ForeignKey(User, on_delete=models.CASCADE, related_name='inbox_items')
    title        = models.CharField(max_length=300)
    notes        = models.TextField(blank=True)
    source       = models.CharField(max_length=10, choices=Source.choices, default=Source.CMD_K)
    is_processed = models.BooleanField(default=False)

    class Meta:
        ordering = ['-created_at']
```

---

### `apps/rituals/models.py`

```python
from django.db import models
from django.contrib.auth import get_user_model
from apps.core.models import TimeStampedModel

User = get_user_model()


class DailyRitual(TimeStampedModel):
    """
    Stores both the morning check-in and end-of-day shutdown data for a given day.
    Only one record per user per date.
    """
    user              = models.ForeignKey(User, on_delete=models.CASCADE, related_name='rituals')
    date              = models.DateField()

    # Morning fields
    morning_done      = models.BooleanField(default=False)
    energy_level      = models.PositiveSmallIntegerField(null=True, blank=True)  # 1–5
    intention         = models.CharField(max_length=300, blank=True)
    morning_completed_at = models.DateTimeField(null=True, blank=True)

    # Shutdown fields
    shutdown_done     = models.BooleanField(default=False)
    daily_win         = models.CharField(max_length=300, blank=True)
    day_rating        = models.PositiveSmallIntegerField(null=True, blank=True)  # 1–5
    shutdown_completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = [['user', 'date']]
```

---

## 6. Django REST API — All Endpoints

Base URL: `/api/v1/`  
All endpoints require JWT `Authorization: Bearer <token>` unless marked **[public]**.

---

### Auth

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register/` | `{username, email, password}` → `{access, refresh, user}` |
| POST | `/auth/login/` | `{username, password}` → `{access, refresh, user}` |
| POST | `/auth/token/refresh/` | `{refresh}` → `{access}` |
| GET | `/auth/me/` | Current user + profile |
| PATCH | `/auth/me/` | Update profile fields |

---

### Goals

#### Monthly Goals

| Method | Endpoint | Description |
|---|---|---|
| GET | `/goals/monthly/` | `?month=4&year=2026` — returns goals with computed `progress` |
| POST | `/goals/monthly/` | Create goal |
| GET | `/goals/monthly/{id}/` | Goal + nested milestones + computed progress |
| PATCH | `/goals/monthly/{id}/` | Update title, description, color, priority |
| DELETE | `/goals/monthly/{id}/` | Delete (cascades to milestones) |

**Note:** `progress` is always computed on the serializer from milestone children. Never accept `progress` in POST/PATCH body for MonthlyGoal — ignore it silently.

**GET `/goals/monthly/{id}/` response:**
```json
{
  "id": 1,
  "title": "Launch MVP",
  "description": "Ship core features",
  "month": 4,
  "year": 2026,
  "progress": 46,
  "color": "indigo",
  "priority": "critical",
  "milestones": [
    {
      "id": 1,
      "title": "Complete API layer",
      "week_start": "2026-03-30",
      "progress": 62,
      "priority": "high",
      "daily_items_total": 8,
      "daily_items_done": 5
    }
  ],
  "milestones_count": 3,
  "created_at": "...",
  "updated_at": "..."
}
```

#### Weekly Milestones

| Method | Endpoint | Description |
|---|---|---|
| GET | `/goals/milestones/` | `?goal_id=1` or `?week_start=2026-03-30` |
| POST | `/goals/milestones/` | `{goal, title, week_start, priority}` |
| GET | `/goals/milestones/{id}/` | Milestone + nested daily_items + progress |
| PATCH | `/goals/milestones/{id}/` | Update title, description, priority |
| DELETE | `/goals/milestones/{id}/` | Delete (sets DailyPlanItem.milestone = null for linked items) |

**Note:** `progress` is computed from linked DailyPlanItems. Never accept it in POST/PATCH.

---

### Plans

| Method | Endpoint | Description |
|---|---|---|
| GET | `/plans/daily/` | `?date=2026-04-02` or `?date_range_start=X&date_range_end=Y` |
| POST | `/plans/daily/` | Create plan item |
| GET | `/plans/daily/{id}/` | Single item with cascade info |
| PATCH | `/plans/daily/{id}/` | Update fields (title, time, priority, milestone, notes) |
| DELETE | `/plans/daily/{id}/` | Delete |
| PATCH | `/plans/daily/{id}/toggle/` | Toggle `is_done`. No body. Returns updated item + updated milestone progress. |
| POST | `/plans/daily/{id}/convert/` | Convert to Task. Returns `{plan_item, task}`. 400 if already converted. |
| PATCH | `/plans/daily/{id}/link/` | Link/unlink to a milestone. Body: `{"milestone": 3}` or `{"milestone": null}` |
| POST | `/plans/daily/rollover/` | Body: `{"date": "2026-04-02", "action": "tomorrow" or "inbox"}`. Moves all incomplete items from `date`. |

**GET single item response:**
```json
{
  "id": 1,
  "title": "Review API design doc",
  "date": "2026-04-02",
  "scheduled_time": "10:00:00",
  "is_done": false,
  "is_converted": false,
  "converted_task_id": null,
  "is_rolled_over": false,
  "original_date": null,
  "notes": "",
  "priority": "high",
  "focus_sessions": 1,
  "milestone": {
    "id": 1,
    "title": "Complete API layer",
    "week_start": "2026-03-30",
    "goal": {
      "id": 1,
      "title": "Launch MVP",
      "color": "indigo"
    }
  },
  "created_at": "...",
  "updated_at": "..."
}
```

**Big 3**

| Method | Endpoint | Description |
|---|---|---|
| GET | `/plans/big3/` | `?date=2026-04-02` — returns today's Big3Selection or 404 |
| PUT | `/plans/big3/` | Body: `{"date": "...", "slot_1": 5, "slot_2": 7, "slot_3": 12}`. Creates or fully replaces. |
| GET | `/plans/big3/status/` | `?date=2026-04-02` → `{slots_done: 2, all_done: false, slots: [...]}` |

---

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/tasks/` | `?status=inprogress`, `?priority=high`, `?label=1`, `?goal_id=1` (filter by cascade goal) |
| POST | `/tasks/` | Create task |
| GET | `/tasks/{id}/` | Task + subtasks + full cascade origin |
| PATCH | `/tasks/{id}/` | Update fields |
| DELETE | `/tasks/{id}/` | Delete |
| PATCH | `/tasks/{id}/move/` | `{"status": "inprogress"}` — change column |
| POST | `/tasks/reorder/` | `{"status": "todo", "ordered_ids": [3,1,5]}` |
| PATCH | `/tasks/{id}/focus_session/` | Increment `focus_sessions` by 1. No body. |

**GET `/tasks/{id}/` response includes full cascade:**
```json
{
  "id": 5,
  "title": "Review API design doc",
  "status": "inprogress",
  "priority": "high",
  "labels": [],
  "due_date": null,
  "is_overdue": false,
  "from_daily_plan": true,
  "focus_sessions": 2,
  "cascade": {
    "goal": {"id": 1, "title": "Launch MVP", "color": "indigo"},
    "milestone": {"id": 1, "title": "Complete API layer", "week_start": "2026-03-30"},
    "plan_item": {"id": 1, "title": "Review API design doc", "date": "2026-04-02"}
  },
  "subtasks": [
    {"id": 1, "title": "Check auth endpoints", "is_done": true, "order": 0},
    {"id": 2, "title": "Review pagination", "is_done": false, "order": 1}
  ],
  "subtasks_total": 2,
  "subtasks_done": 1,
  "order": 0,
  "created_at": "...",
  "updated_at": "..."
}
```

**Subtask endpoints:**

| Method | Endpoint | Description |
|---|---|---|
| POST | `/tasks/{id}/subtasks/` | `{"title": "..."}` |
| PATCH | `/tasks/{id}/subtasks/{sid}/` | Update title |
| DELETE | `/tasks/{id}/subtasks/{sid}/` | Delete |
| PATCH | `/tasks/{id}/subtasks/{sid}/toggle/` | Toggle is_done |

**Label endpoints:**

| Method | Endpoint | Description |
|---|---|---|
| GET | `/tasks/labels/` | All user labels |
| POST | `/tasks/labels/` | `{"name": "Backend", "color": "blue"}` |
| DELETE | `/tasks/labels/{id}/` | Delete label |

---

### Inbox

| Method | Endpoint | Description |
|---|---|---|
| GET | `/inbox/` | All unprocessed items. `?processed=true` for processed. |
| POST | `/inbox/` | `{"title": "...", "notes": "...", "source": "cmdk"}` |
| DELETE | `/inbox/{id}/` | Delete item |
| POST | `/inbox/{id}/to_daily/` | `{"date": "2026-04-03", "scheduled_time": "09:00", "priority": "medium"}` → creates DailyPlanItem, marks item processed |
| POST | `/inbox/{id}/to_task/` | `{"status": "todo", "priority": "medium"}` → creates Task, marks item processed |
| POST | `/inbox/bulk_process/` | `{"ids": [1,2,3], "action": "to_daily", "date": "2026-04-03"}` |

---

### Rituals

| Method | Endpoint | Description |
|---|---|---|
| GET | `/rituals/` | `?date=2026-04-02` — returns DailyRitual or 404 |
| POST | `/rituals/morning/` | `{"date": "...", "energy_level": 4, "intention": "Ship the login flow"}` — creates or updates morning fields |
| POST | `/rituals/shutdown/` | `{"date": "...", "daily_win": "Shipped login", "day_rating": 4}` — creates or updates shutdown fields |
| GET | `/rituals/today_status/` | Returns whether morning and shutdown are done for today |

**`/rituals/today_status/` response:**
```json
{
  "date": "2026-04-02",
  "morning_done": true,
  "shutdown_done": false,
  "energy_level": 4,
  "intention": "Ship the login flow",
  "daily_win": null,
  "day_rating": null
}
```

---

### Analytics

| Method | Endpoint | Description |
|---|---|---|
| GET | `/analytics/daily-summary/` | `?date=2026-04-02` — total, done, linked count, big3 status |
| GET | `/analytics/weekly-summary/` | `?week_start=2026-03-30` — per-day stats + milestone progress |
| GET | `/analytics/monthly-summary/` | `?month=4&year=2026` — goal progress + task stats |
| GET | `/analytics/velocity/` | Last 4 weeks completion % |
| GET | `/analytics/task-stats/` | Count by status + by priority |
| GET | `/analytics/streak/` | `{current_streak, longest_streak, last_active_date, this_month_active_days}` |
| GET | `/analytics/heatmap/` | `?year=2026` — 365 days with task counts and completion rate |

**`/analytics/heatmap/` response:**
```json
{
  "year": 2026,
  "days": [
    {"date": "2026-01-01", "total": 0, "done": 0, "rate": 0},
    {"date": "2026-01-02", "total": 5, "done": 4, "rate": 80},
    ...
  ]
}
```

**`/analytics/daily-summary/` response:**
```json
{
  "date": "2026-04-02",
  "total_items": 8,
  "done_items": 5,
  "linked_to_goals": 4,
  "completion_rate": 63,
  "big3": {
    "slot_1_done": true,
    "slot_2_done": true,
    "slot_3_done": false,
    "all_done": false
  },
  "inbox_count": 3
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

client.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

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

### Timer Store (`src/store/timerStore.ts`)

```typescript
import { create } from 'zustand';

interface TimerState {
  isRunning: boolean;
  isPaused: boolean;
  secondsLeft: number;
  totalSeconds: number;
  activeTaskId: number | null;
  sessionsToday: number;
  start: (taskId: number, durationMinutes?: number) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  tick: () => void;          // called by setInterval every second
  completeSession: () => void;
}

export const useTimerStore = create<TimerState>((set, get) => ({
  isRunning: false,
  isPaused: false,
  secondsLeft: 25 * 60,
  totalSeconds: 25 * 60,
  activeTaskId: null,
  sessionsToday: 0,
  start: (taskId, durationMinutes = 25) => {
    const total = durationMinutes * 60;
    set({ isRunning: true, isPaused: false, activeTaskId: taskId, secondsLeft: total, totalSeconds: total });
  },
  pause: () => set({ isPaused: true, isRunning: false }),
  resume: () => set({ isPaused: false, isRunning: true }),
  stop: () => set({ isRunning: false, isPaused: false, activeTaskId: null, secondsLeft: 25 * 60 }),
  tick: () => {
    const { secondsLeft } = get();
    if (secondsLeft <= 1) {
      get().completeSession();
    } else {
      set({ secondsLeft: secondsLeft - 1 });
    }
  },
  completeSession: () => {
    set((s) => ({
      isRunning: false,
      isPaused: false,
      secondsLeft: 25 * 60,
      sessionsToday: s.sessionsToday + 1,
    }));
    // Caller is responsible for calling PATCH /tasks/{id}/focus_session/ and
    // PATCH /plans/daily/{id}/focus_session/ to persist the session count.
  },
}));
```

### React Query Keys (`src/utils/queryKeys.ts`)

```typescript
export const queryKeys = {
  goals:          (month: number, year: number) => ['goals', 'monthly', month, year],
  goal:           (id: number)                  => ['goals', 'monthly', id],
  milestones:     (goalId?: number, weekStart?: string) => ['goals', 'milestones', goalId, weekStart],
  milestone:      (id: number)                  => ['goals', 'milestones', id],
  plans:          (date: string)                => ['plans', 'daily', date],
  plansRange:     (start: string, end: string)  => ['plans', 'daily', 'range', start, end],
  big3:           (date: string)                => ['plans', 'big3', date],
  tasks:          (filters?: object)            => ['tasks', filters ?? {}],
  task:           (id: number)                  => ['tasks', id],
  labels:         ()                            => ['tasks', 'labels'],
  inbox:          ()                            => ['inbox'],
  ritualStatus:   ()                            => ['rituals', 'today'],
  streak:         ()                            => ['analytics', 'streak'],
  heatmap:        (year: number)                => ['analytics', 'heatmap', year],
  analytics: {
    daily:        (date: string)                => ['analytics', 'daily', date],
    weekly:       (weekStart: string)           => ['analytics', 'weekly', weekStart],
    monthly:      (month: number, year: number) => ['analytics', 'monthly', month, year],
    velocity:     ()                            => ['analytics', 'velocity'],
    taskStats:    ()                            => ['analytics', 'task-stats'],
  },
};
```

---

## 8. TypeScript Types

```typescript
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
  daily_items_total: number;
  daily_items_done: number;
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
  converted_task_id: number | null;
  is_rolled_over: boolean;
  original_date: string | null;
  notes: string;
  priority: Priority;
  focus_sessions: number;
  milestone: {
    id: number;
    title: string;
    week_start: string;
    goal: { id: number; title: string; color: GoalColor };
  } | null;
  created_at: string;
  updated_at: string;
}

export interface Big3Selection {
  date: string;
  slot_1: DailyPlanItem | null;
  slot_2: DailyPlanItem | null;
  slot_3: DailyPlanItem | null;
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
```

---

## 9. State Management

### UI Store (`src/store/uiStore.ts`)

```typescript
import { create } from 'zustand';

interface UIState {
  activeView: 'daily' | 'weekly' | 'monthly' | 'tasks' | 'inbox' | 'analytics';
  selectedDate: string;
  weekOffset: number;
  monthOffset: number;

  // Cascade context — what the user is currently "browsing"
  contextGoalId:       number | null;
  contextMilestoneId:  number | null;

  // Global overlays
  cmdKOpen: boolean;
  morningRitualOpen: boolean;
  shutdownRitualOpen: boolean;

  setView: (v: UIState['activeView']) => void;
  setSelectedDate: (d: string) => void;
  setWeekOffset: (n: number) => void;
  setMonthOffset: (n: number) => void;
  setContextGoal: (id: number | null) => void;
  setContextMilestone: (id: number | null) => void;
  setCmdK: (open: boolean) => void;
  setMorningRitual: (open: boolean) => void;
  setShutdownRitual: (open: boolean) => void;
}
```

---

## 10. Feature Specifications

### 10.1 Cascade Context Bar

Render `<CascadeContextBar />` inside `<MainLayout />` directly below the sidebar, spanning the full content area width. Height: 44px.

The bar derives its content from `uiStore.selectedDate` and `uiStore.contextMilestoneId`:

```
Step 1: From selectedDate, determine week_start (previous Monday).
Step 2: Query milestones for that week_start to find which one is linked.
Step 3: From the milestone, get the parent monthly goal.
Step 4: Render: [Goal chip] → [Milestone chip] → [Date chip]
```

Cascade health logic:
- All 3 linked → green "Cascade active" pill
- Only goal + milestone linked but no items have that milestone → amber "Partial"
- No links → red "No cascade"

When user clicks an unlinked chip → open `<LinkPickerModal />` which shows a 2-level tree: monthly goals → their milestones. User selects a milestone → call `PATCH /plans/daily/{id}/link/` for all of today's items, or just set the context for new items.

### 10.2 Daily Plan Item — Connection Dot

Each `<DailyPlanItem />` row has a 3px wide colored strip on the far left edge:
- Indigo `#6366F1` if `item.milestone !== null`
- Gray `#E2E8F0` if `item.milestone === null`

On hover over the strip: show a tooltip `Part of: [milestone.title] → [goal.title]`.

On hover over an unlinked item row: show a ghost `Link to goal →` text at the far right (next to the "→ Task" button). Clicking it opens the `<LinkPickerModal />` for that specific item.

### 10.3 Big 3 System

`<Big3Card />` is rendered at the top of `<DailyPage />`, above the time blocks.

On mount, call `GET /plans/big3/?date=selectedDate`. If 404 → show empty state (3 dashed slots with numbered placeholders). If exists → populate slots.

Each slot is a dropdown that lists today's `DailyPlanItem` records as options. When user selects an item for a slot → call `PUT /plans/big3/` with updated slot values.

Visual states:
- Empty slot: dashed border, muted numbered label
- Filled slot: item title, priority badge, checkbox mirroring the item's `is_done`
- All 3 done: card background changes to `#F0FDF4`, heading changes to "Big 3 complete!", display a small celebration illustration in the top-right corner of the card

Checkbox in Big 3 card is a mirror — clicking it calls the same `PATCH /plans/daily/{id}/toggle/` as the item in the time block. Both update via React Query invalidation.

### 10.4 Focus Timer

`<FocusTimerBar />` is rendered between Big 3 card and the daily progress header.

Default state (collapsed): single row — "Focus timer" label, "25:00" display, play button, task selector dropdown.

Task selector lists today's incomplete plan items + incomplete Kanban tasks. User picks one → start is enabled.

On play: call `useTimerStore.start(taskId)`. A `setInterval` runs every second calling `useTimerStore.tick()`. The bar expands to show: selected task title, large 48px countdown, circular SVG progress ring (stroke-dasharray based on seconds remaining), pause/stop buttons, session count.

On session complete:
1. Call `PATCH /tasks/{id}/focus_session/` if the active item is a Task.
2. Call `PATCH /plans/daily/{id}/focus_session/` if the active item is a DailyPlanItem.
3. Show a "Session complete! Take a 5-minute break." notification.
4. Reset timer to 25:00.

The timer state persists across page navigation within the session (Zustand is in-memory). The timer stops if the user refreshes the page.

### 10.5 Quick Capture

`<QuickCaptureStrip />` is rendered at the bottom of every page, 44px tall, with only a top border.

On input Enter → call `POST /inbox/` with `{title: inputValue, source: 'strip'}`. Show a brief "Added to inbox ✓" toast for 2 seconds. Clear the input. Increment the inbox count badge in sidebar.

Global ⌘K shortcut: listen for `Cmd+K` / `Ctrl+K` in a `useEffect` at the top level in `App.tsx`. This sets `uiStore.cmdKOpen = true`.

`<CmdKOverlay />` renders a fullscreen overlay with a centered white pill input (480px wide). Subtext shows keyboard shortcuts:
- `Enter` → add to inbox
- `D + Enter` → add to today's plan (opens inline date/time confirmer)
- `T + Enter` → create as task (opens inline priority selector)

On Escape → close overlay.

### 10.6 Morning Startup Ritual

On first load of each day, query `GET /rituals/today_status/`. If `morning_done === false` → set `uiStore.morningRitualOpen = true`.

`<MorningRitual />` is a 3-step modal (use `<dialog>` element or a portal div). Steps:

Step 1 — Energy:
- 5 circular buttons (1=red, 2=orange, 3=amber, 4=light green, 5=green)
- Selection required to proceed

Step 2 — Intention:
- Single textarea "Today is a win if I..."
- Show yesterday's intention below in slate-400 as reference (from yesterday's DailyRitual)
- Optional (can proceed empty)

Step 3 — Big 3:
- List of today's plan items as selectable rows (checkbox + title + priority badge)
- Exactly 3 must be selected (counter shows "X of 3", button disabled until exactly 3)
- Also show inbox items in a collapsible "From inbox" section

On complete → `POST /rituals/morning/` → `PUT /plans/big3/` with selected items → close modal → reveal daily view with Big 3 pre-filled.

### 10.7 End-of-Day Shutdown

Triggered by "End day" button in sidebar footer OR automatically if user opens the app after 6pm and `shutdown_done === false`.

`<ShutdownRitual />` is a 4-section modal:

Section 1 — Scorecard (read-only): Show `GET /analytics/daily-summary/` data — tasks done, Big 3 hit count, goal-linked count, energy level logged this morning.

Section 2 — Rollover: List all incomplete `DailyPlanItem` records for today. Each row has 3 radio options: "Tomorrow", "This week" (moves to Friday of current week), "Someday" (goes to inbox). Defaults: Critical → Tomorrow, Low → Someday, others → Tomorrow. Bulk button "Move all to tomorrow."

On confirm → call `POST /plans/daily/rollover/` for items selected for "Tomorrow", and `POST /inbox/` for items going to "Someday" (then `DELETE /plans/daily/{id}/`).

Section 3 — Daily win: Single text input "Write one thing that went well..." (optional).

Section 4 — Rate the day: 5 stars, optional 1-line note.

On "Shut down for today" → `POST /rituals/shutdown/` → close modal → sidebar shows "Day closed" badge until midnight.

### 10.8 Streak Tracking

Streak is maintained on the backend in `UserProfile`. After every `PATCH /plans/daily/{id}/toggle/`, the backend checks if the user has met the `streak_minimum_tasks` threshold for today. If yes and `last_active_date` was yesterday → increment `current_streak`. If `last_active_date` was earlier → reset `current_streak` to 1. Update `longest_streak` if current exceeds it.

Frontend shows streak in two places:
1. Sidebar bottom widget: flame icon + current streak number
2. Analytics > Streak tab: full `<StreakCard />` component

`<StreakCard />` shows: large flame icon + "14 day streak" heading, best streak, this month's active days, 7-day dot row (green dot = met threshold, gray = missed).

### 10.9 Activity Heatmap

`<HeatmapCalendar />` is a child of `<AnalyticsPage />`.

Call `GET /analytics/heatmap/?year=2026`.

Render 52 columns × 7 rows of 12×12px squares with 2px gap. Color scale:
- 0 tasks: `#F1F5F9`
- 1–2 tasks: `#BBF7D0`
- 3–5 tasks: `#4ADE80`
- 6–9 tasks: `#16A34A`
- 10+ tasks: `#14532D`

Show month labels above columns, "M W F" row labels on the left. On cell hover: tooltip showing date, total tasks, done tasks. On cell click: `uiStore.setSelectedDate(date)` + navigate to daily view.

### 10.10 Cascade Tree (Monthly Page)

Replace the old simple goal list on `<MonthlyPage />` with `<CascadeTree />` as the primary component.

The tree shows all 3 levels expanded by default:

**Level 1 — Monthly Goal (L1 nodes):**
- 4px indigo left border (full row height, no radius)
- Goal color swatch circle + bold title (16px) + priority badge
- Right: large computed `progress`% in indigo + 8px progress bar + chevron
- Below title: "X milestones · Y daily items linked" count

**Level 2 — Weekly Milestone (L2 nodes, indented 24px):**
- Connector: vertical dashed indigo line from L1 border + horizontal dash to L2
- 3px sky-blue left border
- Calendar icon + milestone title (14px) + "Week of Mar 30" chip
- Right: computed `progress`% in sky-blue + mini progress bar
- Below: "X items · Y done this week"
- Click title → navigate to that week in weekly view

**Level 3 — Daily Items (L3 nodes, indented 48px):**
- Connector: vertical dashed sky-blue line from L2 + horizontal to L3
- 2px green left border
- Checkbox (green if done) + item title (13px) + date chip "Apr 2"
- Right: "Done" green pill OR date string in slate-400
- Click → navigate to that day in daily view

Empty milestones (no linked daily items): show amber tint + "No daily items linked yet" + "Link items →" button.

"Link items →" button opens a date picker + item multi-selector that calls `PATCH /plans/daily/{id}/link/` for each selected item.

### 10.11 Weekly Milestone Track

On `<WeeklyPage />`, above the 7 day columns, add a new `<MilestoneTrack />` zone (160px tall).

This zone shows the current week's milestones as horizontal pills spanning the full 7-column width. Each pill:
- Sky-blue left accent (4px) + milestone title + parent goal name below
- Right side: "34%" + mini progress bar

Below each pill: 7 thin vertical dashed connector lines dropping into each day column. The connector is sky-blue if that day has items linked to this milestone, gray if not.

Each day column header gets a new milestone name pill (sky-blue, truncated). Clicking it opens the `<LinkPickerModal />` for that day.

### 10.12 Origin Trail on Task Cards

The expanded state of `<TaskCard />` shows an `<OriginTrail />` component at the bottom.

Format: horizontal chain of 4 pills connected by `→` arrows:

```
[Monthly Goal: Launch MVP] → [Milestone: API Layer] → [Daily: Apr 2] → [This task]
```

Each pill is clickable and navigates to that item. Unlinked pills render as dashed with a `+` icon and clicking opens the appropriate link form. This gives full bidirectional navigation across the cascade.

---

## 11. Business Logic Rules

Enforce all of these on the backend. The frontend should not be the sole guard.

1. **`MonthlyGoal.progress` is read-only and computed.** Never store it. Compute it fresh in the serializer from `milestones.all()`. Return 0 if no milestones exist.

2. **`WeeklyMilestone.progress` is read-only and computed.** Compute from `daily_items.all()` — percentage of `is_done=True`. Return 0 if no items.

3. **`WeeklyMilestone.week_start` must be a Monday.** Validate in serializer: `if week_start.weekday() != 0: raise ValidationError("week_start must be a Monday.")` Weekday 0 = Monday in Python's `date.weekday()`.

4. **A `WeeklyMilestone` must belong to a `MonthlyGoal` owned by the same user.** Validate: `if milestone.goal.user != request.user: raise ValidationError(...)`.

5. **A `DailyPlanItem` linked to a `WeeklyMilestone` must have `date` within the milestone's week.** Validate: `week_end = milestone.week_start + timedelta(days=6)`. If `item.date < milestone.week_start or item.date > week_end: raise ValidationError(...)`.

6. **Convert to task is a one-time, irreversible operation.** `POST /plans/daily/{id}/convert/` returns `HTTP 400` if `item.is_converted == True`, with body `{"detail": "This item has already been converted to a task."}`.

7. **`Big3Selection` must reference `DailyPlanItem` records owned by the same user.** Validate all 3 slots in the serializer.

8. **`Big3Selection` slots must all be for the same date.** Validate: all non-null slot items must have `item.date == big3.date`.

9. **Streak computation runs server-side after every toggle.** On `PATCH /plans/daily/{id}/toggle/` where `is_done` becomes `True`, trigger streak recalculation for the item's `date`. Do not recompute on toggling back to False — a day already counted stays counted.

10. **User isolation.** Every `ViewSet.get_queryset()` must filter by `request.user`. No exceptions.

11. **Deleting a `Task` does not un-convert its origin plan item.** The `DailyPlanItem.is_converted` remains `True`. The `converted_task` FK becomes `null` via `SET_NULL`. This prevents a re-convert attempt.

12. **Rollover sets `is_rolled_over = True` and `original_date` on the new item.** When rolling over, create a new `DailyPlanItem` with the new date, `is_rolled_over=True`, `original_date=old_date`. Delete the old item.

13. **`InboxItem.is_processed` is set to `True` by the backend** when `POST /inbox/{id}/to_daily/` or `POST /inbox/{id}/to_task/` succeeds. Never accept `is_processed` in the POST body.

14. **`DailyRitual` is upserted, not created fresh.** `POST /rituals/morning/` checks if a record exists for that date. If yes, update fields. If no, create. Use `update_or_create`.

15. **Overdue is always computed at query time.** Never store it. `is_overdue = due_date < date.today() and status != 'done'`. A task due today is NOT overdue.

---

## 12. Authentication & Permissions

```python
# config/settings/base.py
from datetime import timedelta

AUTH_USER_MODEL = 'users.User'

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME':  timedelta(minutes=60),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS':  True,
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

Frontend protected routes:

```typescript
// All routes except /login require accessToken
const ProtectedRoute = () => {
  const { accessToken } = useAuthStore();
  return accessToken ? <Outlet /> : <Navigate to="/login" replace />;
};

// Route map:
// /login        → LoginPage
// /             → redirect to /daily
// /daily        → DailyPage
// /weekly       → WeeklyPage
// /monthly      → MonthlyPage
// /tasks        → TaskBoardPage
// /inbox        → InboxPage
// /analytics    → AnalyticsPage
```

---

## 13. Build Order

Follow this sequence exactly. Do not start the next step until the current step works.

### Phase 1 — Backend: Core + Auth

1. Create Django project. Configure `settings/base.py` and `settings/development.py`.
2. Create custom `User` model in `apps/users/`. Set `AUTH_USER_MODEL`.
3. Create `UserProfile` model with `post_save` signal to auto-create on user creation.
4. Create register, login, token-refresh, and `/auth/me/` endpoints.
5. Configure JWT settings, CORS, add all urls to `config/urls.py`.
6. Run migrations. Test auth with curl.

### Phase 2 — Backend: Goals

7. Create `apps/goals/models.py` — `MonthlyGoal`, `WeeklyMilestone` with computed `progress` properties.
8. Write serializers: `MonthlyGoalSerializer` (nested milestones on retrieve), `WeeklyMilestoneSerializer`.
9. Write ViewSets + urls. Validate `week_start` is a Monday. Validate goal ownership on milestone creation.
10. Test: create goal, create milestone under it, verify computed progress returns correctly.

### Phase 3 — Backend: Plans

11. Create `apps/plans/models.py` — `DailyPlanItem`, `Big3Selection`.
12. Write `DailyPlanItemSerializer` — include nested `milestone` with its `goal`.
13. Write ViewSet with custom actions: `toggle/`, `convert/`, `link/`.
14. Write `rollover/` endpoint (POST, not tied to a specific item).
15. Write `Big3SelectionViewSet` with `status/` action.
16. Test: create items, toggle, convert, link to milestone (verify milestone progress updates), rollover.

### Phase 4 — Backend: Tasks

17. Create `apps/tasks/models.py` — `TaskLabel`, `Task`, `Subtask`.
18. Write `TaskSerializer` — include nested `cascade` (computed from `origin_plan_item.milestone.goal`), `subtasks`, computed `is_overdue`, `from_daily_plan`.
19. Write ViewSet with `move/`, `reorder/`, `focus_session/` actions.
20. Write subtask nested endpoints and label endpoints.
21. Test: create task directly, create via plan item convert, verify cascade info on task, move between columns.

### Phase 5 — Backend: Inbox + Rituals + Analytics

22. Create `apps/inbox/models.py` and endpoints including `to_daily/` and `to_task/` actions.
23. Create `apps/rituals/models.py` — `DailyRitual`. Write `morning/`, `shutdown/`, `today_status/` endpoints using `update_or_create`.
24. Write streak recalculation logic. Trigger it in the `toggle/` action. Test streak increments correctly.
25. Write all analytics views: `daily-summary/`, `weekly-summary/`, `monthly-summary/`, `velocity/`, `task-stats/`, `streak/`, `heatmap/`.
26. Test all analytics endpoints with real data.

### Phase 6 — Frontend: Foundation

27. Scaffold Vite + React + TypeScript. Install all dependencies.
28. Configure Tailwind CSS.
29. Create `src/types/index.ts`.
30. Create `src/api/client.ts` with Axios + interceptors.
31. Create `authStore.ts`, `uiStore.ts`, `timerStore.ts`.
32. Build `LoginPage`. Configure React Router with `ProtectedRoute`.
33. Build `MainLayout` with `Sidebar` (nav items, streak widget, inbox count badge).
34. Test login, token persistence, protected route redirect.

### Phase 7 — Frontend: UI Primitives

35. Build `Badge.tsx` (priority variants + label variants).
36. Build `ProgressBar.tsx` (size and color variants).
37. Build `CircularProgress.tsx` (SVG ring, accepts percentage).
38. Build `MetricCard.tsx`.
39. Build `Modal.tsx` using `<dialog>` element.
40. Build `Toast.tsx` (auto-dismiss after 2s).

### Phase 8 — Frontend: Cascade Components

41. Build `CascadeHealthPill.tsx` — green/amber/red based on cascade state.
42. Build `LinkPickerModal.tsx` — 2-level goal → milestone selector.
43. Build `CascadeContextBar.tsx` — the persistent 3-node bar. Wire to `uiStore` + React Query.
44. Build `CascadeNodeL1.tsx`, `CascadeNodeL2.tsx`, `CascadeNodeL3.tsx` — the tree node components.
45. Build `CascadeTree.tsx` — assembles the full interactive tree.
46. Build `OriginTrail.tsx` — horizontal pill chain for task cards.

### Phase 9 — Frontend: Daily + Weekly Pages

47. Build `DailyPlanItem.tsx` with connection dot, toggle, "→ Task" button, link ghost action.
48. Build `Big3Card.tsx` — slots, dropdowns, all-done celebration state.
49. Build `FocusTimerBar.tsx` — collapsed/expanded, wire to `timerStore`.
50. Build `QuickCaptureStrip.tsx` — bottom strip, calls `POST /inbox/`.
51. Build `TimeBlock.tsx` — groups items into Morning/Afternoon/Evening.
52. Build `DailyPage.tsx` — compose all components, wire React Query hooks.
53. Build `MilestoneTrack.tsx` — weekly swimlane with connector lines.
54. Build `WeekDayColumn.tsx` — updated with milestone pill, connection dots on chips.
55. Build `WeeklyPage.tsx`.

### Phase 10 — Frontend: Monthly + Task Board

56. Build `GoalCard.tsx` (simplified — progress shown from cascade tree, not a slider).
57. Build `MonthlyPage.tsx` with `<CascadeTree />` as primary component.
58. Build `TaskCard.tsx` — updated with cascade top bar, breadcrumb line, origin trail.
59. Build `KanbanColumn.tsx`.
60. Build `TaskForm.tsx` — updated with cascade picker field.
61. Build `TaskBoardPage.tsx` with cascade filter bar.

### Phase 11 — Frontend: Inbox + Rituals

62. Build `CmdKOverlay.tsx` — global ⌘K listener in `App.tsx`, overlay component.
63. Build `InboxItem.tsx` with hover action tray.
64. Build `InboxPage.tsx`.
65. Build `MorningRitual.tsx` — 3-step modal, check ritual status on app load.
66. Build `ShutdownRitual.tsx` — 4-section modal, wire to shutdown endpoint.

### Phase 12 — Frontend: Analytics + Polish

67. Build `StreakCard.tsx`.
68. Build `HeatmapCalendar.tsx` — SVG grid, color scale, hover tooltip, click navigation.
69. Build `WeeklyBarChart.tsx` (Recharts).
70. Build `VelocityChart.tsx` (Recharts).
71. Build `PriorityBreakdown.tsx`.
72. Build `AnalyticsPage.tsx`.
73. Add loading skeletons to all pages (use a `Skeleton` component that renders gray placeholder bars).
74. Add empty states to all pages/components.
75. Add error boundaries at the page level.
76. Final pass: ensure `CascadeContextBar` renders on Daily, Weekly, and Tasks pages.

---

## 14. Testing Checklist

### Cascade Connection

- [ ] Create a monthly goal → it shows 0% progress
- [ ] Add a milestone under it → goal still shows 0% (no daily items yet)
- [ ] Add daily plan items linked to that milestone → milestone progress updates
- [ ] Mark items done → milestone % increases → goal % increases automatically
- [ ] CascadeContextBar shows correct health pill for a day with all 3 levels linked
- [ ] CascadeContextBar shows amber for a day with only goal + milestone linked but no daily items
- [ ] Link picker lists only milestones from current user's goals
- [ ] DailyPlanItem with milestone shows indigo dot; without shows gray dot
- [ ] Task converted from a linked daily item shows cascade breadcrumb in card
- [ ] Origin trail on expanded task card links correctly to all 3 ancestors
- [ ] Weekly milestone track shows connector lines only on days with linked items
- [ ] Cascade tree L3 items link to the correct day in daily view on click

### Big 3

- [ ] Morning ritual step 3 allows selecting exactly 3 items (not 2, not 4)
- [ ] Big 3 card slots reflect the selection
- [ ] Checking off an item in Big 3 card also checks it in the time block and vice versa
- [ ] All-done state triggers correctly only when all 3 are `is_done=True`
- [ ] Big 3 persists across page refresh (fetched from backend)

### Focus Timer

- [ ] Timer counts down from 25:00
- [ ] Pause/resume works correctly
- [ ] Stop resets to 25:00
- [ ] Session complete calls `focus_session/` endpoint on correct item type
- [ ] `focus_sessions` count increments on the item after session complete
- [ ] Timer continues running while navigating between pages

### Quick Capture + Inbox

- [ ] Enter in quick strip creates inbox item and clears input
- [ ] ⌘K opens overlay
- [ ] Escape closes overlay
- [ ] "D + Enter" in overlay creates a daily plan item (with date picker)
- [ ] "T + Enter" in overlay creates a task
- [ ] `to_daily/` action creates a plan item and marks inbox item processed
- [ ] `to_task/` action creates a task and marks inbox item processed
- [ ] Processed items disappear from default inbox list
- [ ] Inbox count badge in sidebar decrements correctly

### Rituals

- [ ] Morning ritual appears on first open of a new day
- [ ] Morning ritual does not appear if `morning_done=True`
- [ ] Energy level is required to proceed from step 1
- [ ] Exactly 3 items required to proceed from step 3
- [ ] On complete: Big 3 is pre-filled
- [ ] Shutdown ritual lists only today's incomplete items
- [ ] Rollover "Tomorrow" creates new items with `is_rolled_over=True`
- [ ] Rollover "Someday" moves items to inbox
- [ ] After shutdown: sidebar shows "Day closed" badge

### Streak + Heatmap

- [ ] Completing 3+ tasks in a day increments streak
- [ ] Missing a day resets streak on the following day
- [ ] Longest streak updates when current exceeds it
- [ ] Heatmap cell colors match the 5-level scale
- [ ] Clicking a heatmap cell navigates to that day in daily view
- [ ] Tooltip shows correct data on hover

---

## 15. Edge Cases

| Scenario | Expected Behaviour |
|---|---|
| Milestone deleted while daily items are linked to it | `DailyPlanItem.milestone` becomes `null` (SET_NULL). Items remain, cascade indicators show gray/unlinked. |
| Goal deleted | All its milestones cascade-delete. Linked plan items have their `milestone` set to null (SET_NULL on milestone delete). |
| User tries to link a plan item to a milestone from a different week | Backend returns 400: "Item date does not fall within the milestone's week." |
| User completes Big 3 items before the morning ritual runs | Ritual step 3 shows them as already-checked, skips straight to pre-filled state. |
| Focus timer reaches zero while the user is on a different page | `completeSession()` fires in Zustand. On return to daily page, session count is already incremented. Backend call may have failed if offline — show a retry toast. |
| Rollover called on a date with no incomplete items | Returns 200 with `{"moved": 0, "to_inbox": 0}`. No-op. |
| Week has no milestones | MilestoneTrack zone renders with "No milestones this week. Link one to see progress." + button. |
| Daily item is both in Big 3 and rolled over from yesterday | `is_rolled_over=True` does not affect Big 3 eligibility. It shows with a "Rolled" badge but can still be a Big 3 item. |
| Convert called on an item already converted | `HTTP 400 {"detail": "This item has already been converted to a task."}` |
| Heatmap requested for a year with no data | Returns 365 entries all with `total: 0, done: 0, rate: 0`. |
| User sets Big 3 with 3 items, then one item is deleted | `Big3Selection` slot becomes `null` (SET_NULL). The card shows 2 filled slots and 1 empty dashed slot. |
| Streak minimum tasks setting is changed mid-streak | New threshold applies from the next day's evaluation onwards. Past streak data is unchanged. |
| Two tabs open simultaneously | Last-write-wins for all mutations. React Query will revalidate on window focus, keeping the active tab fresh. |

---

*End of ProPlanner v2 specification. Build the cascade.*