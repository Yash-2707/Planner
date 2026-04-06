from rest_framework import serializers
from .models import InboxItem

class InboxItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = InboxItem
        fields = ['id', 'title', 'notes', 'source', 'is_processed', 'created_at']
        read_only_fields = ['id', 'is_processed', 'created_at']
