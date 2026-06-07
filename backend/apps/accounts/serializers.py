from rest_framework import serializers
from djoser.serializers import UserCreateSerializer as DjoserUserCreateSerializer
from djoser.serializers import UserSerializer as DjoserUserSerializer
from .models import User
from .validators import normalize_phone_belarus


class UserCreateSerializer(DjoserUserCreateSerializer):
    re_password = serializers.CharField(write_only=True, required=True)
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True, write_only=True)

    class Meta(DjoserUserCreateSerializer.Meta):
        model = User
        fields = ['id', 'username', 'email', 'password', 're_password', 'phone']

    def validate(self, attrs):
        if attrs.get('password') != attrs.get('re_password'):
            raise serializers.ValidationError({'re_password': 'Пароли не совпадают.'})
        attrs.pop('re_password', None)
        return super().validate(attrs)

    def create(self, validated_data):
        phone = validated_data.pop('phone', None) or ''
        if not phone and self.context.get('request'):
            raw = self.context['request'].data.get('phone')
            if raw and isinstance(raw, str) and raw.strip():
                formatted, _ = normalize_phone_belarus(raw.strip())
                if formatted:
                    phone = formatted
        user = super().create(validated_data)
        user.phone = phone or None
        user.save(update_fields=['phone'])
        return user


class UserSerializer(DjoserUserSerializer):
    class Meta(DjoserUserSerializer.Meta):
        model = User
        fields = ['id', 'username', 'email', 'is_admin', 'phone', 'created_at']
        read_only_fields = ['id', 'created_at']