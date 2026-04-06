from rest_framework import serializers
from .models import Task, Subtask, TaskLabel, FocusSession

class SubtaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subtask
        fields = ['id', 'title', 'is_done', 'order']

class TaskLabelSerializer(serializers.ModelSerializer):
    class Meta:
        model = TaskLabel
        fields = ['id', 'name', 'color']

class TaskSerializer(serializers.ModelSerializer):
    labels = TaskLabelSerializer(many=True, read_only=True)
    subtasks = SubtaskSerializer(many=True, read_only=True)
    subtasks_total = serializers.SerializerMethodField()
    subtasks_done = serializers.SerializerMethodField()
    cascade = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = ['id', 'title', 'description', 'status', 'priority', 'labels', 
                  'due_date', 'is_overdue', 'from_daily_plan', 'focus_sessions', 
                  'cascade', 'subtasks', 'subtasks_total', 'subtasks_done', 'order', 
                  'created_at', 'updated_at']
        read_only_fields = ['id', 'is_overdue', 'from_daily_plan', 'focus_sessions', 'order', 'created_at', 'updated_at']

    def get_subtasks_total(self, obj):
        return obj.subtasks.count()

    def get_subtasks_done(self, obj):
        return obj.subtasks.filter(is_done=True).count()

    def get_cascade(self, obj):
        res = {"goal": None, "milestone": None, "plan_item": None}
        if hasattr(obj, 'origin_plan_item') and obj.origin_plan_item:
            pi = obj.origin_plan_item
            res["plan_item"] = {"id": pi.id, "title": pi.title, "date": pi.date}
            if pi.milestone:
                ms = pi.milestone
                res["milestone"] = {"id": ms.id, "title": ms.title, "week_start": ms.week_start}
                res["goal"] = {"id": ms.goal.id, "title": ms.goal.title, "color": ms.goal.color}
        return res
