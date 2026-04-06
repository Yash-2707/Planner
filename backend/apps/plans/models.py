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
            (self.slot_1.is_done if self.slot_1 else True) and
            (self.slot_2.is_done if self.slot_2 else True) and
            (self.slot_3.is_done if self.slot_3 else True)
        )
