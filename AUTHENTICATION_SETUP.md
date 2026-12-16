# Google authentication setup

For the full beginner walkthrough covering credential creation, Cloud Console setup, local and production URLs, and troubleshooting, see [AUTH.md](AUTH.md).

## Google Cloud

1. Create or select a Google Cloud project and configure the OAuth consent screen for the app's intended audience.
2. Create an OAuth client ID of type **Web application**.
3. Add local frontend origin `http://localhost:5173` to **Authorized JavaScript origins**. For production, add the exact HTTPS frontend origin.
4. Google Identity Services credential mode used here does not require an application redirect URI or a client secret. The client ID is public configuration; never put a client secret in Vite variables.
5. Put the same web client ID in root `.env` as `GOOGLE_CLIENT_ID` and in `frontend/.env` as `VITE_GOOGLE_CLIENT_ID`.

The frontend sends Google's credential to `POST /api/auth/google/`. Django verifies its signature, issuer, audience and expiry using `google-auth`, then requires Google's verified email claim. Existing email-only accounts are not auto-linked. New Google accounts receive an app account with a stable unique Google subject.

## Local development

Copy `.env.example` to `.env` (the workspace currently has a placeholder `.env`) and set a real random `DJANGO_SECRET_KEY`, MySQL values, and `GOOGLE_CLIENT_ID`. Set `DJANGO_DEBUG=True` and `REFRESH_COOKIE_SECURE=False` only on localhost. In `frontend/.env`, set the corresponding public `VITE_GOOGLE_CLIENT_ID`, `VITE_API_BASE_URL=http://localhost:8000/api`, and `VITE_ENABLE_SEED_DATA=false`.

Install backend packages from `backend/requirements.txt`, configure the database, then run migrations and `python backend/manage.py runserver`. Start the frontend with `npm run dev` from `frontend`.

## Production

Use HTTPS, `DJANGO_DEBUG=False`, a generated secret, a narrowly scoped `DJANGO_ALLOWED_HOSTS`, exact HTTPS CORS origins, `REFRESH_COOKIE_SECURE=True`, and a same-site deployment layout where possible. Keep credentials in the hosting platform's secret store. Configure the production Google authorized origin to the deployed frontend domain. Cross-site frontend/API deployments may require `SameSite=None; Secure` and careful CSRF/origin protection; validate that deployment topology before changing the cookie policy.

The access token is held in frontend memory. The rotated refresh token is sent only in an HttpOnly cookie; the API client refreshes it after a 401. Logout blacklists the refresh token and clears the cookie. The app does not persist raw Google credentials.

## Current limitations

Google credentials have not been supplied, so end-to-end sign-in cannot be confirmed. No authoritative academic SQL schema or pre-existing backend was present. This implementation defines a new Django authentication user table and does not map the 14 provisional academic UI entities; reconcile the actual DDL and staff/role model before exposing academic data APIs.
