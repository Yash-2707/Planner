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


class FocusSession(TimeStampedModel):
    user             = models.ForeignKey(User, on_delete=models.CASCADE, related_name='focus_sessions')
    task             = models.ForeignKey(Task, on_delete=models.SET_NULL, null=True, blank=True, related_name='focus_session_records')
    start_time       = models.DateTimeField(auto_now_add=True)
    end_time         = models.DateTimeField(null=True, blank=True)
    duration_minutes = models.PositiveIntegerField(default=0)
    is_completed     = models.BooleanField(default=False)

    def __str__(self):
        return f"Focus Session for {self.user.username} - {self.duration_minutes}m"
