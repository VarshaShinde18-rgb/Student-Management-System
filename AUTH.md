# Google Login and Credentials Setup

This guide configures Google Login for this project. The frontend uses Google's official **Google Identity Services (GIS)** JavaScript button. When a user signs in, GIS gives the browser a short-lived Google ID token. The browser posts that token to Django at `POST /api/auth/google/`. Django verifies it with Google's `google-auth` library and the configured client ID, then issues this application's JWT access token and an HttpOnly refresh cookie.

This is an **ID token callback flow**. It does not use a Google authorization-code exchange, Google API access token, or backend OAuth callback URL. Do not add a redirect URI for this implementation. The Google client secret is not used.

Official references: [Google Identity Services setup](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid), [Google Auth Platform overview](https://support.google.com/cloud/answer/15544987?hl=en), and [Google's backend ID-token verification guidance](https://developers.google.com/identity/sign-in/web/backend-auth).

## A. Set up Google Cloud Console

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Sign in with the Google account that will own or manage the app's Cloud project. This can be a personal Google account or an organization account allowed to create projects.
3. Use the project selector near the top of the page. Choose an existing project, or select **New Project**, enter a recognizable project name, and create it. Select that project before continuing.
4. Open **Google Auth Platform** from the navigation menu. If the console offers **Get started**, select it. The navigation labels can change; Google's current setup groups the app's branding, audience, data access, and OAuth clients under Google Auth Platform.
5. Open **Branding** and fill in the app name (for example, Student Management System), user support email, and developer contact email. Add the homepage and privacy-policy links if the app has public pages for them. Save the page. Add an authorized domain only when Google asks for one and you control that domain.
6. Open **Audience** and choose the audience that matches who will sign in:
   - **Internal** is for users in the supported Google Workspace organization and is unavailable for some account types/projects.
   - **External** is for other Google accounts. While the app is in **Testing**, add each person who needs to test under **Test users** and save. Only listed testers can sign in in testing mode.
   - Before a public production launch, review the publishing status and any verification requirements shown by Google. This app requests basic sign-in identity only (`openid`, email, and profile); it does not request access to a user's Gmail, Drive, or other Google APIs.
7. Open **Data Access** if shown. Keep the basic identity scopes only. The app needs the user's verified email and profile claims; do not add unrelated or sensitive scopes.
8. Open **Clients** in Google Auth Platform.
9. Select **Create client** (or **Create OAuth client**), then choose **Web application** as the application type.
10. Under **Authorized JavaScript origins**, add the exact browser origin(s) from which the sign-in page will run. For local development, add both `http://localhost` and `http://localhost:5173`. An origin has a scheme, hostname, and optional port; it has no path or trailing slash. Add the actual Vite port if it differs from 5173. Add `http://127.0.0.1:5173` separately only if you actually open the site using that host; `localhost` and `127.0.0.1` are different origins.
11. Leave **Authorized redirect URIs** empty for this project. The GIS button uses a JavaScript callback on the page, and the callback posts the ID token to Django. There is no Google redirect callback route in this code. Only add a redirect URI if the application is later changed to a redirect or authorization-code flow.
12. Create/save the client. Copy the **Client ID** (it typically ends in `.apps.googleusercontent.com`) into both backend and frontend configuration as described below. Keep the two values identical. If Google displays a client secret, it is not needed by this flow; do not put it in the frontend or share it.

For details on Google's terminology and current console steps, see [Get your Google API client ID](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid) and [Get started with Google Auth Platform](https://support.google.com/cloud/answer/15544987?hl=en).

## B. Credentials and configuration values

The following values are needed for the complete local app (Google sign-in plus the Django/MySQL backend). Values shown in examples are placeholders, not working credentials.

| Variable | Required? | Purpose | Where it comes from |
|---|---|---|---|
| `GOOGLE_CLIENT_ID` | Yes | Backend checks that Google's ID token was issued for this app. | Google Cloud Console → Google Auth Platform → Clients → your Web application client. |
| `VITE_GOOGLE_CLIENT_ID` | Yes for frontend sign-in | Gives the GIS button the same public client ID. This is public configuration, not a secret. | Copy the same Web application Client ID into `frontend/.env`. |
| `GOOGLE_CLIENT_SECRET` | **No; unused** | A secret is used by some server-side authorization-code flows. This project does not exchange an authorization code, so Django does not read this variable. | Do not create or configure it for this implementation. Never put a client secret in a `VITE_` variable. |
| `DJANGO_SECRET_KEY` | Yes | Signs Django security data and application JWTs. Use a different unpredictable value in each environment. | Generate it yourself as explained below; do not obtain it from Google. |
| `DB_NAME` | Yes | MySQL database/schema name. | Your MySQL hosting provider or database administrator. |
| `DB_USER` | Yes | MySQL account Django uses to connect. | Create/request a least-privilege application account with your database provider/admin. |
| `DB_PASSWORD` | Yes | Password for `DB_USER`. | Set it when creating the database account or retrieve it from your secret manager. |
| `DB_HOST` | Yes | MySQL server hostname or address. | Database provider; local MySQL commonly uses `localhost`. |
| `DB_PORT` | Yes | MySQL TCP port. | Database provider; standard MySQL installations commonly use `3306`. |
| `DB_ENGINE` | Yes in the supplied example | Tells Django to use its MySQL backend. | Keep `django.db.backends.mysql` for this project. |
| `VITE_API_BASE_URL` | Yes for API mode | Browser-facing Django API base URL. | Your deployment URL; local example is `http://localhost:8000/api`. |

`JWT_ACCESS_TOKEN_LIFETIME_MINUTES`, `JWT_REFRESH_TOKEN_LIFETIME_DAYS`, `DB_CONN_MAX_AGE`, `DJANGO_DEBUG`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `REFRESH_COOKIE_SECURE`, and `REFRESH_COOKIE_SAMESITE` are configuration settings rather than Google credentials. Defaults and example values are in `.env.example`. Keep production refresh cookies secure and production Django debug mode off.

Generate a Django key locally after installing backend requirements. From the `backend` directory, run:

```powershell
.venv\Scripts\python.exe -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Copy the output directly into your private `.env` as `DJANGO_SECRET_KEY`. Do not commit or send that output. Generate separate keys for development and production.

## C. Origins, redirects, and domains

An **authorized JavaScript origin** is the site origin allowed to load and use this Google client ID. It is the frontend page's scheme, hostname, and port. It must match the browser address exactly. Do not include a path such as `/login` or a trailing slash in Google's origin list.

An **authorized redirect URI** is a full URL including a path where Google sends a browser after a redirect-based OAuth flow. This app does not use one: it renders GIS's button, receives a credential in a JavaScript callback, and sends the token to its own Django API. The backend API URL is not a Google redirect URI.

The **frontend origin** and **backend URL** serve different purposes. Google authorizes the frontend origin. Django's `CORS_ALLOWED_ORIGINS` also needs the frontend origin because the browser calls the API across ports/domains. `VITE_API_BASE_URL` points to the backend API.

Examples only; substitute your real URLs:

| Environment | Frontend origin (Google authorized JavaScript origin and Django CORS origin) | Backend API base URL |
|---|---|---|
| Development frontend | `http://localhost:5173` | — |
| Development backend | — | `http://localhost:8000/api` |
| Production frontend | `https://your-domain.com` | — |
| Production backend | — | `https://api.your-domain.com/api` |

For local development, add `http://localhost` and `http://localhost:5173` in the Google client. Set the frontend's API URL to `http://localhost:8000/api`, and set Django's CORS list to `http://localhost:5173`. The Django allowed-hosts list must include `localhost` for requests to that backend host. Use the same spelling consistently; switching between `localhost` and `127.0.0.1` changes the browser origin and cookie host.

For production, use HTTPS for both sites, add the exact frontend origin (for example `https://your-domain.com`) to the production Google client and Django CORS allowlist, and set `VITE_API_BASE_URL` to the backend URL (for example `https://api.your-domain.com/api`). Add the API hostname to `DJANGO_ALLOWED_HOSTS`. The production refresh cookie must have `REFRESH_COOKIE_SECURE=True`. Since these example hosts are subdomains of the same site, `SameSite=Lax` is often appropriate; if your real frontend and API are cross-site, review cookie and CSRF settings for that topology before changing them.

The examples are not preconfigured application URLs. They must match the actual address used by your local server or deployed app.

### Common Google URL errors

- **`origin_mismatch`**: Check the address bar on the login page. Add that exact scheme, host, and port under Authorized JavaScript origins. Remove any path/trailing slash from the Google entry. Check whether you opened `localhost` versus `127.0.0.1`, and make sure the frontend uses the matching Client ID.
- **`redirect_uri_mismatch`**: This project's GIS callback flow has no redirect URI, so an ordinary login should not require one. Confirm you selected the Web application client ID configured by this project, and that the frontend is actually running this version of the app. If another part of your deployment or a later code change starts a redirect/code flow, add that flow's exact callback URL under Authorized redirect URIs; do not enter the Django API root or guess a callback path.

## D. Configure `.env`

The backend reads a file named `.env` in the **project root**, alongside `backend/` and `frontend/`. A root `.env` is private local configuration and is ignored by Git. The committed `.env.example` lists variable names and safe placeholders. The frontend separately reads `frontend/.env`; Vite only exposes variables prefixed with `VITE_` to browser code.

1. In the project root, copy `.env.example` to `.env` if `.env` does not already exist. Keep existing unrelated valid values if editing an existing file.
2. Replace `CHANGE_ME` values with your real values. Remove `CHANGE_ME` from `GOOGLE_CLIENT_ID`, database fields, and the generated Django key before expecting the service to connect.
3. Use plain `NAME=value` lines, one variable per line. Do not put spaces around `=`, and do not add quotes unless a value truly requires them. Avoid trailing spaces. Do not put comments on the same line as a value.
4. In `frontend/.env`, set the matching public values, for example:

   ```dotenv
   VITE_ENABLE_SEED_DATA=false
   VITE_API_BASE_URL=http://localhost:8000/api
   VITE_API_TIMEOUT_MS=10000
   VITE_GOOGLE_CLIENT_ID=PASTE_THE_WEB_CLIENT_ID_HERE
   ```

5. Keep `.env`, `frontend/.env`, passwords, and Django keys out of GitHub. The repository `.gitignore` excludes both `.env` files. Check with `git status --short`; never force-add environment files. Commit only `.env.example` files with placeholders.
6. Use separate Cloud projects/client IDs and separate database accounts/passwords for development and production when practical. Give production secrets to the hosting platform's private environment-variable/secret settings, not to the frontend build beyond the public `VITE_GOOGLE_CLIENT_ID` and API URL.
7. After changing frontend Vite variables, stop and restart the Vite dev server. After changing backend variables, restart Django so it reloads `.env`. In production, update secrets in the host and restart/redeploy the backend; rebuild/redeploy Vite if its public variables changed.

Example root `.env` for local development (all credential values below are placeholders):

```dotenv
DJANGO_SECRET_KEY=PASTE_A_LOCALLY_GENERATED_SECRET_HERE
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
DB_ENGINE=django.db.backends.mysql
DB_NAME=YOUR_LOCAL_DATABASE_NAME
DB_USER=YOUR_LOCAL_DATABASE_USER
DB_PASSWORD=YOUR_LOCAL_DATABASE_PASSWORD
DB_HOST=localhost
DB_PORT=3306
DB_CONN_MAX_AGE=60
GOOGLE_CLIENT_ID=PASTE_THE_WEB_CLIENT_ID_HERE
JWT_ACCESS_TOKEN_LIFETIME_MINUTES=15
JWT_REFRESH_TOKEN_LIFETIME_DAYS=7
CORS_ALLOWED_ORIGINS=http://localhost:5173
REFRESH_COOKIE_SECURE=False
REFRESH_COOKIE_SAMESITE=Lax
```

`REFRESH_COOKIE_SECURE=False` is only for plain-HTTP localhost testing. In production use `DJANGO_DEBUG=False`, a generated secret, real restricted database values, HTTPS, and `REFRESH_COOKIE_SECURE=True`. See `.env.example` for the complete set of backend settings.

After configuring real MySQL values and reviewing the target database schema, install dependencies from `backend/requirements.txt`. Verify connectivity from `backend/` with:

```powershell
.venv\Scripts\python.exe manage.py shell -c "from django.db import connection; connection.ensure_connection(); print('Database connection OK')"
```

This command attempts a real database connection; it does not create or alter tables. Apply migrations only after reviewing them against the existing database. The included accounts migration creates the new Django authentication user table; it is not a mapping to an existing academic schema.

## E. Google Login activation checklist

- [ ] Google Cloud project created or selected.
- [ ] Google Auth Platform configured.
- [ ] OAuth consent branding configured.
- [ ] Audience selected; test users added if the app is in Testing mode.
- [ ] OAuth Client ID generated for a Web application.
- [ ] Authorized JavaScript origins configured for local and/or production frontend URLs.
- [ ] Redirect URIs left empty for this callback flow (configure only if the code is later changed to use redirects).
- [ ] `GOOGLE_CLIENT_ID` added to the root `.env`.
- [ ] `VITE_GOOGLE_CLIENT_ID` set to the same ID in `frontend/.env`.
- [ ] `GOOGLE_CLIENT_SECRET` left unset; this implementation does not use it.
- [ ] MySQL credentials configured in the root `.env`.
- [ ] Django database connectivity verified against the intended MySQL server.
- [ ] Google Login tested on localhost with a configured test user/client.
- [ ] Google Login tested on the production domain after HTTPS and Google origins are configured.
- [ ] Application JWT access, refresh, protected API access, and logout verified.

## F. Troubleshooting

| Error or symptom | What to check |
|---|---|
| **400 `redirect_uri_mismatch`** | No redirect URI is used by this app's current GIS callback flow. Make sure the Web client ID is correct and no other code/config is initiating a redirect flow. If you intentionally add such a flow later, register its exact full callback URL including scheme, host, port if any, and path. |
| **403 `access_denied`** | Check the Audience setting, organization restrictions, and consent screen status. If the audience is External and status is Testing, add the Google account to Test users. A Workspace policy can also block a user's sign-in. |
| **Invalid Google Client ID / `invalid_client`** | Copy the complete Client ID for the **Web application** client. The backend `GOOGLE_CLIENT_ID` and frontend `VITE_GOOGLE_CLIENT_ID` must match. Do not paste the optional secret into either field. Restart Django and Vite after editing their files. |
| **OAuth consent screen not configured** | In the selected Cloud project, complete Google Auth Platform Branding, Audience, and required contact fields; save each page. Confirm the OAuth client belongs to that same project. |
| **App is in Testing mode** | This is expected during setup. Only the accounts listed as test users can sign in. Add the tester under Google Auth Platform → Audience → Test users. For a wider release, review Google's publishing and verification requirements. |
| **User is not a test user** | Add that exact Google account email to Test users, save, wait briefly, then retry with the same account. Check that the selected Cloud project is the one used by the Client ID. |
| **Invalid or expired Google ID token (401)** | Retry sign-in to get a fresh credential. Confirm the backend and frontend use the same client ID, server time is correct, and the browser is using the expected Google client. Django verifies signature, issuer, audience, expiry, and verified email; do not disable these checks. |
| **Google verification temporarily unavailable (503)** | Check backend outbound HTTPS/DNS access to Google's token verification/certificate services, then retry. The backend does not accept an unverified email as a fallback. |
| **CORS error** | Set `CORS_ALLOWED_ORIGINS` to the exact frontend origin, including `http://` or `https://` and port where applicable, with no path. Set `VITE_API_BASE_URL` to the backend API URL. Restart/redeploy both services after changes. Do not use `*` with credentialed cookies. |
| **MySQL access denied / connection refused** | Check DB name, account, password, hostname, port, network/firewall allowlist, and that the MySQL server is running. Confirm the account can connect from the Django host and has required database privileges. Do not paste passwords into logs or support messages. |
| **JWT 401 or session repeatedly expires** | Send the app access token as `Authorization: Bearer <access>`. The Google ID token is only for the initial login. Ensure browser cookies are enabled, refresh cookie Secure/SameSite settings match HTTPS and domain layout, CSRF requests are allowed, and frontend/backend origins are configured correctly. Sign in again if the refresh token expired or was logged out/blacklisted. |
| **Google user signs in but receives 409** | A local account already uses that email without a proven Google link. The app intentionally will not auto-link based only on email. Ask the system administrator to review and link the account safely. |

## G. Credentials I Need to Configure Manually

| Variable | Obtain it from / how to create it | Mandatory? |
|---|---|---|
| `GOOGLE_CLIENT_ID` | Google Cloud Console → Google Auth Platform → Clients → Web application. Use the same client as the frontend. | Yes for Google login. |
| `VITE_GOOGLE_CLIENT_ID` | Copy the same public Web client ID into `frontend/.env`; this is browser-visible by design. | Yes for the existing frontend login button. |
| `GOOGLE_CLIENT_SECRET` | Not required: this implementation uses the GIS ID-token callback, not a code exchange. Leave it unset. | No; unused by code. |
| `DJANGO_SECRET_KEY` | Generate a random Django key locally using the command in section D; keep it private and use a different value in each environment. | Yes, especially required when `DJANGO_DEBUG=False`. |
| `DB_NAME` | MySQL provider or database administrator creates/provides the application database name. | Yes for backend startup and account storage. |
| `DB_USER` | MySQL provider/administrator creates a least-privilege Django application account. | Yes. |
| `DB_PASSWORD` | Set/provided for that MySQL account; store only in private `.env` or the production secret store. | Yes. |
| `DB_HOST` | MySQL provider's server hostname/address; local example is `localhost`. | Yes. |
| `DB_PORT` | MySQL provider's port; local standard example is `3306`. | Yes. |

Also set `DB_ENGINE=django.db.backends.mysql`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, and the frontend's `VITE_API_BASE_URL`. These are configuration values rather than credentials. `JWT_ACCESS_TOKEN_LIFETIME_MINUTES` and `JWT_REFRESH_TOKEN_LIFETIME_DAYS` have safe defaults in `.env.example` and can be tuned deliberately.
