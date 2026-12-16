from django.urls import path
from django.views.decorators.csrf import csrf_protect
from .views import CSRFCookieView, GoogleLoginView, LogoutView, MeView, RefreshView, TokenVerifyView

urlpatterns = [
    path("google/", GoogleLoginView.as_view(), name="google-login"),
    path("csrf/", CSRFCookieView.as_view(), name="csrf-token"),
    path("token/refresh/", csrf_protect(RefreshView.as_view()), name="token-refresh"),
    path("token/verify/", TokenVerifyView.as_view(), name="token-verify"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("me/", MeView.as_view(), name="me"),
]
