from rest_framework import serializers
from .models import DailyRitual

class DailyRitualSerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyRitual
        fields = ['date', 'morning_done', 'shutdown_done', 'energy_level', 'intention', 
                  'morning_completed_at', 'daily_win', 'day_rating', 'shutdown_completed_at']
        read_only_fields = ['morning_completed_at', 'shutdown_completed_at']
