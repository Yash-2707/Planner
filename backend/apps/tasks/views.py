from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Task, Subtask, TaskLabel
from .serializers import TaskSerializer, SubtaskSerializer, TaskLabelSerializer
from django.utils import timezone
from datetime import timedelta

class TaskLabelViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = TaskLabelSerializer

    def get_queryset(self):
        return TaskLabel.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class TaskViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = TaskSerializer

    def get_queryset(self):
        queryset = Task.objects.filter(user=self.request.user)
        status_param = self.request.query_params.get('status')
        priority_param = self.request.query_params.get('priority')
        label_id = self.request.query_params.get('label')
        goal_id = self.request.query_params.get('goal_id')
        
        if status_param:
            queryset = queryset.filter(status=status_param)
        if priority_param:
            queryset = queryset.filter(priority=priority_param)
        if label_id:
            queryset = queryset.filter(labels__id=label_id)
        if goal_id:
            queryset = queryset.filter(origin_plan_item__milestone__goal_id=goal_id)
            
        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def perform_update(self, serializer):
        old_instance = self.get_object()
        new_instance = serializer.save()
        
        # Streak tracking: if task moved to 'done'
        if old_instance.status != 'done' and new_instance.status == 'done':
            # Check if it has an origin plan item
            if hasattr(new_instance, 'origin_plan_item') and new_instance.origin_plan_item:
                item = new_instance.origin_plan_item
                if not item.is_done:
                    item.is_done = True
                    item.save()
                    # Trigger streak recalculation for the item's date
                    self._update_streak(self.request.user, item.date)

    def _update_streak(self, user, date):
        from apps.plans.models import DailyPlanItem
        profile = user.profile
        done_count = DailyPlanItem.objects.filter(user=user, date=date, is_done=True).count()
        if done_count >= profile.streak_minimum_tasks:
            if profile.last_active_date == date - timedelta(days=1):
                profile.current_streak += 1
            elif profile.last_active_date != date:
                profile.current_streak = 1
            
            if profile.current_streak > profile.longest_streak:
                profile.longest_streak = profile.current_streak
            
            profile.last_active_date = date
            profile.save()

    @action(detail=True, methods=['patch'])
    def move(self, request, pk=None):
        task = self.get_object()
        new_status = request.data.get('status')
        if new_status:
            task.status = new_status
            task.save()
            # Trigger update logic for streak if moved to done
            if new_status == 'done':
                if hasattr(task, 'origin_plan_item') and task.origin_plan_item:
                    item = task.origin_plan_item
                    if not item.is_done:
                        item.is_done = True
                        item.save()
                        self._update_streak(request.user, item.date)
            
            return Response(self.get_serializer(task).data)
        return Response({"detail": "status field required"}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'])
    def reorder(self, request):
        status_val = request.data.get('status')
        ordered_ids = request.data.get('ordered_ids', [])
        
        tasks_to_update = []
        for i, task_id in enumerate(ordered_ids):
            task = Task.objects.filter(id=task_id, user=self.request.user).first()
            if task:
                task.order = i
                if status_val:
                    task.status = status_val
                tasks_to_update.append(task)
                
        Task.objects.bulk_update(tasks_to_update, ['order', 'status'])
        return Response({"detail": "Reordered successfully."})

    @action(detail=True, methods=['patch'])
    def focus_session(self, request, pk=None):
        task = self.get_object()
        task.focus_sessions += 1
        task.save()
        return Response({"focus_sessions": task.focus_sessions})

class SubtaskViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SubtaskSerializer

    def get_queryset(self):
        return Subtask.objects.filter(task__user=self.request.user)

    @action(detail=True, methods=['patch'])
    def toggle(self, request, pk=None):
        subtask = self.get_object()
        subtask.is_done = not subtask.is_done
        subtask.save()
        return Response(self.get_serializer(subtask).data)
