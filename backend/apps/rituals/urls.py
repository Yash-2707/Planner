from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DailyRitualViewSet

router = DefaultRouter()
router.register(r'', DailyRitualViewSet, basename='ritual')

urlpatterns = [
    path('', include(router.urls)),
]
