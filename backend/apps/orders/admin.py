from django.contrib import admin
from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('product', 'price', 'quantity')
    can_delete = False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = [
        'id', 'user', 'first_name', 'last_name',
        'status', 'paid', 'total_price', 'discount',
        'coupon', 'created_at'
    ]
    list_filter = ['status', 'paid', 'created_at']
    search_fields = ['first_name', 'last_name', 'email', 'phone']
    readonly_fields = ['total_price', 'discount', 'coupon']
    inlines = [OrderItemInline]

    fieldsets = (
        ('Покупатель', {
            'fields': ('user', 'first_name', 'last_name', 'email', 'phone')
        }),
        ('Адрес доставки', {
            'fields': ('address', 'city', 'postal_code')
        }),
        ('Финансовая информация', {
            'fields': ('total_price', 'discount', 'coupon', 'paid')
        }),
        ('Статус', {
            'fields': ('status',)
        }),
    )