from django.contrib import admin
from .models import DailyPlanItem

@admin.register(DailyPlanItem)
class DailyPlanItemAdmin(admin.ModelAdmin):
    list_display = ('title', 'user', 'date', 'scheduled_time', 'is_done')
    list_filter = ('user', 'date', 'is_done')
    search_fields = ('title',)
