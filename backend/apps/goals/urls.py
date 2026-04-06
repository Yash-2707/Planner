from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MonthlyGoalViewSet, WeeklyMilestoneViewSet

router = DefaultRouter()
router.register(r'monthly', MonthlyGoalViewSet, basename='monthly-goal')
router.register(r'milestones', WeeklyMilestoneViewSet, basename='weekly-milestone')

urlpatterns = [
    path('', include(router.urls)),
]
