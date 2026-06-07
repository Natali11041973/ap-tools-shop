from rest_framework import serializers
from .models import Order, OrderItem
from apps.shop.serializers import ProductSerializer


class OrderItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'price', 'quantity', 'get_cost']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    user_name = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'user', 'user_name', 'first_name', 'last_name', 'email',
            'phone', 'address', 'city', 'postal_code', 'created_at',
            'updated_at', 'status', 'paid', 'total_price', 'items',
            'coupon', 'discount'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']