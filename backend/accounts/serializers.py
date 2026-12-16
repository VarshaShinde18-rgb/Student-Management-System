from rest_framework import serializers
from .models import User

class GoogleCredentialSerializer(serializers.Serializer):
    credential = serializers.CharField(trim_whitespace=True, max_length=10000)

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "email", "first_name", "last_name", "given_name", "family_name", "picture_url", "locale")
        read_only_fields = fields

class RefreshSerializer(serializers.Serializer):
    refresh = serializers.CharField(required=False, allow_blank=False)
