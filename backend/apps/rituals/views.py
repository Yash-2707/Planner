from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import DailyRitual
from .serializers import DailyRitualSerializer

class DailyRitualViewSet(viewsets.ModelViewSet):
    serializer_class = DailyRitualSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return DailyRitual.objects.filter(user=self.request.user)

    @action(detail=False, methods=['post'])
    def morning(self, request):
        date = request.data.get('date', timezone.localdate())
        energy_level = request.data.get('energy_level')
        intention = request.data.get('intention', "")

        ritual, created = DailyRitual.objects.update_or_create(
            user=request.user,
            date=date,
            defaults={
                'morning_done': True,
                'energy_level': energy_level,
                'intention': intention,
                'morning_completed_at': timezone.now()
            }
        )
        return Response(DailyRitualSerializer(ritual).data)

    @action(detail=False, methods=['post'])
    def shutdown(self, request):
        date = request.data.get('date', timezone.localdate())
        daily_win = request.data.get('daily_win', "")
        day_rating = request.data.get('day_rating')

        ritual, created = DailyRitual.objects.update_or_create(
            user=request.user,
            date=date,
            defaults={
                'shutdown_done': True,
                'daily_win': daily_win,
                'day_rating': day_rating,
                'shutdown_completed_at': timezone.now()
            }
        )
        return Response(DailyRitualSerializer(ritual).data)

    @action(detail=False, methods=['get'])
    def today_status(self, request):
        date = request.query_params.get('date', timezone.localdate())
        ritual = DailyRitual.objects.filter(user=request.user, date=date).first()
        if not ritual:
            return Response({
                "date": date,
                "morning_done": False,
                "shutdown_done": False,
                "energy_level": None,
                "intention": "",
                "daily_win": None,
                "day_rating": None
            })
        return Response(DailyRitualSerializer(ritual).data)
