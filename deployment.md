# Student Management System deployment guide

## 1. Project overview

Student Management System has a Vite/React frontend under `frontend/` and a Django authentication API scaffold under `backend/`. Google OAuth login, application JWT sessions, and health endpoints are implemented. Academic record UI screens cover 14 record types, but their API and database schema are not yet implemented because the authoritative SQL schema was not supplied.

## 2. Technology stack and versions

- React and React DOM: `^19.3.1`
- Vite: `^8.4.0`; React plugin: `^6.3.0`
- JavaScript ES modules, CSS, npm (`frontend/package-lock.json`)
- Oxlint: `^1.94.0`
- A small History API router handles the landing, Google login, and protected dashboard paths. The backend uses Django REST Framework, Simple JWT, Google Auth, and MySQL.

The lockfile pins exact transitive versions. Use Node.js 20.19+ or 22.12+ for Vite 8. Check your installed versions with `node --version` and `npm --version`.

## 3. System requirements

Install a supported Node.js LTS release and npm. A modern browser is required. Backend mode additionally requires a separately deployed HTTP API with CORS configured for the frontend origin.

## 4. Folder structure

```text
frontend/
  public/                 Static public assets
  src/App.jsx              Path routing, authenticated session guard, dashboard and record screens
  src/pages/               Landing and Google sign-in pages
  src/config/api.js        API endpoints and environment settings
  src/data/seedData.js     Demonstration data
  src/services/            API client and record data source
  src/*.css                Responsive styles
  package.json             Scripts and dependencies
  package-lock.json        Reproducible npm dependency tree
deployment.md              This guide
```

## 5. Install dependencies

From the repository root:

```powershell
cd frontend
npm ci
```

## 6. Run locally

Configure root `.env` from `.env.example` with a Google client ID and MySQL credentials. Configure `frontend/.env` with the matching public client ID and API URL. Install backend dependencies and apply reviewed migrations, then start Django and the frontend:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python manage.py migrate
.venv\Scripts\python manage.py runserver
```

In a second terminal:

```powershell
cd frontend
npm run dev
```

Open the Vite URL and use `/login` to sign in with Google. `/dashboard` requires an application session, and module routes use hash URLs such as `/dashboard#/student`. The app access token stays in memory and the refresh token is held in an HttpOnly cookie.

## 7. Environment variables

Vite exposes only variables prefixed with `VITE_` to browser code. Never put passwords, database credentials, private API keys, or server tokens in these values.

| Variable | Purpose |
| --- | --- |
| `VITE_ENABLE_SEED_DATA` | `true` selects sample records and local browser CRUD; `false` selects the backend API. |
| `VITE_API_BASE_URL` | Public base URL for the API, e.g. `https://api.example.com/api`. |
| `VITE_API_TIMEOUT_MS` | Request timeout in milliseconds (default `10000`). |
| `VITE_GOOGLE_CLIENT_ID` | Public Google OAuth web client ID. Never use a client secret here. |

Vite reads `.env.local` during development and build. Restart the dev server after changing values.

## 8. Seed data mode

Set `VITE_ENABLE_SEED_DATA=true`. Sample records are in `frontend/src/data/seedData.js`; edits persist to localStorage in that browser only. This mode does not persist to a server and must not be treated as shared production storage.

## 9. Configure the backend API

Set `VITE_ENABLE_SEED_DATA=false` and set `VITE_API_BASE_URL`. The Django scaffold currently implements authentication and health routes only. Academic collection paths are frontend expectations, not implemented API routes; map them only after the actual SQL schema and staff and record authorization rules are supplied. The shared client sends application bearer tokens and retries once after refresh.

## 10. Production build

```powershell
cd frontend
npm run lint
npm run build
```

Vite writes static output to `frontend/dist`. Preview it locally with `npm run preview`.

## 11. Create Vercel account

Create/sign in to a Vercel account at vercel.com. You can deploy the static frontend without a server or database account.

## 12. Create a GitHub repository

Create an empty repository on GitHub. Do not add a README if this project already has one. The root `.gitignore` excludes local dependencies, build output, Vercel metadata, and environment files.

## 13. Push this project to GitHub

From the repository root, after configuring your Git identity:

```powershell
git add .
git commit -m "Prepare student management frontend for deployment"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/YOUR-REPOSITORY.git
git push -u origin main
```

If `origin` already exists, use `git remote set-url origin ...` instead. Never force-add an `.env` file.

## 14. Connect GitHub with Vercel

In Vercel, choose **Add New → Project**, authorize GitHub if prompted, and import the repository.

## 15. Vercel project settings

Set **Root Directory** to `frontend`. Vercel should detect Vite. Use `npm install` (or `npm ci`) as install command, `npm run build` as build command, and `dist` as output directory. Keep `vercel.json` so direct path routes are rewritten to the SPA entry.

## 16. Production environment variables

In **Project → Settings → Environment Variables**, use `VITE_ENABLE_SEED_DATA=false`, set `VITE_API_BASE_URL` to the public API URL and `VITE_GOOGLE_CLIENT_ID` to the public web client ID. Apply variables to the required environments and redeploy after changes; Vite embeds public values at build time.

## 17. Deploy

Choose **Deploy** in Vercel. Vercel installs dependencies and runs the production build, then serves `frontend/dist` over its CDN.

## 18. Test deployment

Open the deployment URL and test Google login after supplying real OAuth configuration. Verify session refresh, logout, protected profile access, CORS, and health endpoints. Academic CRUD requires the schema mapping work documented below before it can be verified.

## 19. Custom domain

In **Project → Settings → Domains**, add your domain. Follow Vercel's displayed DNS instructions at your registrar and wait for domain verification and TLS provisioning.

## 20. Troubleshooting

- **Build cannot find package:** confirm Root Directory is `frontend`, commit `package-lock.json`, and run `npm ci` locally.
- **Unsupported Node:** configure Node 20.19+ or 22.12+ in Vercel project settings.
- **API unavailable:** check the public base URL, backend uptime, endpoint paths, and CORS allowlist. Backend mode does not show seed fallback data.
- **Missing module data:** verify endpoint JSON is an array or `{ "data": [] }`.
- **Stale environment values:** redeploy after changing Vercel environment variables.

## 21–22. Update and redeploy

Make and review changes locally, then push a commit to the connected branch:

```powershell
git add .
git commit -m "Update frontend functionality"
git push origin main
```

Vercel automatically builds and deploys commits on the configured production branch. Other branches and pull requests receive preview deployments.

## 23. Backend integration

Deploy an API separately, configure its CORS policy and authentication, then set the Vercel `VITE_ENABLE_SEED_DATA=false` and `VITE_API_BASE_URL` values. Confirm the backend implements the endpoint and response contract in section 9. Database credentials belong only on the backend.

## 24. Roll back

In Vercel **Deployments**, choose a previous successful production deployment and use **Promote to Production** or **Rollback**. For a source fix, revert the relevant Git commit and push the revert.

## 25. Maintenance checklist

- Keep Node.js and dependencies on supported releases; review advisories before upgrades.
- Run `npm ci`, `npm run lint`, and `npm run build` before merging.
- Keep `.env` files out of Git and rotate backend credentials through backend secret settings.
- Test seed and backend modes after API contract changes.
- Review Vercel deployment status and preview changes before production merges.

## 26. Django authentication backend

The `backend/` directory now contains the Django API scaffold for Google sign-in, JWT sessions, and restricted health endpoints. Install `backend/requirements.txt`, configure the root `.env` from `.env.example`, and apply reviewed migrations only after confirming the target database's authentication schema. Use HTTPS, `DJANGO_DEBUG=False`, a strong secret, exact allowed hosts and CORS origins, `REFRESH_COOKIE_SECURE=True`, and the public Google web client ID in both backend and Vite configuration. The production Google authorized JavaScript origin must exactly match the frontend.

The backend does not yet implement academic record CRUD: this workspace has no authoritative SQL schema, and `API_SCHEMA_MAPPING.md` is based only on frontend form metadata. Do not point the record UI at a production database until those tables and record-level permissions are mapped and implemented.
