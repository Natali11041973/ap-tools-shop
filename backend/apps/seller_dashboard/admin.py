from django.contrib import admin
from apps.shop.models import Product

class SellerProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'seller', 'price', 'stock']
    list_filter = ['seller', 'available']

    def get_queryset(self, request):
        if request.user.is_superuser:
            return Product.objects.all()
        elif request.user.is_seller:
            return Product.objects.filter(seller=request.user)
        return Product.objects.none()