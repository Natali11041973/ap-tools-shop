from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import viewsets, status
from .models import Order, OrderItem
from .serializers import OrderSerializer
from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse
import json
from .telegram import send_telegram_notification



# ===== API функции (для ручных маршрутов) =====
@api_view(['POST'])
@permission_classes([AllowAny])
@csrf_exempt
def create_order(request):
    """Создание нового заказа (временно без авторизации и CSRF)"""

    data = request.data

    order = Order.objects.create(
        first_name=data.get('first_name', ''),
        last_name=data.get('last_name', ''),
        email=data.get('email', ''),
        phone=data.get('phone', ''),
        address=data.get('address', ''),
        city=data.get('city', ''),
        postal_code=data.get('postal_code', ''),
        total_price=data.get('total_price', 0)
    )

    items = data.get('items', [])
    for item in items:
        OrderItem.objects.create(
            order=order,
            product_id=item.get('id'),
            price=item.get('price'),
            quantity=item.get('quantity', 1)
        )
    send_telegram_notification(order)
    serializer = OrderSerializer(order)
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([AllowAny])  # Временно разрешаем всем
def get_my_orders(request):
    """Получение заказов (временно без авторизации)"""
    orders = Order.objects.all().order_by('-created_at')
    serializer = OrderSerializer(orders, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def get_all_orders(request):
    """Получение всех заказов (для админа)"""
    orders = Order.objects.all().order_by('-created_at')
    serializer = OrderSerializer(orders, many=True)
    return Response(serializer.data)


# ===== ViewSet для router =====
class OrderViewSet(viewsets.ModelViewSet):
    """ViewSet для работы с заказами (используется в router)"""
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


@csrf_exempt
def create_order_simple(request):
    """Простой эндпоинт без CSRF и авторизации"""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)

            # Создаём заказ без пользователя (user = None)
            order = Order.objects.create(
                user=None,  # ← ВАЖНО: разрешаем NULL
                first_name=data.get('first_name', ''),
                last_name=data.get('last_name', ''),
                email=data.get('email', ''),
                phone=data.get('phone', ''),
                address=data.get('address', ''),
                city=data.get('city', ''),
                postal_code=data.get('postal_code', ''),
                total_price=data.get('total_price', 0)
            )

            items = data.get('items', [])
            for item in items:
                OrderItem.objects.create(
                    order=order,
                    product_id=item.get('id'),
                    price=item.get('price'),
                    quantity=item.get('quantity', 1)
                )

            send_telegram_notification(order)

            return JsonResponse({'status': 'ok', 'order_id': order.id}, status=201)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)

    return JsonResponse({'error': 'Method not allowed'}, status=405)