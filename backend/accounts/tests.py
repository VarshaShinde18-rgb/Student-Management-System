from unittest.mock import patch
from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

User = get_user_model()

@override_settings(GOOGLE_CLIENT_ID="test-google-client", REST_FRAMEWORK={
    "DEFAULT_AUTHENTICATION_CLASSES": ["rest_framework_simplejwt.authentication.JWTAuthentication"],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    "DEFAULT_THROTTLE_CLASSES": [],
})
class AuthenticationAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.claims = {"iss": "https://accounts.google.com", "aud": "test-google-client",
                       "sub": "google-sub-001", "email": "student@example.edu",
                       "email_verified": True, "given_name": "Asha", "family_name": "Rao"}

    @patch("accounts.views.id_token.verify_oauth2_token")
    def test_valid_google_token_creates_user_and_returns_access_cookie(self, verify):
        verify.return_value = self.claims
        response = self.client.post("/api/auth/google/", {"credential": "signed-google-credential"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)
        self.assertNotIn("refresh", response.data)
        self.assertTrue(response.cookies["sms_refresh"]["httponly"])
        self.assertEqual(User.objects.get().google_sub, "google-sub-001")

    @patch("accounts.views.id_token.verify_oauth2_token")
    def test_invalid_google_token_is_rejected(self, verify):
        verify.side_effect = ValueError("invalid token")
        response = self.client.post("/api/auth/google/", {"credential": "bad"}, format="json")
        self.assertEqual(response.status_code, 401)
        self.assertEqual(User.objects.count(), 0)

    @patch("accounts.views.id_token.verify_oauth2_token")
    def test_expired_google_token_is_rejected(self, verify):
        verify.side_effect = ValueError("expired token")
        response = self.client.post("/api/auth/google/", {"credential": "expired"}, format="json")
        self.assertEqual(response.status_code, 401)
        self.assertEqual(User.objects.count(), 0)

    @patch("accounts.views.id_token.verify_oauth2_token")
    def test_unverified_email_is_rejected(self, verify):
        verify.return_value = {**self.claims, "email_verified": False}
        response = self.client.post("/api/auth/google/", {"credential": "valid-signature"}, format="json")
        self.assertEqual(response.status_code, 401)
        self.assertEqual(User.objects.count(), 0)

    @patch("accounts.views.id_token.verify_oauth2_token")
    def test_wrong_audience_is_rejected(self, verify):
        verify.return_value = {**self.claims, "aud": "another-client"}
        response = self.client.post("/api/auth/google/", {"credential": "wrong-audience"}, format="json")
        self.assertEqual(response.status_code, 401)
        self.assertEqual(User.objects.count(), 0)

    @patch("accounts.views.id_token.verify_oauth2_token")
    def test_existing_email_is_never_silently_linked(self, verify):
        User.objects.create_user(email="student@example.edu")
        verify.return_value = self.claims
        response = self.client.post("/api/auth/google/", {"credential": "signed-google-credential"}, format="json")
        self.assertEqual(response.status_code, 409)
        self.assertEqual(User.objects.count(), 1)

    @patch("accounts.views.id_token.verify_oauth2_token")
    def test_existing_google_subject_logs_in_same_user(self, verify):
        user = User.objects.create_user(email="student@example.edu", google_sub="google-sub-001")
        verify.return_value = self.claims
        response = self.client.post("/api/auth/google/", {"credential": "signed-google-credential"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(User.objects.count(), 1)
        self.assertEqual(response.data["user"]["id"], user.id)

    @patch("accounts.views.id_token.verify_oauth2_token")
    def test_refresh_rotates_and_logout_blacklists_refresh(self, verify):
        verify.return_value = self.claims
        login = self.client.post("/api/auth/google/", {"credential": "signed-google-credential"}, format="json")
        old_refresh = login.cookies["sms_refresh"].value
        refreshed = self.client.post("/api/auth/token/refresh/", {}, format="json")
        self.assertEqual(refreshed.status_code, 200)
        self.assertNotEqual(refreshed.cookies["sms_refresh"].value, old_refresh)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {refreshed.data['access']}")
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 200)
        logout = self.client.post("/api/auth/logout/", {}, format="json")
        self.assertEqual(logout.status_code, 204)
        rejected = self.client.post("/api/auth/token/refresh/", {"refresh": old_refresh}, format="json")
        self.assertEqual(rejected.status_code, 401)

    def test_private_profile_rejects_anonymous_request(self):
        response = self.client.get("/api/auth/me/")
        self.assertEqual(response.status_code, 401)

    def test_invalid_refresh_token_is_rejected(self):
        response = self.client.post("/api/auth/token/refresh/", {"refresh": "not-a-token"}, format="json")
        self.assertEqual(response.status_code, 401)

    def test_database_health_requires_staff_and_reports_status_only(self):
        self.assertEqual(self.client.get("/api/health/database/").status_code, 401)
        admin = User.objects.create_superuser(email="admin@example.edu", password="test-password")
        self.client.force_authenticate(admin)
        response = self.client.get("/api/health/database/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data, {"status": "ok", "database": "available"})
