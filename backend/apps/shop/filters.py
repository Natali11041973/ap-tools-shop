from django_filters import rest_framework as filters
from .models import Product


class ProductFilter(filters.FilterSet):
    min_price = filters.NumberFilter(field_name="price", lookup_expr='gte')
    max_price = filters.NumberFilter(field_name="price", lookup_expr='lte')
    category = filters.NumberFilter(field_name="category__id")
    available = filters.BooleanFilter(field_name="available")
    has_discount = filters.BooleanFilter(method='filter_has_discount')

    def filter_has_discount(self, queryset, name, value):
        if value:
            return queryset.filter(discount_price__isnull=False)
        return queryset

    class Meta:
        model = Product
        fields = ['category', 'available', 'min_price', 'max_price', 'has_discount']