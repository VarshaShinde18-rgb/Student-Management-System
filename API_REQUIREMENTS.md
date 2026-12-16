# API Requirements

## Scope and evidence

This audit covers the React/Vite frontend in `frontend/src`. No separately supplied database schema was present in the workspace. The only available schema evidence is the 14-entry `database` metadata array in `frontend/src/App.jsx`; it describes UI fields, required form values, primary keys, and some foreign-key selectors, but it is not a verified database DDL/schema. `deployment.md` and the API service files document the current frontend contract. Treat every field/relationship below as provisional until checked against the actual schema.

## Frontend routes, actions, and requirements

| Page/view | User action / feature | Tables/data | Required API |
|---|---|---|---|
| Landing page `/` | Read public informational content; navigation to sign-in/modules | None | No backend endpoint identified |
| Login `/login` | Enter email/password; remember email; submit demo login | No user table/auth service in supplied schema | Proposed `POST /api/v1/auth/token/` only when replacing demo gate with real auth; current form does not call an API |
| Protected dashboard `/dashboard` | Load dashboard counts, analytics, recent activity, module summary | Students, departments, faculty, courses; other record lists used by analytics | Existing frontend loads all 14 collections. Recommended `GET /api/v1/dashboard/summary/` for aggregate counts/analytics/recent activity if server-side aggregation is desired; otherwise collections suffice |
| Dashboard search | Search student records; navigate to student module | Students | Existing client-side filtering after collection load; recommended `GET /api/v1/students/?search={term}` for server-side search/scaling |
| Dashboard navigation | Open any of 14 modules; counts shown per module | All 14 entity collections | Existing collection GETs; pagination and filters are currently client-side/absent |
| Each module list/table | View table columns, search by displayed data, view record | Corresponding entity; associated reference collections for labels | `GET /api/v1/{resource}/`; recommended query search/filter/order/page parameters |
| Each module form | Add record | Corresponding entity; parent collections for foreign-key dropdowns | `POST /api/v1/{resource}/` |
| Each module form | Edit and save full record | Corresponding entity | Existing `PUT /api/v1/{resource}/{id}/`; `PATCH` recommended for partial updates/API clients |
| Each module row | View record in read-only drawer/modal | Corresponding entity | UI currently uses loaded row; recommended `GET /api/v1/{resource}/{id}/` for direct retrieval/deep links |
| Each module row | Delete after browser confirmation | Corresponding entity | `DELETE /api/v1/{resource}/{id}/` |
| Student module | Show student data and relationship labels | Students, Departments | `GET /api/v1/students/` plus department lookup; optional `?dept_id=` filter |
| Faculty module | Show faculty and department selector/labels | Faculty, Departments | Faculty collection/detail/CRUD plus departments list; optional `?dept_id=` |
| Subjects module | Student, faculty, course dropdowns | Subjects, Students, Faculty, Courses | Subjects CRUD plus collection reads for all referenced entities |
| Classrooms module | Student selector | Classrooms, Students | Classrooms CRUD plus students list |
| Enrollment module | Student and course selectors | Enrollments, Students, Courses | Enrollments CRUD plus students/courses lists; optional `?student_id=` and `?course_id=` |
| Fees module | Student selector and payment status/method fields | Fees, Students | Fees CRUD plus students list; optional student/status/date filters |
| Examinations module | Student and subject selectors | Examinations, Students, Subjects | Examinations CRUD plus lookup reads; optional student/subject/date filters |
| Results module | Student and examination selectors | Results, Students, Examinations | Results CRUD plus lookup reads; optional student/exam/semester filters |
| Library module | Student and issue/return details | Library, Students | Library CRUD plus students list; optional student/status/due-date filters |
| Attendance module | Student/subject selectors; attendance analytics by status/subject | Attendance, Students, Subjects | Attendance CRUD plus lookup reads; optional student/subject/date/status filters; aggregate endpoint recommended only if analytics are moved server-side |
| Assignment module | Subject and faculty selectors; status/date fields | Assignments, Subjects, Faculty | Assignment CRUD plus lookup reads; optional subject/faculty/status/date filters |
| Hostel module | Student selector; room/status fields | Hostels, Students | Hostel CRUD plus students list; optional student/status/room filters |
| Logout | Clear frontend session and return to public page | No server session currently | No current API call. With token auth, `POST /api/v1/auth/logout/` (or refresh-token revocation) is proposed |
| Notifications, retry, navigation, 404 | Notification icon has no implemented data action; retry reloads lists | None / all collections | No notification API requirement evidenced; retry repeats existing collection GETs |

The 14 CRUD resources are departments, students, faculty, courses, subjects, classrooms, enrollments, fees, examinations, results, library issues, attendance, assignments, and hostels. For each, full CRUD is required by the frontend's add/edit/delete/list interface. A detail GET and PATCH are useful standard API coverage but are not currently called by the UI.

## Shared request/response contract

- Prefix proposed: `/api/v1/`; JSON over HTTPS.
- Collection success: `200` with `{ "count": number, "next": string|null, "previous": string|null, "results": [...] }`. The current client only accepts an array or `{ "data": [...] }`, so it must be adapted before using this DRF pagination shape.
- Detail success: `200` with one object.
- Create: `201` with created object; update: `200`; delete: `204` with no body.
- Validation: `400` with field-keyed errors; unauthenticated `401`; forbidden `403`; missing `404`; conflict/uniqueness `409` where applicable; throttled `429`.
- List query conventions recommended: `search`, `ordering`, `page`, `page_size`; entity-specific filters are in `API_ENDPOINTS.md`.
- The current form metadata marks some inputs required, but these are UI constraints, not proven database nullability. See `API_SCHEMA_MAPPING.md`.
- Authentication/permissions: frontend currently has demo-only client-side login and does not issue tokens. For real data, require authenticated staff on all academic CRUD and dashboard endpoints, with role/department-scoped authorization defined by the backend. Public access should be limited to any deliberately public landing content (currently static).
