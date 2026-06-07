from django.contrib import admin
from .models import Category, Product, ProductImage

class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'parent', 'created_at']
    prepopulated_fields = {'slug': ('name',)}
    list_filter = ['parent']

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = [
        'name', 'category', 'price', 'discount_price', 'stock',
        'available', 'is_new', 'is_bestseller', 'created_at'
    ]
    list_filter = ['available', 'category', 'created_at', 'is_new', 'is_bestseller']
    list_editable = ['price', 'discount_price', 'stock', 'available', 'is_new', 'is_bestseller']
    prepopulated_fields = {'slug': ('name',)}
    inlines = [ProductImageInline]