from rest_framework import serializers
from .models import Review

class ReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'product', 'user', 'username', 'rating', 'comment', 'created_at', 'is_approved']
        read_only_fields = ['id', 'user', 'username', 'created_at', 'is_approved', 'product']  # product теперь read_only