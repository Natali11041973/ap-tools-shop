from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser
from django.db.models import Sum, Count, Avg, Q
from django.utils import timezone
from datetime import timedelta
from apps.orders.models import Order, OrderItem
from apps.shop.models import Product
from apps.accounts.models import User
from django.shortcuts import render


class SalesStatsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        today = timezone.now().date()
        start_of_day = timezone.make_aware(timezone.datetime.combine(today, timezone.datetime.min.time()))
        start_of_week = start_of_day - timedelta(days=start_of_day.weekday())
        start_of_month = start_of_day.replace(day=1)

        # Статистика за сегодня
        orders_today = Order.objects.filter(created_at__gte=start_of_day)
        total_today = orders_today.aggregate(sum=Sum('total_price'))['sum'] or 0
        count_today = orders_today.count()

        # Статистика за неделю
        orders_week = Order.objects.filter(created_at__gte=start_of_week)
        total_week = orders_week.aggregate(sum=Sum('total_price'))['sum'] or 0
        avg_check_week = total_week / orders_week.count() if orders_week.count() > 0 else 0

        # Статистика за месяц
        orders_month = Order.objects.filter(created_at__gte=start_of_month)
        total_month = orders_month.aggregate(sum=Sum('total_price'))['sum'] or 0

        # Бестселлеры
        bestsellers = OrderItem.objects.values('product__name').annotate(
            total=Sum('quantity')
        ).order_by('-total')[:5]

        # Товары с низким остатком
        low_stock = Product.objects.filter(stock__lt=5, available=True).values('name', 'stock')

        # Пользователи
        total_users = User.objects.count()

        return Response({
            'today': {
                'total': total_today,
                'orders_count': count_today,
            },
            'week': {
                'total': total_week,
                'avg_check': avg_check_week,
            },
            'month': {
                'total': total_month,
            },
            'bestsellers': list(bestsellers),
            'low_stock': list(low_stock),
            'total_users': total_users,
        })


class SalesChartView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        # Если пользователь не админ — вернём 403
        if not request.user.is_staff:
            return Response({'detail': 'Доступ только для администратора'}, status=403)

        days = int(request.GET.get('days', 30))
        start_date = timezone.now().date() - timedelta(days=days)

        orders = Order.objects.filter(created_at__date__gte=start_date)

        sales_by_day = (
            orders.values('created_at__date')
            .annotate(total=Sum('total_price'), count=Count('id'))
            .order_by('created_at__date')
        )

        return Response({
            'labels': [item['created_at__date'] for item in sales_by_day],
            'total_sales': [float(item['total']) for item in sales_by_day],
            'orders_count': [item['count'] for item in sales_by_day],
        })


def chart_view(request):
    return render(request, 'sales_chart.html')