from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate
from .validators import normalize_phone_belarus
from .serializers import UserCreateSerializer
from django.contrib.auth import logout
from django.shortcuts import redirect

@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    serializer = UserCreateSerializer(data=request.data, context={'request': request})
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    user = serializer.save()
    return Response({
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'phone': user.phone or '',
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')

    if not username or not password:
        return Response({'error': 'Необходимо указать имя пользователя и пароль'}, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(username=username, password=password)

    if user:
        token, _ = Token.objects.get_or_create(user=user)
        return Response({
            'auth_token': token.key,
            'user_id': user.id,
            'username': user.username,
            'email': user.email,
            'phone': user.phone,
            'is_admin': user.is_admin
        })
    return Response({'error': 'Неверное имя пользователя или пароль'}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    request.user.auth_token.delete()
    return Response({'message': 'Вы успешно вышли из системы'}, status=status.HTTP_200_OK)


@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def user_profile(request):
    user = request.user
    if request.method == 'GET':
        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'phone': user.phone or '',
            'is_admin': user.is_admin,
            'created_at': user.created_at,
        })

    phone = request.data.get('phone')
    if phone is not None:
        phone_str = phone.strip() if isinstance(phone, str) else ''
        if phone_str:
            formatted, err = normalize_phone_belarus(phone_str)
            if err:
                return Response({'phone': [err]}, status=status.HTTP_400_BAD_REQUEST)
            user.phone = formatted
        else:
            user.phone = None
        user.save(update_fields=['phone'])
    return Response({
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'phone': user.phone or '',
        'is_admin': user.is_admin,
        'created_at': user.created_at,
    })

def custom_logout(request):
    if request.method == 'GET' or request.method == 'POST':
        logout(request)
    return redirect('/')
