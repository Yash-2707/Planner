from django.urls import path
from .views import (
    DailySummaryView,
    WeeklySummaryView,
    MonthlySummaryView,
    VelocityView,
    TaskStatsView,
    StreakView,
    HeatmapView
)

urlpatterns = [
    path('daily-summary/', DailySummaryView.as_view(), name='daily-summary'),
    path('weekly-summary/', WeeklySummaryView.as_view(), name='weekly-summary'),
    path('monthly-summary/', MonthlySummaryView.as_view(), name='monthly-summary'),
    path('velocity/', VelocityView.as_view(), name='velocity'),
    path('task-stats/', TaskStatsView.as_view(), name='task-stats'),
    path('streak/', StreakView.as_view(), name='streak'),
    path('heatmap/', HeatmapView.as_view(), name='heatmap'),
]
