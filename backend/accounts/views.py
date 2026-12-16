import logging
from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import DatabaseError, IntegrityError, connection, transaction
from django.middleware.csrf import get_token
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from rest_framework import permissions, status, throttling
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.tokens import RefreshToken, TokenError
from .serializers import GoogleCredentialSerializer, RefreshSerializer, UserSerializer

logger = logging.getLogger(__name__)
User = get_user_model()

def set_refresh_cookie(response, token):
    response.set_cookie(settings.REFRESH_COOKIE_NAME, token, httponly=True,
                        secure=settings.REFRESH_COOKIE_SECURE,
                        samesite=settings.REFRESH_COOKIE_SAMESITE,
                        path="/api/auth/", max_age=int(settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"].total_seconds()))

def clear_refresh_cookie(response):
    response.delete_cookie(settings.REFRESH_COOKIE_NAME, path="/api/auth/",
                           samesite=settings.REFRESH_COOKIE_SAMESITE)

class GoogleLoginThrottle(throttling.AnonRateThrottle):
    scope = "google_login"

class GoogleLoginView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [GoogleLoginThrottle]

    def post(self, request):
        serializer = GoogleCredentialSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if not settings.GOOGLE_CLIENT_ID:
            return Response({"detail": "Google sign-in is not configured."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        try:
            claims = id_token.verify_oauth2_token(
                serializer.validated_data["credential"], google_requests.Request(), settings.GOOGLE_CLIENT_ID)
            if claims.get("iss") not in ("accounts.google.com", "https://accounts.google.com"):
                raise ValueError("Invalid issuer")
            if claims.get("aud") != settings.GOOGLE_CLIENT_ID or not claims.get("sub"):
                raise ValueError("Invalid audience or subject")
            if claims.get("email_verified") is not True or not claims.get("email"):
                return Response({"detail": "Google must verify the account email."}, status=status.HTTP_401_UNAUTHORIZED)
        except (ValueError, TypeError, KeyError):
            return Response({"detail": "Google credential is invalid or expired."}, status=status.HTTP_401_UNAUTHORIZED)
        except Exception:
            logger.warning("Google credential verification service failed")
            return Response({"detail": "Google verification is temporarily unavailable."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        email = claims["email"].strip().lower()
        try:
            with transaction.atomic():
                user = User.objects.select_for_update().filter(google_sub=claims["sub"]).first()
                if user is None:
                    existing = User.objects.filter(email__iexact=email).first()
                    if existing:
                        return Response({"detail": "An account with this email already exists. Contact an administrator to link it."}, status=status.HTTP_409_CONFLICT)
                    user = User.objects.create_user(
                        email=email, google_sub=claims["sub"],
                        first_name=claims.get("given_name", "")[:150],
                        last_name=claims.get("family_name", "")[:150],
                        given_name=claims.get("given_name", "")[:150],
                        family_name=claims.get("family_name", "")[:150],
                        picture_url=claims.get("picture", "")[:2048], locale=claims.get("locale", "")[:35],
                        is_active=True)
                elif user.email.lower() != email:
                    return Response({"detail": "Google account email changed. Contact an administrator."}, status=status.HTTP_409_CONFLICT)
        except IntegrityError:
            user = User.objects.filter(google_sub=claims["sub"]).first()
            if user is None:
                return Response({"detail": "An account with this email already exists. Contact an administrator to link it."}, status=status.HTTP_409_CONFLICT)
        if not user.is_active:
            return Response({"detail": "This account is disabled. Contact an administrator."}, status=status.HTTP_403_FORBIDDEN)
        refresh = RefreshToken.for_user(user)
        response = Response({"access": str(refresh.access_token), "user": UserSerializer(user).data}, status=status.HTTP_200_OK)
        set_refresh_cookie(response, str(refresh))
        return response

class RefreshView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [GoogleLoginThrottle]
    def post(self, request):
        serializer = RefreshSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        raw = request.COOKIES.get(settings.REFRESH_COOKIE_NAME) or serializer.validated_data.get("refresh")
        if not raw:
            return Response({"detail": "Refresh token is required."}, status=status.HTTP_401_UNAUTHORIZED)
        serializer = TokenRefreshSerializer(data={"refresh": raw})
        try:
            valid = serializer.is_valid()
        except TokenError:
            valid = False
        if not valid:
            response = Response({"detail": "Refresh token is invalid or expired."}, status=status.HTTP_401_UNAUTHORIZED)
            clear_refresh_cookie(response)
            return response
        data = serializer.validated_data
        response = Response({"access": data["access"]})
        set_refresh_cookie(response, data.get("refresh", raw))
        return response

class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def post(self, request):
        raw = request.COOKIES.get(settings.REFRESH_COOKIE_NAME) or request.data.get("refresh")
        response = Response(status=status.HTTP_204_NO_CONTENT)
        if raw:
            try:
                RefreshToken(raw).blacklist()
            except TokenError:
                pass
        clear_refresh_cookie(response)
        return response

class MeView(APIView):
    def get(self, request):
        return Response(UserSerializer(request.user).data)

class TokenVerifyView(APIView):
    def post(self, request):
        from rest_framework_simplejwt.tokens import UntypedToken
        token = request.data.get("token")
        if not isinstance(token, str):
            return Response({"detail": "token is required."}, status=status.HTTP_400_BAD_REQUEST)
        try:
            UntypedToken(token)
        except TokenError:
            return Response({"detail": "Token is invalid or expired."}, status=status.HTTP_401_UNAUTHORIZED)
        return Response({"valid": True})

class HealthView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    def get(self, request):
        return Response({"status": "ok"})

class CSRFCookieView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    def get(self, request):
        return Response({"csrfToken": get_token(request)})

class DatabaseHealthView(APIView):
    permission_classes = [permissions.IsAdminUser]
    def get(self, request):
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()
            return Response({"status": "ok", "database": "available"})
        except DatabaseError:
            logger.warning("Database health check failed")
            return Response({"status": "degraded", "database": "unavailable"}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
