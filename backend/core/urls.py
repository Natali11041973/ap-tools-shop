from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.routers import DefaultRouter
from apps.orders.views import OrderViewSet
from apps.orders.views import create_order, get_my_orders, get_all_orders
from apps.reviews.views import ReviewViewSet
from apps.wishlist.views import WishlistViewSet
from apps.shop.views import ProductViewSet, CategoryViewSet
from apps.seller_dashboard.views import SellerProductViewSet
from django.views.generic import TemplateView
from django.contrib.auth.views import LogoutView
from apps.accounts.views import custom_logout
from apps.orders.views import create_order_simple



router = DefaultRouter()
router.register(r'orders', OrderViewSet, basename='order')
router.register(r'reviews', ReviewViewSet, basename='review')
router.register(r'wishlist', WishlistViewSet, basename='wishlist')
router.register(r'products', ProductViewSet, basename='product')
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'seller/products', SellerProductViewSet, basename='seller-products')


urlpatterns = [
    path('simple-order/', create_order_simple, name='simple_order'),
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.accounts.urls')),
    path('api/cart/', include('apps.cart.urls')),
    path('api/', include(router.urls)),
    path('api/coupons/', include('apps.coupons.urls')),
    path('api/analytics/', include('apps.analytics.urls')),
    path('', TemplateView.as_view(template_name='home.html'), name='home'),
    path('catalog/', TemplateView.as_view(template_name='catalog.html'), name='catalog'),
    path('cart/', TemplateView.as_view(template_name='cart.html'), name='cart'),
    path('checkout/', TemplateView.as_view(template_name='checkout.html'), name='checkout'),
    path('register/', TemplateView.as_view(template_name='register.html'), name='register'),
    path('login/', TemplateView.as_view(template_name='login.html'), name='login'),
    path('profile/', TemplateView.as_view(template_name='profile.html'), name='profile'),
    path('logout/', LogoutView.as_view(next_page='/'), name='logout'),
    path('logout/', custom_logout, name='logout'),
    path('wishlist/', TemplateView.as_view(template_name='wishlist.html'), name='wishlist'),
    path('api/faq/', include('apps.faq.urls')),
    path('api/', include('apps.reviews.urls')),
]

# Для отображения загруженных изображений
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)