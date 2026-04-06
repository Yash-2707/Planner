from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import InboxItem
from .serializers import InboxItemSerializer
from apps.plans.models import DailyPlanItem
from apps.tasks.models import Task

class InboxItemViewSet(viewsets.ModelViewSet):
    serializer_class = InboxItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        processed = self.request.query_params.get('processed', 'false').lower() == 'true'
        return InboxItem.objects.filter(user=self.request.user, is_processed=processed)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=['post'])
    def to_daily(self, request, pk=None):
        inbox_item = self.get_object()
        date = request.data.get('date')
        if not date:
            return Response({"error": "date is required"}, status=status.HTTP_400_BAD_REQUEST)
        
        plan_item = DailyPlanItem.objects.create(
            user=request.user,
            title=inbox_item.title,
            notes=inbox_item.notes if inbox_item.notes else "",
            date=date,
            scheduled_time=request.data.get('scheduled_time'),
            priority=request.data.get('priority', 'medium')
        )
        inbox_item.is_processed = True
        inbox_item.save()
        return Response({"detail": "Converted to daily plan item", "item_id": plan_item.id}, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def to_task(self, request, pk=None):
        inbox_item = self.get_object()
        task = Task.objects.create(
            user=request.user,
            title=inbox_item.title,
            description=inbox_item.notes if inbox_item.notes else "",
            status=request.data.get('status', 'todo'),
            priority=request.data.get('priority', 'medium')
        )
        inbox_item.is_processed = True
        inbox_item.save()
        return Response({"detail": "Converted to task", "task_id": task.id}, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'])
    def bulk_process(self, request):
        ids = request.data.get('ids', [])
        action_type = request.data.get('action') # 'to_daily' or 'delete'
        
        items = InboxItem.objects.filter(id__in=ids, user=request.user)
        if action_type == 'to_daily':
            date = request.data.get('date')
            for item in items:
                DailyPlanItem.objects.create(user=request.user, title=item.title, date=date)
                item.is_processed = True
                item.save()
        elif action_type == 'delete':
            items.delete()
            
        return Response({"detail": f"Processed {items.count()} items"})
