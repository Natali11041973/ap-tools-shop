from django.shortcuts import render, get_object_or_404, redirect
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from apps.shop.models import Product
from .cart import Cart
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny



@api_view(['POST'])
@permission_classes([AllowAny])
def cart_add(request, product_id):
    cart = Cart(request)
    product = get_object_or_404(Product, id=product_id, available=True)
    quantity = int(request.data.get('quantity', 1))

    try:
        cart.add(product=product, quantity=quantity, override_quantity=False)
        return Response({'message': f'Товар {product.name} добавлен в корзину'}, status=status.HTTP_200_OK)
    except ValueError as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def cart_remove(request, product_id):
    cart = Cart(request)
    product = get_object_or_404(Product, id=product_id)
    cart.remove(product)
    return Response({'message': 'Товар удален из корзины'}, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([AllowAny])
def cart_detail(request):
    cart = Cart(request)
    cart_items = []
    for item in cart:
        cart_items.append({
            'id': item['product'].id,
            'name': item['product'].name,
            'price': str(item['price']),
            'quantity': item['quantity'],
            'total_price': str(item['total_price']),
        })
    return Response({
        'cart_items': cart_items,
        'total_price': str(cart.get_total_price()),
        'cart_count': len(cart),
    })


@api_view(['POST'])
@permission_classes([AllowAny])
def cart_clear(request):
    cart = Cart(request)
    cart.clear()
    return Response({'message': 'Корзина очищена'}, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
def cart_update(request, product_id):
    cart = Cart(request)
    product = get_object_or_404(Product, id=product_id)
    quantity = int(request.data.get('quantity', 1))
    if quantity > 0:
        cart.add(product=product, quantity=quantity, override_quantity=True)
    else:
        cart.remove(product)
    return Response({'message': 'Корзина обновлена'}, status=status.HTTP_200_OK)