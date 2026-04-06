from django.contrib import admin
from .models import MonthlyGoal, WeeklyMilestone

@admin.register(MonthlyGoal)
class MonthlyGoalAdmin(admin.ModelAdmin):
    list_display = ('title', 'user', 'month', 'year', 'priority', 'progress')
    list_filter = ('user', 'month', 'year', 'priority')
    search_fields = ('title',)

@admin.register(WeeklyMilestone)
class WeeklyMilestoneAdmin(admin.ModelAdmin):
    list_display = ('title', 'goal', 'week_start', 'progress')
    list_filter = ('week_start', 'priority')
    search_fields = ('title',)
