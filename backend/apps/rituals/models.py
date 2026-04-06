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

    def __str__(self):
        return f"Ritual for {self.user.username} on {self.date}"
