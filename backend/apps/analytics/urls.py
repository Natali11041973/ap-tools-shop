from django.urls import path
from .views import SalesStatsView
from .views import SalesChartView, chart_view


urlpatterns = [
    path('sales/', SalesStatsView.as_view(), name='sales-stats'),
    path('sales-chart/', SalesChartView.as_view(), name='sales-chart'),
    path('chart/', chart_view, name='chart'),
]