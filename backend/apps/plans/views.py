from django.utils import timezone
from datetime import timedelta
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import DailyPlanItem, Big3Selection
from .serializers import DailyPlanItemSerializer, Big3SelectionSerializer
from apps.tasks.models import Task, TaskStatus
from apps.users.models import UserProfile

class DailyPlanItemViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = DailyPlanItemSerializer

    def get_queryset(self):
        queryset = DailyPlanItem.objects.filter(user=self.request.user)
        date = self.request.query_params.get('date', None)
        date_range_start = self.request.query_params.get('date_range_start', None)
        date_range_end = self.request.query_params.get('date_range_end', None)
        
        if date:
            queryset = queryset.filter(date=date)
        if date_range_start and date_range_end:
            queryset = queryset.filter(date__range=[date_range_start, date_range_end])
            
        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=['patch'])
    def toggle(self, request, pk=None):
        item = self.get_object()
        old_done = item.is_done
        item.is_done = not item.is_done
        item.save()
        
        # Streak tracking (Rule 9)
        if not old_done and item.is_done:
            self._update_streak(request.user, item.date)
            
        return Response(self.get_serializer(item).data)

    def _update_streak(self, user, date):
        profile = user.profile
        # Check if today's threshold is met (e.g. 3 tasks)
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

    @action(detail=True, methods=['post'])
    def convert(self, request, pk=None):
        item = self.get_object()
        if item.is_converted:
            return Response({"detail": "This item has already been converted to a task."}, status=status.HTTP_400_BAD_REQUEST)
        
        task = Task.objects.create(
            user=item.user,
            title=item.title,
            description=item.notes if item.notes else "",
            status=TaskStatus.TODO,
            priority=item.priority
        )
        item.is_converted = True
        item.converted_task = task
        item.save()
        
        return Response({
            "plan_item": self.get_serializer(item).data,
            "task": {
                "id": task.id,
                "title": task.title,
                "status": task.status,
                "priority": task.priority,
            }
        }, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['patch'])
    def link(self, request, pk=None):
        item = self.get_object()
        milestone_id = request.data.get('milestone')
        if milestone_id is None:
            item.milestone = None
        else:
            from apps.goals.models import WeeklyMilestone
            milestone = WeeklyMilestone.objects.filter(id=milestone_id, goal__user=request.user).first()
            if not milestone:
                return Response({"error": "Milestone not found or access denied"}, status=status.HTTP_404_NOT_FOUND)
            
            # Validation
            week_end = milestone.week_start + timedelta(days=6)
            if item.date < milestone.week_start or item.date > week_end:
                 return Response({"error": f"Item date {item.date} is not within the milestone's week"}, status=status.HTTP_400_BAD_REQUEST)
            
            item.milestone = milestone
        
        item.save()
        return Response(self.get_serializer(item).data)

    @action(detail=False, methods=['post'])
    def rollover(self, request):
        date = request.data.get('date')
        action_type = request.data.get('action') # 'tomorrow' or 'inbox'
        
        items = DailyPlanItem.objects.filter(user=request.user, date=date, is_done=False)
        moved_count = 0
        inbox_count = 0
        
        if items.exists():
            if action_type == 'tomorrow':
                target_date = timezone.datetime.strptime(date, '%Y-%m-%d').date() + timedelta(days=1)
                for item in items:
                    DailyPlanItem.objects.create(
                        user=request.user,
                        title=item.title,
                        date=target_date,
                        priority=item.priority,
                        notes=item.notes,
                        is_rolled_over=True,
                        original_date=item.date
                    )
                    item.delete()
                    moved_count += 1
            elif action_type == 'inbox':
                from apps.inbox.models import InboxItem
                for item in items:
                    InboxItem.objects.create(
                        user=request.user,
                        title=item.title,
                        notes=item.notes,
                        source='strip'
                    )
                    item.delete()
                    inbox_count += 1
                    
        return Response({"moved": moved_count, "to_inbox": inbox_count})

class Big3SelectionViewSet(viewsets.ModelViewSet):
    serializer_class = Big3SelectionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Big3Selection.objects.filter(user=self.request.user)

    def list(self, request):
        date = request.query_params.get('date', timezone.localdate())
        selection = self.get_queryset().filter(date=date).first()
        if not selection:
            return Response({"detail": "Not found"}, status=status.HTTP_404_NOT_FOUND)
        return Response(self.get_serializer(selection).data)

    def update(self, request, *args, **kwargs):
        # Spec says PUT creates or replaces.
        date = request.data.get('date')
        selection, created = Big3Selection.objects.get_or_create(user=request.user, date=date)
        serializer = self.get_serializer(selection, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def status(self, request):
        date = request.query_params.get('date', timezone.localdate())
        selection = self.get_queryset().filter(date=date).first()
        if not selection:
             return Response({"slots_done": 0, "all_done": False, "slots": []})
        
        return Response({
            "slots_done": selection.slots_done,
            "all_done": selection.all_done,
            "slots": [
                {"id": s.id, "title": s.title, "is_done": s.is_done} if s else None 
                for s in [selection.slot_1, selection.slot_2, selection.slot_3]
            ]
        })
