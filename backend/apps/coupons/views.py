from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Coupon

class CheckCouponView(APIView):
    def post(self, request):
        code = request.data.get('code')
        try:
            coupon = Coupon.objects.get(code=code, active=True)
            if not coupon.is_valid():
                return Response({'error': 'Купон просрочен'}, status=400)
            return Response({
                'code': coupon.code,
                'discount_percent': coupon.discount_percent,
                'valid': True
            })
        except Coupon.DoesNotExist:
            return Response({'error': 'Купон не найден'}, status=404)