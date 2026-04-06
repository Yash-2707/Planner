from django.contrib import admin
from .models import Task, TaskLabel, Subtask

@admin.register(TaskLabel)
class TaskLabelAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'color')
    list_filter = ('user',)
    search_fields = ('name',)

@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ('title', 'user', 'status', 'priority', 'due_date')
    list_filter = ('user', 'status', 'priority')
    search_fields = ('title',)

@admin.register(Subtask)
class SubtaskAdmin(admin.ModelAdmin):
    list_display = ('title', 'task', 'is_done')
    list_filter = ('is_done',)
    search_fields = ('title',)
