# API Gap Report

## Summary

This is a frontend/API contract audit, not verification of a running server. No Django backend or separate database schema is present. The current frontend has API wiring for the 14 record collections, but authentication is demo-only and the future endpoint contract is incomplete and inconsistent. The proposed endpoint inventory is in `API_ENDPOINTS.md`.

## Existing frontend API behavior

- `frontend/src/config/api.js` defines 14 collection paths.
- `frontend/src/services/recordService.js` loads every collection with `GET`, creates with `POST`, fully updates with `PUT /{id}`, and deletes with `DELETE /{id}`.
- `frontend/src/services/apiClient.js` supports JSON requests, optional bearer token, a timeout, and 204 responses. It parses non-2xx errors only from a `message` property.
- `deployment.md` says API base URL should include `/api`; service paths themselves have no `/api/v1` prefix.
- Lists accept a bare JSON array or `{ "data": [...] }`; standard DRF paginated responses `{ "count", "next", "previous", "results" }` are not currently handled.
- There are no API calls for login, logout, profile, dashboard summary, reports, or notifications.
- No actual endpoint responses or backend were available to verify request/response compatibility.

## Gaps and inconsistencies

| Finding | Evidence / impact | Correction in proposed contract |
|---|---|---|
| No independently supplied schema | Only UI field metadata is available; DB keys, constraints, nullability, and real relationships unverified | Reconcile `API_SCHEMA_MAPPING.md` against authoritative schema before backend implementation |
| No versioned API paths | Config values are unversioned collection names | Use `/api/v1/...` consistently and set base URL accordingly |
| Missing detail retrieval | UI opens details from an already loaded row; direct detail GET is absent | Add `GET /{resource}/{id}/` for all 14 entities |
| Missing PATCH | Edit flow always sends full record via PUT | Add PATCH for API completeness and optional partial-edit clients; current UI may continue PUT |
| Authentication is not integrated | Login checks a nonempty password and Gmail suffix locally; does not call API or mint token. Logout is local | Add token/refresh/logout endpoints only when adopting real auth; protect all data server-side |
| Bearer token has no issuer | Client reads `sms_access_token`, but no current code sets it | Align future auth response/storage with client or update client integration |
| Pagination contract mismatch | No frontend pagination; list loader handles array or `{data: []}` only | Either keep unpaginated response for current UI or update parser/UI to DRF pagination before enabling it |
| Search and filters are client-side | Tables filter loaded rows; dashboard search opens student table | Add `search` and relationship/status/date filters; add paging UI for large datasets |
| Dashboard aggregates require all resources | Dashboard currently computes stats/analytics from loaded collections | Optional summary endpoint if server aggregation is preferred; do not imply required backend feature prematurely |
| Relationship lookup strategy is unbounded | All 14 lists load simultaneously for every dashboard/module view | Consider lookup-specific or filtered endpoints and avoid loading unrelated large datasets |
| HTTP list fetches are all-or-nothing | `Promise.all` rejects load if any collection request fails, even if only one module needed | Load only needed collections or define consistent permissions/availability; frontend architecture decision |
| Resource names are inconsistent | Config keys use mixed casing (`DEPARTMENT`, `Examination`, `Result`, etc.) while values mix plural/singular forms; table keys must exactly map to config keys | Normalize internal keys separately from canonical lowercase plural URLs. Verify current key-to-table matching before any integration |
| Error response assumptions are narrow | Client expects JSON `{message}`; DRF validation errors are typically field-keyed | Document/implement stable error envelope or update UI to render DRF field errors |
| Primary-key policy unclear | Forms require users to enter each numeric primary key | Confirm server-generated versus client-supplied keys; prevent mutation of keys if server generated |
| Potential derived fields are writable | Department totals and course totals appear in forms; seed path recalculates department totals | Confirm authoritative calculation rules and make derived fields read-only or define update semantics |
| Domain integrity absent from visible contract | No confirmed uniqueness, deletion, or cascade behavior | Resolve against real DDL: uniqueness, FK on-delete, nullable fields, validation, transactions |
| Potentially sensitive data exposure | Student PII and faculty salary are present; no role/permission UI/API contract | Require authenticated staff and server-side role/scope checks; return only fields permitted to each role |

## CRUD coverage

The UI presents add, view, edit, and delete controls for all 14 modules. Existing frontend calls support list `GET`, `POST`, `PUT`, and `DELETE` for all 14. This is **4/6 HTTP operation types per resource (66.7%)** if counting detail GET and PATCH as required operations; collection GET and item GET are distinct routes. Under the conventional UI CRUD action count (Create, Read collection, Update, Delete), coverage is **4/4 (100%)** in the client contract. Actual server implementation coverage is **unknown / not present in this repository**. The documentation adds proposed detail GET and PATCH for **6/6 operation types (100%)**.

## Missing custom and relationship endpoints

- No custom business endpoint is strictly required by current actions. Login/logout endpoints become necessary when replacing the demo-only gate with real authentication.
- A dashboard summary endpoint is optional because current dashboard computes aggregates from loaded records.
- Relationship selectors work from full collection loads; relationship-filtered child list queries are recommended and cataloged in `API_ENDPOINTS.md`.
- No many-to-many association is declared by frontend metadata. Do not add join endpoints unless the actual schema establishes such relations.
- No evidence supports notification, report export, bulk status transition, import, or password reset endpoints.

## Verification counts

- Frontend source reviewed: route/root `App.jsx`, `LandingPage.jsx`, `LoginPage.jsx`, `main.jsx`, shared record services/config, and deployment/API notes.
- User-facing routes: landing, login, protected dashboard; dashboard contains 14 record-module views plus dashboard overview and 404/error states.
- UI schema entities: 14 (provisional, based on metadata; not verified database table count).
- Record features requiring API coverage: 14 collection CRUD modules plus shared relationship lookups and dashboard data loading.
- Existing configured collection endpoints: 14; existing backend deployment not present, so working server endpoints: 0 verified.
- Proposed core CRUD routes: 14 × 6 = 84 route/method combinations (collection GET/POST and detail GET/PUT/PATCH/DELETE).
- Authentication requirements: none currently implemented against a server; four proposed auth operations appear in `API_ENDPOINTS.md` (token, refresh, logout, current profile), of which profile is optional future UI coverage.
- Missing required endpoints in the current client contract: item GET and PATCH for each of 14 resources; real auth endpoints if real login is intended. Dashboard summary and reports are optional, not required gaps.

## DRF compatibility

The proposed paths, methods, version prefix, status codes, JSON bodies, filters, and pagination are compatible with common Django REST Framework conventions. The client must be adapted for versioned URLs, pagination envelopes, field-keyed validation errors, and real authentication before adopting the full proposal. Schema-specific serializers/permissions cannot be finalized without the authoritative schema and intended roles.
