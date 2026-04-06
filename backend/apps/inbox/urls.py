from rest_framework.routers import DefaultRouter
from .views import InboxItemViewSet

router = DefaultRouter()
router.register(r'inbox_items', InboxItemViewSet, basename='inbox_item')

urlpatterns = router.urls
