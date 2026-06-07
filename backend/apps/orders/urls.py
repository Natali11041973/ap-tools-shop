from django.urls import path
from . import views
from apps.orders.views import create_order_simple

urlpatterns = [
    path('simple-order/', create_order_simple, name='simple_order'),
    path('create/', views.create_order, name='create_order'),
    path('my/', views.get_my_orders, name='my_orders'),
    path('all/', views.get_all_orders, name='all_orders'),
    path('', views.OrderViewSet.as_view({'get': 'list', 'post': 'create'}), name='order-list'),
    path('simple/', views.create_order_simple, name='create_order_simple'),
]