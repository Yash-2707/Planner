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
