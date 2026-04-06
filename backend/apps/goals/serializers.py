from rest_framework import serializers
from .models import MonthlyGoal, WeeklyMilestone

class WeeklyMilestoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = WeeklyMilestone
        fields = ['id', 'goal', 'title', 'description', 'week_start', 'progress', 'priority', 'created_at', 'updated_at']
        read_only_fields = ['id', 'progress', 'created_at', 'updated_at']

    def validate(self, data):
        # Goal ownership validation
        request = self.context.get('request')
        if request and 'goal' in data:
            if data['goal'].user != request.user:
                raise serializers.ValidationError({"goal": "You do not own this goal."})
                
        # Date validation for week_start (must be Monday)
        if 'week_start' in data:
            if data['week_start'].weekday() != 0:
                raise serializers.ValidationError({"week_start": "week_start must be a Monday"})
        return data

class MonthlyGoalSerializer(serializers.ModelSerializer):
    milestones_count = serializers.SerializerMethodField()
    milestones = WeeklyMilestoneSerializer(many=True, read_only=True)

    class Meta:
        model = MonthlyGoal
        fields = ['id', 'title', 'description', 'month', 'year', 'progress', 'color', 'priority', 'milestones_count', 'milestones', 'created_at', 'updated_at']
        read_only_fields = ['id', 'progress', 'created_at', 'updated_at']

    def get_milestones_count(self, obj):
        return obj.milestones.count()
