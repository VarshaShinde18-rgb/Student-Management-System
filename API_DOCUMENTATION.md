# Authentication API

Base paths below are served by the new Django backend. JSON errors use DRF's `detail` field unless standard serializer validation reports field errors.

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/google/` | Public, throttled | Body `{ "credential": "<Google ID token>" }`; returns `{ "access": "...", "user": {...} }` and sets an HttpOnly refresh cookie. Invalid Google credentials return 401; unlinked pre-existing email returns 409; missing server client ID returns 503. |
| GET | `/api/auth/csrf/` | Public | Returns `{ "csrfToken": "..." }` and sets the Django CSRF cookie for safe refresh requests. |
| POST | `/api/auth/token/refresh/` | Refresh cookie | Rotates refresh token and returns `{ "access": "..." }`; the rotated refresh token stays in the HttpOnly cookie. A body `refresh` field is accepted for non-browser clients. |
| POST | `/api/auth/logout/` | Bearer access token | Blacklists the caller's refresh token cookie (or body `refresh`) and clears cookie; returns 204. |
| GET | `/api/auth/me/` | Bearer access token | Returns safe profile fields: id, email, names, picture URL and locale. |
| POST | `/api/auth/token/verify/` | Bearer access token | Body `{ "token": "<application JWT>" }`; returns `{ "valid": true }` or 400/401. |
| GET | `/api/health/` | Public | Returns `{ "status": "ok" }`. |
| GET | `/api/health/database/` | Staff/admin | Returns database available/unavailable without connection details. |

Send `Authorization: Bearer <access>` for protected endpoints. Access lifetime and refresh lifetime come from `JWT_ACCESS_TOKEN_LIFETIME_MINUTES` and `JWT_REFRESH_TOKEN_LIFETIME_DAYS`. Refresh rotation and blacklist support are enabled. Auth registration never accepts a frontend email/profile as proof: only the server-verified Google token claims are used.

No academic CRUD APIs are implemented. The frontend's 14 entities have no confirmed DDL, ownership/role model, or Django backend source in this workspace; the current inventory is a proposed contract, not a reliable schema from which to safely build record endpoints.
