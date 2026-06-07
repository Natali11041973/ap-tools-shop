from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import models
from .models import Review
from .serializers import ReviewSerializer
from apps.shop.models import Product


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        return Review.objects.filter(is_approved=True)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['get'], url_path='product/(?P<product_id>[^/.]+)')
    def product_reviews(self, request, product_id=None):
        """Получение отзывов для конкретного товара"""
        try:
            product = Product.objects.get(id=product_id)
            reviews = product.reviews.filter(is_approved=True)
            serializer = self.get_serializer(reviews, many=True)

            # Считаем средний рейтинг
            avg_rating = reviews.aggregate(models.Avg('rating'))['rating__avg'] or 0
            reviews_count = reviews.count()

            return Response({
                'reviews': serializer.data,
                'avg_rating': round(avg_rating, 1),
                'reviews_count': reviews_count
            })
        except Product.DoesNotExist:
            return Response({'error': 'Товар не найден'}, status=404)

    @action(detail=False, methods=['post'], url_path='product/(?P<product_id>[^/.]+)/create')
    def create_product_review(self, request, product_id=None):
        """Создание отзыва для товара"""
        try:
            product = Product.objects.get(id=product_id)

            # Проверка: оставлял ли пользователь уже отзыв
            if Review.objects.filter(product=product, user=request.user).exists():
                return Response({'error': 'Вы уже оставляли отзыв на этот товар'},
                                status=400)

            serializer = self.get_serializer(data=request.data)
            if serializer.is_valid():
                serializer.save(product=product, user=request.user)
                return Response(serializer.data, status=201)
            return Response(serializer.errors, status=400)

        except Product.DoesNotExist:
            return Response({'error': 'Товар не найден'}, status=404)