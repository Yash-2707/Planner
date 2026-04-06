from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import MonthlyGoal, WeeklyMilestone
from .serializers import MonthlyGoalSerializer, WeeklyMilestoneSerializer

class MonthlyGoalViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = MonthlyGoalSerializer

    def get_queryset(self):
        queryset = MonthlyGoal.objects.filter(user=self.request.user)
        month = self.request.query_params.get('month', None)
        year = self.request.query_params.get('year', None)
        if month:
            queryset = queryset.filter(month=month)
        if year:
            queryset = queryset.filter(year=year)
        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class WeeklyMilestoneViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = WeeklyMilestoneSerializer

    def get_queryset(self):
        queryset = WeeklyMilestone.objects.filter(goal__user=self.request.user)
        goal_id = self.request.query_params.get('goal_id', None)
        week_start = self.request.query_params.get('week_start', None)
        if goal_id:
            queryset = queryset.filter(goal_id=goal_id)
        if week_start:
            queryset = queryset.filter(week_start=week_start)
        return queryset

