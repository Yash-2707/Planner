from django.db import models
from django.contrib.auth.models import AbstractUser

from django.db.models.signals import post_save
from django.dispatch import receiver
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

@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        UserProfile.objects.get_or_create(user=instance)

@receiver(post_save, sender=User)
def save_user_profile(sender, instance, **kwargs):
    instance.profile.save()
