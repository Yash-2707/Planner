from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TaskViewSet, SubtaskViewSet, TaskLabelViewSet

router = DefaultRouter()
router.register(r'labels', TaskLabelViewSet, basename='task-label')
router.register(r'', TaskViewSet, basename='task')

urlpatterns = [
    # Subtasks nested under task:
    path('<int:task_id>/subtasks/', TaskViewSet.as_view({'post': 'subtasks'}), name='task-subtasks-create'),
    path('<int:task_id>/subtasks/<int:pk>/', SubtaskViewSet.as_view({'get': 'retrieve', 'patch': 'partial_update', 'delete': 'destroy'}), name='subtask-detail'),
    path('<int:task_id>/subtasks/<int:pk>/toggle/', SubtaskViewSet.as_view({'patch': 'toggle'}), name='subtask-toggle'),
    
    path('', include(router.urls)),
]
