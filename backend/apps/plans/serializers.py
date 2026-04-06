from rest_framework import serializers
from apps.goals.models import WeeklyMilestone, MonthlyGoal
from .models import DailyPlanItem, Big3Selection

class DailyPlanItemSerializer(serializers.ModelSerializer):
    milestone_detail = serializers.SerializerMethodField()

    class Meta:
        model = DailyPlanItem
        fields = ['id', 'title', 'date', 'scheduled_time', 'is_done', 'is_converted', 
                  'converted_task', 'milestone', 'milestone_detail', 'notes', 'priority', 
                  'is_rolled_over', 'original_date', 'focus_sessions', 'created_at', 'updated_at']
        read_only_fields = ['id', 'is_converted', 'converted_task', 'is_rolled_over', 'original_date', 'focus_sessions', 'created_at', 'updated_at']

    def get_milestone_detail(self, obj):
        if obj.milestone:
            return {
                "id": obj.milestone.id,
                "title": obj.milestone.title,
                "week_start": obj.milestone.week_start,
                "goal": {
                    "id": obj.milestone.goal.id,
                    "title": obj.milestone.goal.title,
                    "color": obj.milestone.goal.color
                }
            }
        return None

    def validate(self, data):
        request = self.context.get('request')
        if request and 'milestone' in data and data['milestone']:
            if data['milestone'].goal.user != request.user:
                raise serializers.ValidationError({"milestone": "You do not own this milestone."})
            
            # Date validation: item date must be within milestone week
            item_date = data.get('date', self.instance.date if self.instance else None)
            if item_date:
                from datetime import timedelta
                week_start = data['milestone'].week_start
                week_end = week_start + timedelta(days=6)
                if item_date < week_start or item_date > week_end:
                    raise serializers.ValidationError({"date": f"Item date {item_date} is not within the milestone's week ({week_start} to {week_end})"})
        return data

class Big3SelectionSerializer(serializers.ModelSerializer):
    slots_done = serializers.ReadOnlyField()
    all_done = serializers.ReadOnlyField()

    class Meta:
        model = Big3Selection
        fields = ['id', 'date', 'slot_1', 'slot_2', 'slot_3', 'slots_done', 'all_done']
        read_only_fields = ['id', 'slots_done', 'all_done']

    def validate(self, data):
        request = self.context.get('request')
        user = request.user if request else None
        date = data.get('date')

        for field in ['slot_1', 'slot_2', 'slot_3']:
            item = data.get(field)
            if item:
                if user and item.user != user:
                    raise serializers.ValidationError({field: "You do not own this item."})
                if date and item.date != date:
                    raise serializers.ValidationError({field: f"Item date {item.date} does not match selection date {date}."})
        return data
