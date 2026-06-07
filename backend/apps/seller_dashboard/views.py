from rest_framework import viewsets, permissions
from apps.shop.models import Product
from apps.shop.serializers import ProductSerializer
from .permissions import IsSeller, IsSellerOrReadOnly


class SellerProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [permissions.IsAuthenticated, IsSellerOrReadOnly]

    def get_queryset(self):
        if self.request.user.is_seller:
            return Product.objects.filter(seller=self.request.user)
        return Product.objects.none()