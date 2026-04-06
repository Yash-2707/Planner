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

    def __str__(self):
        return self.title
