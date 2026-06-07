from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Wishlist
from .serializers import WishlistSerializer
from apps.shop.models import Product


class WishlistViewSet(viewsets.ModelViewSet):
    serializer_class = WishlistSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user)

    def create(self, request, *args, **kwargs):
        product_id = request.data.get('product')
        if not product_id:
            return Response({'error': 'Не указан товар'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            return Response({'error': 'Товар не найден'}, status=status.HTTP_404_NOT_FOUND)

        wishlist_item, created = Wishlist.objects.get_or_create(
            user=request.user,
            product=product
        )

        if created:
            return Response({'message': f'Товар "{product.name}" добавлен в избранное'}, status=status.HTTP_201_CREATED)
        else:
            return Response({'message': 'Товар уже в избранном'}, status=status.HTTP_200_OK)

    def destroy(self, request, *args, **kwargs):
        try:
            item = self.get_queryset().get(id=kwargs['pk'])
            item.delete()
            return Response({'message': 'Товар удалён из избранного'}, status=status.HTTP_200_OK)
        except Wishlist.DoesNotExist:
            return Response({'error': 'Товар не найден в избранном'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['delete'], url_path='remove-by-product/(?P<product_id>[^/.]+)')
    def remove_by_product(self, request, product_id=None):
        try:
            item = self.get_queryset().get(product_id=product_id)
            item.delete()
            return Response({'message': 'Товар удалён из избранного'}, status=status.HTTP_200_OK)
        except Wishlist.DoesNotExist:
            return Response({'error': 'Товар не найден в избранном'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['delete'], url_path='clear')
    def clear(self, request):
        self.get_queryset().delete()
        return Response({'message': 'Избранное очищено'}, status=status.HTTP_200_OK)