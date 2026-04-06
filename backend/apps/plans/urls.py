from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DailyPlanItemViewSet, Big3SelectionViewSet

router = DefaultRouter()
router.register(r'daily', DailyPlanItemViewSet, basename='daily-plan-item')
router.register(r'big3', Big3SelectionViewSet, basename='big3-selection')

urlpatterns = [
    path('', include(router.urls)),
]
