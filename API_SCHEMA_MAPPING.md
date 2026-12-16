# API and Schema Mapping

## Schema source limitation

No separate database schema file was provided in the workspace. This table-by-table map is derived from the frontend's `database` metadata in `frontend/src/App.jsx`. It records UI fields and explicitly declared selector references only; types, nullability, constraints, actual foreign keys, indexes, and database defaults must be verified against the user-provided schema before backend implementation. UI `required: true` is not proof of a database `NOT NULL` constraint.

## Entity mapping

| UI entity / proposed resource | UI primary key | UI fields and form-required fields (`*`) | Explicit FK selectors in UI | CRUD endpoints |
|---|---|---|---|---|
| `DEPARTMENT` / departments | `dept_id` | `dept_id*`, `student_name`, `dept_name*`, `total_students`, `total_faculty`, `feedback`, `budget`, `hod_name` | None declared | `/api/v1/departments/`, `/api/v1/departments/{dept_id}/` |
| `student` / students | `student_id` | `student_id*`, `name*`, `email`, `phone`, `dob`, `dept_id*`, `age`, `gender` | `dept_id` → departments | `/api/v1/students/`, `/api/v1/students/{student_id}/` |
| `faculty` / faculty | `faculty_id` | `faculty_id*`, `dept_id*`, `faculty_name*`, `email`, `phone`, `salary`, `joining_date` | `dept_id` → departments | `/api/v1/faculty/`, `/api/v1/faculty/{faculty_id}/` |
| `COURSE` / courses | `course_id` | `course_id*`, `course_Name*`, `COURSE_CODE*`, `FEES`, `INSTRUCTOR_NAME*`, `TOTAL_STUDENTS` | None declared | `/api/v1/courses/`, `/api/v1/courses/{course_id}/` |
| `subjects` / subjects | `subject_id` | `subject_id*`, `subject_name`, `student_name*`, `faculty_name`, `marks`, `semester`, `student_id*`, `lec_time`, `faculty_id*`, `course_id*` | `student_id` → students; `faculty_id` → faculty; `course_id` → courses | `/api/v1/subjects/`, `/api/v1/subjects/{subject_id}/` |
| `CLASSROOM` / classrooms | `CLASS_ID` | `CLASS_ID*`, `student_id*`, `CLASS_NAME*`, `ROOM_NUMBER`, `BUILDING_NAME*`, `CAPACITY`, `FLOOR_NUMBER`, `COURSE_NAME*` | `student_id` → students | `/api/v1/classrooms/`, `/api/v1/classrooms/{CLASS_ID}/` |
| `enrollment` / enrollments | `enrollment_id` | `enrollment_id*`, `student_name*`, `applying_date`, `course_id*`, `semester`, `student_id*`, `fees_paid` | `course_id` → courses; `student_id` → students | `/api/v1/enrollments/`, `/api/v1/enrollments/{enrollment_id}/` |
| `fees` / fees | `fees_id` | `fees_id*`, `student_name*`, `student_id`, `amount`, `fees_paid`, `course_name`, `payment_date`, `payment_method*` | `student_id` → students (not marked required) | `/api/v1/fees/`, `/api/v1/fees/{fees_id}/` |
| `Examination` / examinations | `exam_id` | `exam_id*`, `student_id*`, `exam_name*`, `subject_id*`, `exam_date`, `total_marks*`, `passing_marks*`, `exam_type` | `student_id` → students; `subject_id` → subjects | `/api/v1/examinations/`, `/api/v1/examinations/{exam_id}/` |
| `Result` / results | `result_id` | `result_id*`, `student_id*`, `exam_id*`, `student_Fname*`, `student_Lname*`, `Student_department`, `Semester`, `Subject_name*`, `marks_obtained`, `max_marks`, `Grade` | `student_id` → students; `exam_id` → examinations | `/api/v1/results/`, `/api/v1/results/{result_id}/` |
| `Library` / library issues | `issue_id` | `issue_id*`, `student_id*`, `book_title*`, `isbn`, `issue_date*`, `due_date*`, `return_status`, `fine` | `student_id` → students | `/api/v1/library/`, `/api/v1/library/{issue_id}/` |
| `Attendance` / attendance | `attendance_id` | `attendance_id*`, `student_id*`, `subject_id*`, `attendance_date*`, `status`, `total_lectures`, `remarks` | `student_id` → students; `subject_id` → subjects | `/api/v1/attendance/`, `/api/v1/attendance/{attendance_id}/` |
| `Assignment` / assignments | `assignment_id` | `assignment_id*`, `subject_id*`, `faculty_id*`, `assignment_name*`, `description`, `assigned_date*`, `submission_date`, `total_marks`, `status` | `subject_id` → subjects; `faculty_id` → faculty | `/api/v1/assignments/`, `/api/v1/assignments/{assignment_id}/` |
| `Hostel` / hostels | `hostel_id` | `hostel_id*`, `student_id*`, `hostel_name*`, `room_number*`, `room_type`, `monthly_fees`, `joining_date*`, `hostel_status` | `student_id` → students | `/api/v1/hostels/`, `/api/v1/hostels/{hostel_id}/` |

For each collection endpoint, methods are `GET` and `POST`; for each detail endpoint, methods are `GET`, `PUT`, `PATCH`, and `DELETE`. This is a proposed complete CRUD contract, not a claim that the backend exists.

## Relationship and dependency graph

All declared references are single-valued form selectors, indicating likely many-to-one child→parent links. Reverse one-to-many navigation can be supported through child collection filters. The supplied metadata does not declare any one-to-one or many-to-many relationships.

```text
Departments ──< Students ──< Subjects >── Faculty
       │             │             │          │
       └──< Faculty  ├──< Classrooms          └──< Assignments
                     ├──< Enrollments >── Courses ──< Subjects
                     ├──< Fees
                     ├──< Examinations >── Subjects
                     ├──< Results >── Examinations
                     ├──< Library issues
                     ├──< Attendance >── Subjects
                     └──< Hostels
```

Graph notation reflects UI references only. Some visible text fields may duplicate related names and must not be treated as foreign keys absent schema confirmation.

## Constraint and dependency findings

- UI primary-key fields are all required and editable in forms; whether keys are generated, numeric, unique, or immutable is unknown. Confirm whether API create accepts PKs or the server generates them.
- UI declares no uniqueness constraints. Email, course code, ISBN, and other candidates must not be assumed unique until schema is supplied.
- UI selector-required fields imply a form dependency: load parent collection before presenting create/edit choices. `fees.student_id` is optional in UI while `fees.student_name` is required.
- `DEPARTMENT.total_students` and `total_faculty` look derived; seeded data recalculates them. Decide whether database/API treats these as read-only aggregates or writable values.
- Potential denormalized duplicates include `student_name`, `faculty_name`, `course_name`, and result name/department/subject values. The UI's FK metadata establishes references only where explicitly indicated.
- The UI does not establish cascade/restrict behavior for deletion, nullable foreign keys, unique constraints, indexes, or transaction requirements.

## API coverage by entity

Every one of the 14 UI entities appears in the current API endpoint map and list loader, with collection GET plus create/update/delete calls. Add detail GET and PATCH to provide a complete RESTful CRUD surface. Relationship selector reads are covered by loading all related collections, but filtered relationship queries should be supported for scalability. Dashboard access can use those collections as current UI does; a summary endpoint is optional.
