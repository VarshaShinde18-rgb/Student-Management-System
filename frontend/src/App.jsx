import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bell, BookOpen, BookText, BriefcaseBusiness, Building2, CalendarDays, ChartColumn, ClipboardCheck, ClipboardList, ClipboardPen, CreditCard, Eye, GraduationCap, House, LayoutDashboard, LibraryBig, LogOut, Menu, Pencil, Plus, School, Search, Trash2, Users, X } from "lucide-react";
import { ENABLE_SEED_DATA, loadRecords, removeRecord as deleteRemoteRecord, saveRecord as saveRemoteRecord } from "./services/recordService.js";
import LandingPage from "./pages/LandingPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import { clearSession, hasSession, googleLogin, logout as logoutRequest, refreshSession } from "./services/auth.js";
import "./App.css";

const database = [
  {
    key: "DEPARTMENT", label: "Departments", icon: "ðŸ›ï¸", pk: "dept_id",
    fields: [
      { name: "dept_id", label: "Department ID", type: "number", required: true },
      { name: "student_name", label: "Student Name", type: "text" },
      { name: "dept_name", label: "Department Name", type: "text", required: true },
      { name: "total_students", label: "Total Students", type: "number", min: 0 },
      { name: "total_faculty", label: "Total Faculty", type: "number" },
      { name: "feedback", label: "Feedback", type: "number", step: "any" },
      { name: "budget", label: "Budget", type: "number", step: "0.01" },
      { name: "hod_name", label: "HOD Name", type: "text" },
    ],
  },
  {
    key: "student", label: "Students", icon: "ðŸŽ“", pk: "student_id",
    fields: [
      { name: "student_id", label: "Student ID", type: "number", required: true },
      { name: "name", label: "Student Name", type: "text", required: true },
      { name: "email", label: "Email", type: "email" },
      { name: "phone", label: "Phone", type: "number" },
      { name: "dob", label: "Date of Birth", type: "date" },
      { name: "dept_id", label: "Department", type: "fk", ref: "DEPARTMENT", required: true },
      { name: "age", label: "Age", type: "number", min: 18 },
      { name: "gender", label: "Gender", type: "select", options: ["other", "male", "female"], default: "other" },
    ],
  },
  {
    key: "faculty", label: "Faculty", icon: "ðŸ‘¨â€ðŸ«", pk: "faculty_id",
    fields: [
      { name: "faculty_id", label: "Faculty ID", type: "number", required: true },
      { name: "dept_id", label: "Department", type: "fk", ref: "DEPARTMENT", required: true },
      { name: "faculty_name", label: "Faculty Name", type: "text", required: true },
      { name: "email", label: "Email", type: "email" },
      { name: "phone", label: "Phone", type: "number" },
      { name: "salary", label: "Salary", type: "number", step: "0.01" },
      { name: "joining_date", label: "Joining Date", type: "date" },
    ],
  },
  {
    key: "COURSE", label: "Courses", icon: "ðŸ“š", pk: "course_id",
    fields: [
      { name: "course_id", label: "Course ID", type: "number", required: true },
      { name: "course_Name", label: "Course Name", type: "text", required: true },
      { name: "COURSE_CODE", label: "Course Code", type: "text", required: true },
      { name: "FEES", label: "Fees", type: "number", min: 1 },
      { name: "INSTRUCTOR_NAME", label: "Instructor Name", type: "text", required: true },
      { name: "TOTAL_STUDENTS", label: "Total Students", type: "number", default: 0 },
    ],
  },
  {
    key: "subjects", label: "Subjects", icon: "ðŸ“–", pk: "subject_id",
    fields: [
      { name: "subject_id", label: "Subject ID", type: "number", required: true },
      { name: "subject_name", label: "Subject Name", type: "text" },
      { name: "student_name", label: "Student Name", type: "text", required: true },
      { name: "faculty_name", label: "Faculty Name", type: "text" },
      { name: "marks", label: "Marks", type: "number", step: "0.01" },
      { name: "semester", label: "Semester", type: "number" },
      { name: "student_id", label: "Student", type: "fk", ref: "student", required: true },
      { name: "lec_time", label: "Lecture Time", type: "number", min: 1, default: 1 },
      { name: "faculty_id", label: "Faculty", type: "fk", ref: "faculty", required: true },
      { name: "course_id", label: "Course", type: "fk", ref: "COURSE", required: true },
    ],
  },
  {
    key: "CLASSROOM", label: "Classrooms", icon: "ðŸ«", pk: "CLASS_ID",
    fields: [
      { name: "CLASS_ID", label: "Class ID", type: "number", required: true },
      { name: "student_id", label: "Student", type: "fk", ref: "student", required: true },
      { name: "CLASS_NAME", label: "Class Name", type: "text", required: true },
      { name: "ROOM_NUMBER", label: "Room Number", type: "number" },
      { name: "BUILDING_NAME", label: "Building Name", type: "text", required: true },
      { name: "CAPACITY", label: "Capacity", type: "number", min: 1 },
      { name: "FLOOR_NUMBER", label: "Floor Number", type: "number", min: 0 },
      { name: "COURSE_NAME", label: "Course Name", type: "text", required: true },
    ],
  },
  {
    key: "enrollment", label: "Enrollment", icon: "ðŸ“", pk: "enrollment_id",
    fields: [
      { name: "enrollment_id", label: "Enrollment ID", type: "number", required: true },
      { name: "student_name", label: "Student Name", type: "text", required: true },
      { name: "applying_date", label: "Applying Date", type: "date" },
      { name: "course_id", label: "Course", type: "fk", ref: "COURSE", required: true },
      { name: "semester", label: "Semester", type: "number" },
      { name: "student_id", label: "Student", type: "fk", ref: "student", required: true },
      { name: "fees_paid", label: "Fees Paid", type: "boolean" },
    ],
  },
  {
    key: "fees", label: "Fees", icon: "ðŸ’³", pk: "fees_id",
    fields: [
      { name: "fees_id", label: "Fees ID", type: "number", required: true },
      { name: "student_name", label: "Student Name", type: "text", required: true },
      { name: "student_id", label: "Student", type: "fk", ref: "student" },
      { name: "amount", label: "Amount", type: "number", default: 101010 },
      { name: "fees_paid", label: "Fees Paid", type: "boolean" },
      { name: "course_name", label: "Course Name", type: "text" },
      { name: "payment_date", label: "Payment Date", type: "date" },
      { name: "payment_method", label: "Payment Method", type: "select", options: ["upi", "debit card", "cash", "net banking"], required: true },
    ],
  },
  {
    key: "Examination", label: "Examinations", icon: "ðŸ“‹", pk: "exam_id",
    fields: [
      { name: "exam_id", label: "Exam ID", type: "number", required: true },
      { name: "student_id", label: "Student", type: "fk", ref: "student", required: true },
      { name: "exam_name", label: "Exam Name", type: "text", required: true },
      { name: "subject_id", label: "Subject", type: "fk", ref: "subjects", required: true },
      { name: "exam_date", label: "Exam Date", type: "date" },
      { name: "total_marks", label: "Total Marks", type: "number", required: true },
      { name: "passing_marks", label: "Passing Marks", type: "number", required: true },
      { name: "exam_type", label: "Exam Type", type: "text" },
    ],
  },
  {
    key: "Result", label: "Results", icon: "ðŸ†", pk: "result_id",
    fields: [
      { name: "result_id", label: "Result ID", type: "number", required: true },
      { name: "student_id", label: "Student", type: "fk", ref: "student", required: true },
      { name: "exam_id", label: "Examination", type: "fk", ref: "Examination", required: true },
      { name: "student_Fname", label: "Student First Name", type: "text", required: true },
      { name: "student_Lname", label: "Student Last Name", type: "text", required: true },
      { name: "Student_department", label: "Student Department", type: "text" },
      { name: "Semester", label: "Semester", type: "text" },
      { name: "Subject_name", label: "Subject Name", type: "text", required: true },
      { name: "marks_obtained", label: "Marks Obtained", type: "number", step: "any" },
      { name: "max_marks", label: "Maximum Marks", type: "number" },
      { name: "Grade", label: "Grade", type: "text" },
    ],
  },
  {
    key: "Library", label: "Library", icon: "ðŸ“•", pk: "issue_id",
    fields: [
      { name: "issue_id", label: "Issue ID", type: "number", required: true },
      { name: "student_id", label: "Student", type: "fk", ref: "student", required: true },
      { name: "book_title", label: "Book Title", type: "text", required: true },
      { name: "isbn", label: "ISBN", type: "text" },
      { name: "issue_date", label: "Issue Date", type: "date", required: true },
      { name: "due_date", label: "Due Date", type: "date", required: true },
      { name: "return_status", label: "Return Status", type: "text" },
      { name: "fine", label: "Fine", type: "text" },
    ],
  },
  {
    key: "Attendance", label: "Attendance", icon: "ðŸ“…", pk: "attendance_id",
    fields: [
      { name: "attendance_id", label: "Attendance ID", type: "number", required: true },
      { name: "student_id", label: "Student", type: "fk", ref: "student", required: true },
      { name: "subject_id", label: "Subject", type: "fk", ref: "subjects", required: true },
      { name: "attendance_date", label: "Attendance Date", type: "date", required: true },
      { name: "status", label: "Status", type: "select", options: ["Present", "Absent"], default: "Present" },
      { name: "total_lectures", label: "Total Lectures", type: "number", min: 0 },
      { name: "remarks", label: "Remarks", type: "text" },
    ],
  },
  {
    key: "Assignment", label: "Assignments", icon: "ðŸ“", pk: "assignment_id",
    fields: [
      { name: "assignment_id", label: "Assignment ID", type: "number", required: true },
      { name: "subject_id", label: "Subject", type: "fk", ref: "subjects", required: true },
      { name: "faculty_id", label: "Faculty", type: "fk", ref: "faculty", required: true },
      { name: "assignment_name", label: "Assignment Name", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "assigned_date", label: "Assigned Date", type: "date", required: true },
      { name: "submission_date", label: "Submission Date", type: "date" },
      { name: "total_marks", label: "Total Marks", type: "number", min: 0.01, step: "0.01" },
      { name: "status", label: "Status", type: "select", options: ["Pending", "Submitted", "Completed"], default: "Pending" },
    ],
  },
  {
    key: "Hostel", label: "Hostel", icon: "ðŸ ", pk: "hostel_id",
    fields: [
      { name: "hostel_id", label: "Hostel ID", type: "number", required: true },
      { name: "student_id", label: "Student", type: "fk", ref: "student", required: true },
      { name: "hostel_name", label: "Hostel Name", type: "text", required: true },
      { name: "room_number", label: "Room Number", type: "number", required: true },
      { name: "room_type", label: "Room Type", type: "select", options: ["Single", "Double", "Triple"], default: "Single" },
      { name: "monthly_fees", label: "Monthly Fees", type: "number", min: 0.01, step: "0.01" },
      { name: "joining_date", label: "Joining Date", type: "date", required: true },
      { name: "hostel_status", label: "Hostel Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
    ],
  },
];

function AnimatedNumber({ value }) {
  const target = Number(value) || 0;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (reduceMotion || target === 0) return undefined;

    const from = 0;
    const startedAt = performance.now();
    let frameId;
    const animate = (now) => {
      const progress = Math.min((now - startedAt) / 450, 1);
      const eased = 1 - (1 - progress) ** 3;
      setCount(Math.round(from + (target - from) * eased));
      if (progress < 1) frameId = window.requestAnimationFrame(animate);
    };
    frameId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frameId);
  }, [reduceMotion, target]);

  return <>{reduceMotion || target === 0 ? target : count}</>;
}

function emptyForm(table) {
  return Object.fromEntries(
    table.fields.map((field) => [
      field.name,
      field.default ?? (field.type === "boolean" ? false : ""),
    ])
  );
}

function displayValue(field, value, records) {
  if (value === null || value === undefined || value === "") return "-";
  if (field.type === "boolean") return value ? "Yes" : "No";

  if (field.type === "fk") {
    const refTable = database.find((item) => item.key === field.ref);
    const linked = (records[field.ref] || []).find(
      (row) => String(row[refTable.pk]) === String(value)
    );

    if (!linked) return value;

    const nameField = refTable.fields.find((item) =>
      ["name", "dept_name", "faculty_name", "course_Name",
       "subject_name", "exam_name", "hostel_name"].includes(item.name)
    );

    return nameField && linked[nameField.name]
      ? `${value} - ${linked[nameField.name]}`
      : value;
  }

  return String(value);
}

function StatusBadge({ value }) {
  const normalized = String(value).toLowerCase();
  const tone = ["active", "present", "completed", "submitted", "returned", "yes", "paid"].includes(normalized)
    ? "is-success"
    : ["absent", "inactive", "overdue", "unpaid"].includes(normalized)
      ? "is-error"
      : "is-warning";
  return <span className={`status-badge ${tone}`}>{String(value)}</span>;
}

const dashboardNavIcons = {
  dashboard: LayoutDashboard,
  DEPARTMENT: Building2,
  student: GraduationCap,
  faculty: BriefcaseBusiness,
  COURSE: BookOpen,
  subjects: BookText,
  CLASSROOM: School,
  enrollment: ClipboardList,
  fees: CreditCard,
  Examination: ClipboardCheck,
  Result: ChartColumn,
  Library: LibraryBig,
  Attendance: CalendarDays,
  Assignment: ClipboardPen,
  Hostel: House,
};

const visibleTableName = (name) => String(name).replace(/^[A-Z][A-Z0-9_]*\./i, "");
const demonstrationEnrollmentCounts = [14, 17, 21, 20, 27, 32, 36, 43];

function AttendanceAnalytics({ attendanceRows, students, subjects }) {
  const [yearFilter, setYearFilter] = useState("all");
  const [semesterFilter, setSemesterFilter] = useState("all");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const subjectById = useMemo(() => new Map(subjects.map((subject) => [String(subject.subject_id), subject])), [subjects]);
  const studentById = useMemo(() => new Map(students.map((student) => [String(student.student_id), student])), [students]);
  const rowsWithLabels = useMemo(() => attendanceRows.map((row) => {
    const subject = subjectById.get(String(row.subject_id));
    return {
      ...row,
      year: String(row.attendance_date || "").slice(0, 4),
      semester: row.semester ?? subject?.semester,
      subjectName: subject?.subject_name || (row.subject_id ? `Subject ${row.subject_id}` : "Unassigned subject"),
      studentName: studentById.get(String(row.student_id))?.name || (row.student_id ? `Student ${row.student_id}` : "Unassigned student"),
    };
  }), [attendanceRows, studentById, subjectById]);

  const years = [...new Set(rowsWithLabels.map((row) => row.year).filter((year) => /^\d{4}$/.test(year)))].sort((a, b) => b.localeCompare(a));
  const semesters = [...new Set(rowsWithLabels.map((row) => row.semester).filter((semester) => semester !== null && semester !== undefined && String(semester) !== ""))]
    .sort((a, b) => Number(a) - Number(b));
  const availableSubjects = [...new Map(rowsWithLabels.filter((row) => row.subject_id !== null && row.subject_id !== undefined)
    .map((row) => [String(row.subject_id), { id: String(row.subject_id), name: row.subjectName }])).values()]
    .sort((a, b) => a.name.localeCompare(b.name));

  const filteredRows = rowsWithLabels.filter((row) => {
    if (yearFilter !== "all" && row.year !== yearFilter) return false;
    if (semesterFilter !== "all" && String(row.semester ?? "") !== semesterFilter) return false;
    if (subjectFilter !== "all" && String(row.subject_id ?? "") !== subjectFilter) return false;
    if (dateFrom && (!row.attendance_date || row.attendance_date < dateFrom)) return false;
    if (dateTo && (!row.attendance_date || row.attendance_date > dateTo)) return false;
    return true;
  });
  const markedRows = filteredRows.filter((row) => ["present", "absent"].includes(String(row.status || "").trim().toLowerCase()));
  const presentRows = markedRows.filter((row) => String(row.status).trim().toLowerCase() === "present");
  const absentRows = markedRows.filter((row) => String(row.status).trim().toLowerCase() === "absent");
  const attendanceRate = markedRows.length ? Math.round((presentRows.length / markedRows.length) * 100) : 0;
  const studentsWithPresentMarks = new Set(presentRows.filter((row) => row.student_id !== null && row.student_id !== undefined && String(row.student_id) !== "").map((row) => String(row.student_id)));
  const studentsWithAbsentMarks = new Set(absentRows.filter((row) => row.student_id !== null && row.student_id !== undefined && String(row.student_id) !== "").map((row) => String(row.student_id)));

  const studentStats = [...markedRows.reduce((map, row) => {
    if (row.student_id === null || row.student_id === undefined || String(row.student_id) === "") return map;
    const id = String(row.student_id);
    const item = map.get(id) || { id, name: row.studentName, present: 0, total: 0 };
    item.total += 1;
    if (String(row.status).trim().toLowerCase() === "present") item.present += 1;
    map.set(id, item);
    return map;
  }, new Map()).values()]
    .map((student) => ({ ...student, rate: Math.round((student.present / student.total) * 100) }))
    .sort((a, b) => a.rate - b.rate || a.name.localeCompare(b.name));
  const atRiskCount = studentStats.filter((student) => student.rate < 75).length;
  const excellentCount = studentStats.filter((student) => student.rate >= 90).length;

  const subjectStats = [...markedRows.reduce((map, row) => {
    if (row.subject_id === null || row.subject_id === undefined || String(row.subject_id) === "") return map;
    const id = String(row.subject_id);
    const item = map.get(id) || { id, name: row.subjectName, present: 0, total: 0 };
    item.total += 1;
    if (String(row.status).trim().toLowerCase() === "present") item.present += 1;
    map.set(id, item);
    return map;
  }, new Map()).values()]
    .map((subject) => ({ ...subject, rate: Math.round((subject.present / subject.total) * 100) }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const monthlyStats = [...markedRows.reduce((map, row) => {
    if (!/^\d{4}-\d{2}/.test(String(row.attendance_date || ""))) return map;
    const month = String(row.attendance_date).slice(0, 7);
    const item = map.get(month) || { month, present: 0, total: 0 };
    item.total += 1;
    if (String(row.status).trim().toLowerCase() === "present") item.present += 1;
    map.set(month, item);
    return map;
  }, new Map()).values()]
    .map((item) => ({ ...item, rate: Math.round((item.present / item.total) * 100) }))
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-12);

  const circumference = 2 * Math.PI * 52;
  const presentArc = markedRows.length ? (presentRows.length / markedRows.length) * circumference : 0;
  const absentArc = markedRows.length ? (absentRows.length / markedRows.length) * circumference : 0;
  const trendPoints = monthlyStats.map((item, index) => {
    const x = monthlyStats.length === 1 ? 300 : 38 + (index * 524) / (monthlyStats.length - 1);
    return { ...item, x, y: 128 - item.rate * 1.05 };
  });
  const trendPath = trendPoints.map((point, index) => `${index ? "L" : "M"} ${point.x} ${point.y}`).join(" ");

  return <section className="attendance-analytics" aria-labelledby="attendance-analytics-heading">
    <div className="attendance-analytics-heading">
      <div><span className="eyebrow">ATTENDANCE INSIGHTS</span><h2 id="attendance-analytics-heading">Attendance analytics</h2><p>Insights are calculated from the attendance records currently loaded in this workspace.</p></div>
      <span className="attendance-record-count">{markedRows.length} marked {markedRows.length === 1 ? "record" : "records"}</span>
    </div>

    <div className="attendance-filters" aria-label="Attendance filters">
      <label>Year<select value={yearFilter} onChange={(event) => setYearFilter(event.target.value)}><option value="all">All years</option>{years.map((year) => <option key={year} value={year}>{year}</option>)}</select></label>
      <label>Semester<select value={semesterFilter} onChange={(event) => setSemesterFilter(event.target.value)}><option value="all">All semesters</option>{semesters.map((semester) => <option key={semester} value={String(semester)}>Semester {semester}</option>)}</select></label>
      <label>Subject<select value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value)}><option value="all">All subjects</option>{availableSubjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}</select></label>
      <label>From<input type="date" value={dateFrom} max={dateTo || undefined} onChange={(event) => setDateFrom(event.target.value)} /></label>
      <label>To<input type="date" value={dateTo} min={dateFrom || undefined} onChange={(event) => setDateTo(event.target.value)} /></label>
    </div>

    <div className="attendance-stat-grid">
      <article className="attendance-stat-card is-highlight"><span>Overall attendance</span><strong>{markedRows.length ? `${attendanceRate}%` : "—"}</strong><small>{presentRows.length} present / {markedRows.length} marked</small></article>
      <article className="attendance-stat-card"><span>Students with present marks</span><strong>{studentsWithPresentMarks.size}</strong><small>Unique students in this filter</small></article>
      <article className="attendance-stat-card"><span>Students with absent marks</span><strong>{studentsWithAbsentMarks.size}</strong><small>Unique students in this filter</small></article>
      <article className="attendance-stat-card is-risk"><span>Below 75%</span><strong>{studentStats.length ? atRiskCount : "—"}</strong><small>Students at attendance risk</small></article>
      <article className="attendance-stat-card is-excellent"><span>Excellent attendance</span><strong>{studentStats.length ? excellentCount : "—"}</strong><small>Students at 90% or above</small></article>
    </div>

    {!attendanceRows.length ? <div className="attendance-empty-state"><CalendarDays size={24} /><strong>No attendance data yet</strong><span>Add attendance records to see analytics here. No sample figures are shown.</span></div>
      : !markedRows.length ? <div className="attendance-empty-state"><CalendarDays size={24} /><strong>No marked attendance in this selection</strong><span>Adjust the filters or add records with Present or Absent status.</span></div>
        : <>
          <div className="attendance-chart-grid">
            <article className="attendance-chart-card attendance-donut-card"><div className="attendance-chart-heading"><div><span className="eyebrow">RECORD BREAKDOWN</span><h3>Present vs. absent</h3></div></div>
              <div className="attendance-donut-layout"><div className="attendance-donut" role="img" aria-label={`${presentRows.length} present and ${absentRows.length} absent attendance records`}>
                <svg viewBox="0 0 128 128" aria-hidden="true"><circle className="attendance-donut-track" cx="64" cy="64" r="52" /><circle className="attendance-donut-present" cx="64" cy="64" r="52" strokeDasharray={`${presentArc} ${circumference}`} /><circle className="attendance-donut-absent" cx="64" cy="64" r="52" strokeDasharray={`${absentArc} ${circumference}`} strokeDashoffset={-presentArc} /></svg>
                <div><strong>{attendanceRate}%</strong><span>present</span></div>
              </div><div className="attendance-legend"><span><i className="is-present" />Present<strong>{presentRows.length}</strong></span><span><i className="is-absent" />Absent<strong>{absentRows.length}</strong></span><small>Based on marked attendance records</small></div></div>
            </article>

            <article className="attendance-chart-card"><div className="attendance-chart-heading"><div><span className="eyebrow">SUBJECT COMPARISON</span><h3>Attendance by subject</h3></div></div>
              {subjectStats.length ? <div className="attendance-subject-list">{subjectStats.map((subject) => <div className="attendance-subject-row" key={subject.id}><div><span title={subject.name}>{subject.name}</span><strong>{subject.rate}%</strong></div><div className="attendance-bar-track" role="progressbar" aria-label={`${subject.name} attendance`} aria-valuemin="0" aria-valuemax="100" aria-valuenow={subject.rate}><i style={{ width: `${subject.rate}%` }} /></div><small>{subject.present} present of {subject.total} marked</small></div>)}</div>
                : <div className="attendance-chart-empty">No subject-linked attendance records in this selection.</div>}
            </article>

            <article className="attendance-chart-card attendance-trend-card"><div className="attendance-chart-heading"><div><span className="eyebrow">RECENT HISTORY</span><h3>Monthly attendance trend</h3></div><span className="attendance-chart-unit">% present</span></div>
              {trendPoints.length ? <div className="attendance-trend-wrap"><svg viewBox="0 0 600 178" role="img" aria-label="Monthly attendance percentages from recorded attendance data" preserveAspectRatio="none">
                <defs><linearGradient id="attendanceTrendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#b99bdf" stopOpacity=".8" /><stop offset="100%" stopColor="#b99bdf" stopOpacity="0" /></linearGradient></defs>
                {[25,50,75,100].map((tick) => <g key={tick}><line x1="32" x2="574" y1={128 - tick * 1.05} y2={128 - tick * 1.05} /><text x="3" y={132 - tick * 1.05}>{tick}%</text></g>)}
                <path className="attendance-trend-area" d={`${trendPath} L ${trendPoints[trendPoints.length - 1].x} 138 L ${trendPoints[0].x} 138 Z`} />
                <path className="attendance-trend-line" d={trendPath} />
                {trendPoints.map((point) => <g key={point.month}><circle className="attendance-trend-point" cx={point.x} cy={point.y} r="4" /><title>{point.month}: {point.rate}% from {point.total} records</title><text className="attendance-month-label" x={point.x} y="164" textAnchor="middle">{new Intl.DateTimeFormat("en", { month: "short", year: "2-digit" }).format(new Date(`${point.month}-15T12:00:00`))}</text></g>)}
              </svg></div> : <div className="attendance-chart-empty">No dated attendance records in this selection.</div>}
            </article>

            <article className="attendance-chart-card attendance-students-card"><div className="attendance-chart-heading"><div><span className="eyebrow">INDIVIDUAL OVERVIEW</span><h3>Student attendance</h3></div><span className="attendance-chart-unit">{studentStats.length} students</span></div>
              {studentStats.length ? <div className="attendance-student-list">{studentStats.map((student) => <div className="attendance-student-row" key={student.id}><div className="attendance-student-meta"><span title={student.name}>{student.name}</span><strong className={student.rate < 75 ? "is-at-risk" : student.rate >= 90 ? "is-excellent" : ""}>{student.rate}%</strong></div><div className="attendance-bar-track" role="progressbar" aria-label={`${student.name} attendance`} aria-valuemin="0" aria-valuemax="100" aria-valuenow={student.rate}><i className={student.rate < 75 ? "is-at-risk" : student.rate >= 90 ? "is-excellent" : ""} style={{ width: `${student.rate}%` }} /></div><small>{student.present} present of {student.total} marked{student.rate < 75 ? " · At risk" : ""}</small></div>)}</div>
                : <div className="attendance-chart-empty">Student-level results need attendance rows linked to a student.</div>}
            </article>
          </div>
          <p className="attendance-data-note">Year is read from attendance dates. Semester filters are available when the linked subject records include a semester value. Students without attendance marks are not included in individual percentages.</p>
        </>}
  </section>;
}

function OverviewAcademicAnalytics({ records }) {
  const [chartLibrary, setChartLibrary] = useState(null);
  const [chartError, setChartError] = useState("");
  const students = records.student || [];
  const faculty = records.faculty || [];
  const departments = records.DEPARTMENT || [];
  const courses = records.COURSE || [];
  const enrollments = records.enrollment || [];
  const attendanceRows = records.Attendance || [];
  const results = records.Result || [];
  const examsById = new Map((records.Examination || []).map((exam) => [String(exam.exam_id), exam]));
  const departmentRows = departments.map((department) => {
    const id = String(department.dept_id ?? "");
    return {
      id,
      name: department.dept_name || `Department ${id}`,
      students: students.filter((student) => String(student.dept_id ?? "") === id).length,
      faculty: faculty.filter((person) => String(person.dept_id ?? "") === id).length,
      courseIds: new Set(),
    };
  });
  const facultyById = new Map(faculty.map((person) => [String(person.faculty_id ?? ""), person]));
  const departmentByIdRow = new Map(departmentRows.map((department, index) => [String(departments[index].dept_id ?? ""), department]));
  const subjectRows = records.subjects || [];
  const assignedCourseIds = new Set();

  courses.forEach((course) => {
    const linkedDepartments = new Set();
    if (course.dept_id !== undefined && course.dept_id !== null) linkedDepartments.add(String(course.dept_id));
    subjectRows.filter((subject) => String(subject.course_id ?? "") === String(course.course_id ?? "")).forEach((subject) => {
      if (subject.dept_id !== undefined && subject.dept_id !== null) linkedDepartments.add(String(subject.dept_id));
      const linkedFaculty = facultyById.get(String(subject.faculty_id ?? ""));
      if (linkedFaculty?.dept_id !== undefined && linkedFaculty?.dept_id !== null) linkedDepartments.add(String(linkedFaculty.dept_id));
      if (subject.faculty_name) {
        const namedFaculty = faculty.find((person) => person.faculty_name === subject.faculty_name);
        if (namedFaculty?.dept_id !== undefined && namedFaculty?.dept_id !== null) linkedDepartments.add(String(namedFaculty.dept_id));
      }
    });
    if (course.INSTRUCTOR_NAME) {
      const namedFaculty = faculty.find((person) => person.faculty_name === course.INSTRUCTOR_NAME);
      if (namedFaculty?.dept_id !== undefined && namedFaculty?.dept_id !== null) linkedDepartments.add(String(namedFaculty.dept_id));
    }
    linkedDepartments.forEach((id) => {
      const department = departmentByIdRow.get(id);
      if (department) {
        department.courseIds.add(String(course.course_id));
        assignedCourseIds.add(String(course.course_id));
      }
    });
  });

  const studentDistribution = departmentRows.filter((department) => department.students > 0);
  const linkedStudentCount = studentDistribution.reduce((total, department) => total + department.students, 0);
  const courseDistribution = departmentRows.map((department) => ({ name: department.name, courses: department.courseIds.size }));
  const datedEnrollments = enrollments.filter((row) => /^\d{4}-(0[1-9]|1[0-2])(?:-\d{2})?(?:$|T)/.test(String(row.applying_date || "")));
  const enrollmentByMonth = [...datedEnrollments.reduce((map, row) => {
    const month = row.applying_date.slice(0, 7);
    map.set(month, (map.get(month) || 0) + 1);
    return map;
  }, new Map())].sort(([first], [second]) => first.localeCompare(second))
    .map(([month, count]) => ({
      month,
      label: new Intl.DateTimeFormat("en", { month: "short", year: "2-digit" }).format(new Date(`${month}-15T12:00:00`)),
      enrollments: count,
    }));
  const useEnrollmentDemonstration = enrollmentByMonth.length < 6;
  const enrollmentTrend = useEnrollmentDemonstration
    ? demonstrationEnrollmentCounts.map((count, index) => {
      const monthDate = new Date();
      monthDate.setDate(1);
      monthDate.setMonth(monthDate.getMonth() - (demonstrationEnrollmentCounts.length - index - 1));
      const month = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, "0")}`;
      return {
        month,
        label: new Intl.DateTimeFormat("en", { month: "short", year: "2-digit" })
          .format(new Date(monthDate.getFullYear(), monthDate.getMonth(), 15, 12)),
        enrollments: count,
      };
    })
    : enrollmentByMonth;

  const scores = results.flatMap((result) => {
    const exam = examsById.get(String(result.exam_id ?? ""));
    if (result.marks_obtained === null || result.marks_obtained === undefined || String(result.marks_obtained).trim() === "") return [];
    const marks = Number(result.marks_obtained);
    const maxMarks = Number(result.max_marks || exam?.total_marks);
    if (!Number.isFinite(marks)) return [];
    if (Number.isFinite(maxMarks) && maxMarks > 0) return [Math.max(0, Math.min(100, marks / maxMarks * 100))];
    return marks >= 0 && marks <= 100 ? [marks] : [];
  }).concat(subjectRows.flatMap((subject) => {
    if (subject.marks === null || subject.marks === undefined || String(subject.marks).trim() === "") return [];
    const marks = Number(subject.marks);
    return Number.isFinite(marks) && marks >= 0 && marks <= 100 ? [marks] : [];
  }));
  const attendanceCounts = attendanceRows.reduce((counts, row) => {
    const status = String(row.status || "").trim().toLowerCase();
    if (status === "present") counts.present += 1;
    if (status === "absent") counts.absent += 1;
    return counts;
  }, { present: 0, absent: 0 });
  const markedAttendance = attendanceCounts.present + attendanceCounts.absent;
  const scoreBins = [
    { range: "0–49", min: 0, max: 50, records: 0 },
    { range: "50–59", min: 50, max: 60, records: 0 },
    { range: "60–69", min: 60, max: 70, records: 0 },
    { range: "70–79", min: 70, max: 80, records: 0 },
    { range: "80–89", min: 80, max: 90, records: 0 },
    { range: "90–100", min: 90, max: 101, records: 0 },
  ];
  scores.forEach((score) => {
    const bin = scoreBins.find((item) => score >= item.min && score < item.max);
    if (bin) bin.records += 1;
  });

  const unassignedCourses = Math.max(0, courses.length - assignedCourseIds.size);
  const chartColors = ["#6D45A6", "#A78BCE", "#E8DCC8", "#241735", "#E9DDF5", "#8B69B5", "#4D346F"];
  useEffect(() => {
    let active = true;
    import("recharts").then((library) => {
      if (active) setChartLibrary(library);
    }).catch((error) => {
      if (active) setChartError(error instanceof Error ? error.message : String(error));
    });
    return () => { active = false; };
  }, []);

  if (chartError) return <section className="analytics-dashboard" aria-label="Academic analytics"><div className="analytics-chart-load-error" role="alert">Analytics charts could not load: {chartError}</div></section>;
  if (!chartLibrary) return <section className="analytics-dashboard" aria-label="Academic analytics"><div className="analytics-chart-loading" role="status">Loading interactive analytics…</div></section>;
  const { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } = chartLibrary;

  return <section className="analytics-dashboard" aria-label="Academic analytics">
    <div className="analytics-section-heading">
      <div><span className="eyebrow">INSTITUTIONAL INTELLIGENCE</span><h2>Academic performance, at a glance</h2></div>
      <span className="analytics-live-tag"><i /> Live records</span>
    </div>
    <div className="analytics-chart-grid analytics-primary-grid">
      <article className="analytics-chart-card analytics-donut-card">
        <div className="analytics-chart-heading"><div><span>STUDENT MIX</span><h3>Students by department</h3></div><span className="analytics-chart-total">{linkedStudentCount} linked</span></div>
        {studentDistribution.length ? <div className="analytics-donut-layout">
          <div className="analytics-chart-wrap analytics-donut-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={studentDistribution} dataKey="students" nameKey="name" innerRadius="62%" outerRadius="84%" paddingAngle={3} stroke="#241735" strokeWidth={3} animationDuration={750}>
                  {studentDistribution.map((department, index) => <Cell key={department.id} fill={chartColors[index % chartColors.length]} />)}
                </Pie>
                <Tooltip content={<AnalyticsTooltip />} formatter={(value, name) => [`${value} students (${linkedStudentCount ? Math.round(value / linkedStudentCount * 100) : 0}%)`, name]} />
                <Legend verticalAlign="bottom" height={44} content={<DepartmentLegend />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="analytics-donut-center"><strong>{linkedStudentCount}</strong><span>students</span></div>
          </div>
          <p className="analytics-chart-note">{students.length - linkedStudentCount > 0 ? `${students.length - linkedStudentCount} student${students.length - linkedStudentCount === 1 ? "" : "s"} not linked to a department` : "All student records are department-linked"}</p>
        </div> : <div className="analytics-empty">Department-linked student records will appear here.</div>}
      </article>
      <article className="analytics-chart-card analytics-department-chart">
        <div className="analytics-chart-heading"><div><span>DEPARTMENT COMPARISON</span><h3>Students and faculty</h3></div><span className="analytics-chart-total">{departments.length} departments</span></div>
        {departmentRows.length ? <div className="analytics-chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={departmentRows} margin={{ top: 10, right: 12, bottom: 8, left: -12 }} barGap={5}>
              <CartesianGrid stroke="#A78BCE33" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "#E9DDF5", fontSize: 11 }} axisLine={{ stroke: "#A78BCE66" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: "#A78BCE", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<AnalyticsTooltip />} />
              <Legend verticalAlign="top" height={30} iconType="circle" formatter={(value) => <span className="analytics-legend-label">{value}</span>} />
              <Bar dataKey="students" name="Students" fill="#6D45A6" radius={[5, 5, 0, 0]} animationDuration={700} />
              <Bar dataKey="faculty" name="Faculty" fill="#A78BCE" radius={[5, 5, 0, 0]} animationDuration={850} />
            </BarChart>
          </ResponsiveContainer>
        </div> : <div className="analytics-empty">Add department records to compare student and faculty counts.</div>}
        <span className="analytics-axis-caption">People by department</span>
      </article>
    </div>

    <div className="analytics-chart-grid analytics-secondary-grid">
      <article className="analytics-chart-card">
        <div className="analytics-chart-heading"><div><span>ENROLLMENT ACTIVITY</span><h3>Enrollment over time</h3></div><span className="analytics-chart-total">{useEnrollmentDemonstration ? "Illustrative · 8 months" : `${datedEnrollments.length} dated records`}</span></div>
        <div className="analytics-chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={enrollmentTrend} margin={{ top: 12, right: 14, bottom: 6, left: -12 }}>
              <CartesianGrid stroke="#A78BCE33" vertical={false} />
              <XAxis dataKey="label" tick={{ fill: "#E9DDF5", fontSize: 11 }} axisLine={{ stroke: "#A78BCE66" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: "#A78BCE", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<AnalyticsTooltip />} />
              <Line type="monotone" dataKey="enrollments" name="Enrollments" stroke="#E8DCC8" strokeWidth={3} dot={{ fill: "#A78BCE", stroke: "#241735", strokeWidth: 2, r: 4 }} activeDot={{ r: 6, fill: "#E8DCC8" }} animationDuration={800} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <span className="analytics-axis-caption">{useEnrollmentDemonstration ? "Illustrative monthly enrollment trend" : "Recorded enrollments by month"}</span>
      </article>
      <article className="analytics-chart-card attendance-overview-card">
        <div className="analytics-chart-heading"><div><span>ATTENDANCE</span><h3>Attendance overview</h3></div><span className="analytics-chart-total">{markedAttendance} marked</span></div>
        {markedAttendance ? <div className="attendance-overview-content">
          <div className="attendance-overview-chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={[{ name: "Present", value: attendanceCounts.present }, { name: "Absent", value: attendanceCounts.absent }].filter((item) => item.value > 0)} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="88%" paddingAngle={4} stroke="#17141F" strokeWidth={3} animationDuration={700}>
                  <Cell fill="#A78BFA" />
                  <Cell fill="#C6A45C" />
                </Pie>
                <Tooltip content={<AnalyticsTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <strong>{Math.round(attendanceCounts.present / markedAttendance * 100)}%</strong>
          </div>
          <div className="attendance-overview-legend">
            <span><i />Present <b>{attendanceCounts.present}</b></span>
            <span><i />Absent <b>{attendanceCounts.absent}</b></span>
          </div>
        </div> : <div className="attendance-overview-content">
          <div className="attendance-overview-chart is-empty" role="img" aria-label="Attendance rate unavailable because there are no attendance records">
            <strong>—</strong><span>No rate yet</span>
          </div>
          <div className="attendance-overview-legend">
            <span><i />Present <b>{attendanceCounts.present}</b></span>
            <span><i />Absent <b>{attendanceCounts.absent}</b></span>
            <small>No attendance records yet</small>
          </div>
        </div>}
      </article>
    </div>

    <div className="analytics-chart-grid analytics-tertiary-grid">
      <article className="analytics-chart-card">
        <div className="analytics-chart-heading"><div><span>FACULTY COVERAGE</span><h3>Faculty by department</h3></div><span className="analytics-chart-total">{faculty.length} faculty</span></div>
        {departmentRows.length ? <div className="analytics-chart-wrap analytics-short-chart">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={departmentRows} dataKey="faculty" nameKey="name" innerRadius="58%" outerRadius="82%" paddingAngle={3} stroke="#241735" strokeWidth={3} animationDuration={700}>
                {departmentRows.map((department, index) => <Cell key={department.id} fill={chartColors[index % chartColors.length]} />)}
              </Pie>
              <Tooltip content={<AnalyticsTooltip />} formatter={(value, name) => [`${value} faculty`, name]} />
            </PieChart>
          </ResponsiveContainer>
        </div> : <div className="analytics-empty">Faculty distribution needs department records.</div>}
        <span className="analytics-axis-caption">Faculty members by department</span>
      </article>
      <article className="analytics-chart-card">
        <div className="analytics-chart-heading"><div><span>COURSE PORTFOLIO</span><h3>Courses offered by department</h3></div><span className="analytics-chart-total">{courses.length} courses</span></div>
        {departments.length ? <div className="analytics-chart-wrap analytics-short-chart">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={courseDistribution.filter((item) => item.courses > 0)} dataKey="courses" nameKey="name" innerRadius="58%" outerRadius="82%" paddingAngle={3} stroke="#241735" strokeWidth={3} animationDuration={750}>
                {courseDistribution.filter((item) => item.courses > 0).map((item, index) => <Cell key={item.name} fill={chartColors[index % chartColors.length]} />)}
              </Pie>
              <Tooltip content={<AnalyticsTooltip />} formatter={(value, name) => [`${value} courses`, name]} />
            </PieChart>
          </ResponsiveContainer>
        </div> : <div className="analytics-empty">Department records are needed to group courses.</div>}
        <span className="analytics-axis-caption">{unassignedCourses ? `${unassignedCourses} course${unassignedCourses === 1 ? "" : "s"} without a department link are not grouped` : "Courses linked through their faculty or subject records"}</span>
      </article>
      <article className="analytics-chart-card quick-insights-card">
        <div className="analytics-chart-heading"><div><span>QUICK INSIGHTS</span><h3>Campus snapshot</h3></div></div>
        <div className="quick-insight-list">
          <div><span>Student coverage</span><strong>{linkedStudentCount} / {students.length}</strong></div>
          <div><span>Faculty records</span><strong>{faculty.length}</strong></div>
          <div><span>Active courses</span><strong>{courses.length}</strong></div>
          <div><span>Assessment scores</span><strong>{scores.length}</strong></div>
          <div><span>Fee records</span><strong>{(records.fees || []).length}</strong></div>
          <div><span>Attendance rows</span><strong>{(records.Attendance || []).length}</strong></div>
        </div>
      </article>
    </div>
  </section>;
}

function AnalyticsTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return <div className="analytics-tooltip">
    {label && <strong>{label}</strong>}
    {payload.map((item) => <span key={item.dataKey}><i style={{ backgroundColor: item.color }} />{item.name}: <b>{item.value}</b></span>)}
  </div>;
}

function RecentActivityPanel({ records }) {
  const entries = [];
  (records.student || []).slice(-3).forEach((student) => entries.push({
    title: "New Student Enrolled",
    detail: student.name || `Student ${student.student_id ?? ""}`,
    date: student.joining_date || student.enrollment_date || student.created_at,
  }));
  (records.fees || []).slice(-3).forEach((fee) => entries.push({
    title: fee.fees_paid ? "Fee Payment Received" : "Fee Record Updated",
    detail: fee.student_name || `Student ${fee.student_id ?? ""}`,
    date: fee.payment_date,
  }));
  (records.Result || []).slice(-3).forEach((result) => entries.push({
    title: "Result Updated",
    detail: `${result.student_Fname || ""} ${result.student_Lname || ""}`.trim() || `Student ${result.student_id ?? ""}`,
    date: result.updated_at || result.result_date,
  }));
  (records.faculty || []).slice(-3).forEach((faculty) => entries.push({
    title: "New Faculty Added",
    detail: faculty.faculty_name || `Faculty ${faculty.faculty_id ?? ""}`,
    date: faculty.joining_date,
  }));
  const recentEntries = entries
    .filter((entry) => entry.detail)
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
    .slice(0, 4);

  return (
    <div className="overview-bottom-grid">
      <article className="reference-chart-card recent-records-card">
        <div className="reference-card-heading"><h3>Recent Activity</h3><span>Live campus records</span></div>
        {recentEntries.length ? <ul>
          {recentEntries.map((entry, index) => (
            <li key={`${entry.title}-${entry.detail}-${index}`}>
              <i className="recent-record-dot" />
              <div><strong>{entry.title}</strong><small>{entry.detail}</small></div>
              <time dateTime={entry.date || undefined}>{entry.date ? new Date(`${entry.date}T12:00:00`).toLocaleDateString("en", { day: "2-digit", month: "short" }) : "Recorded"}</time>
            </li>
          ))}
        </ul> : <div className="reference-chart-empty">Recent academic activity will appear when matching records are available.</div>}
      </article>
    </div>
  );
}

function DepartmentLegend({ payload }) {
  if (!payload?.length) return null;
  return <ul className="analytics-department-legend">
    {payload.map((item) => {
      const studentCount = item.payload?.students ?? item.payload?.payload?.students ?? 0;
      return <li key={item.value}><i style={{ backgroundColor: item.color }} /><span>{item.value}</span><b>{studentCount}</b></li>;
    })}
  </ul>;
}

function ModuleMarquee({ records, navigate }) {
  const modules = database;
  const lanes = [modules, [...modules].reverse()];
  return <section className="connected-modules" aria-labelledby="connected-modules-title">
    <div className="section-heading"><div><span className="eyebrow">ACADEMIC WORKSPACE</span><h2 id="connected-modules-title">14 Connected Academic Modules</h2></div><span className="modules-caption">A live view of every area in your campus workspace.</span></div>
    <div className="module-marquee">
      {lanes.map((lane, laneIndex) => <div className={`module-marquee-window lane-${laneIndex + 1}`} key={laneIndex} aria-label={`Academic modules row ${laneIndex + 1}`}>
        <div className="module-marquee-track">
          {[0, 1].map((copy) => <div className="module-marquee-group" key={copy} aria-hidden={copy === 1}>
            {lane.map((table, index) => {
              const Icon = dashboardNavIcons[table.key];
              return <button className={`module-marquee-card shade-${(index + laneIndex) % 4}`} type="button" key={table.key} tabIndex={copy ? -1 : undefined} disabled={Boolean(copy)} onClick={() => navigate(table.key)}>
                <span className="module-marquee-card-icon"><Icon size={20} aria-hidden="true" /></span>
                <span className="module-marquee-card-copy"><strong>{visibleTableName(table.label)}</strong><small>{(records[table.key] || []).length} records</small></span>
                {!copy && <span className="module-marquee-card-arrow" aria-hidden="true">↗</span>}
              </button>;
            })}
          </div>)}
        </div>
      </div>)}
    </div>
  </section>;
}

function Dashboard({ onLogout }) {
  const [records, setRecords] = useState({});
  const [today] = useState(() => new Date());
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeKey, setActiveKey] = useState(() => {
    const key = window.location.hash.slice(2) || "dashboard";
    return key === "dashboard" || database.some((table) => table.key === key) ? key : "not-found";
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalClosing, setModalClosing] = useState(false);
  const modalCloseTimer = useRef(null);
  const [editingId, setEditingId] = useState(null);
  const [viewOnly, setViewOnly] = useState(false);
  const [navigationOpen, setNavigationOpen] = useState(false);
  const dashboardLightRef = useRef(null);
  const [form, setForm] = useState({});
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const navigate = () => {
      const key = window.location.hash.slice(2) || "dashboard";
      setActiveKey(key === "dashboard" || database.some((table) => table.key === key) ? key : "not-found");
    };
    window.addEventListener("hashchange", navigate);
    loadRecords().then(setRecords).catch((error) => setLoadError(error.message)).finally(() => setLoading(false));
    return () => {
      window.removeEventListener("hashchange", navigate);
      window.clearTimeout(modalCloseTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!navigationOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setNavigationOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [navigationOpen]);

  function navigate(key, retainQuery = false) {
    window.location.hash = key === "dashboard" ? "" : `/${key}`;
    setActiveKey(key);
    if (!retainQuery) setQuery("");
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (window.matchMedia("(max-width: 760px)").matches) window.scrollTo({ top: 0, behavior });
    else document.querySelector(".main-area")?.scrollTo({ top: 0, behavior });
  }

  function trackDashboardLight(event) {
    const lightTarget = dashboardLightRef.current;
    if (!lightTarget) return;
    const bounds = lightTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100));
    const y = Math.max(0, Math.min(100, ((event.clientY - bounds.top) / bounds.height) * 100));
    lightTarget.style.setProperty("--dashboard-light-x", `${x}%`);
    lightTarget.style.setProperty("--dashboard-light-y", `${y}%`);
  }

  const activeTable = database.find((table) => table.key === activeKey);
  const currentRows = activeTable ? records[activeKey] || [] : [];
  const stats = useMemo(() => ({
    students: (records.student || []).length,
    departments: (records.DEPARTMENT || []).length,
    faculty: (records.faculty || []).length,
    courses: (records.COURSE || []).length,
  }), [records]);

  const filteredRows = currentRows.filter((row) =>
    activeTable.fields.some((field) =>
      String(row[field.name] ?? "").toLowerCase().includes(query.toLowerCase())
    )
  );

  function openAdd() {
    window.clearTimeout(modalCloseTimer.current);
    setEditingId(null);
    setViewOnly(false);
    setForm(emptyForm(activeTable));
    setModalClosing(false);
    setModalOpen(true);
  }

  function openEdit(row) {
    window.clearTimeout(modalCloseTimer.current);
    setEditingId(row[activeTable.pk]);
    setViewOnly(false);
    setForm({ ...emptyForm(activeTable), ...row });
    setModalClosing(false);
    setModalOpen(true);
  }

  function openView(row) {
    window.clearTimeout(modalCloseTimer.current);
    setEditingId(row[activeTable.pk]);
    setViewOnly(true);
    setForm({ ...emptyForm(activeTable), ...row });
    setModalClosing(false);
    setModalOpen(true);
  }

  function closeModal() {
    if (modalClosing) return;
    setModalClosing(true);
    modalCloseTimer.current = window.setTimeout(() => {
      setModalOpen(false);
      setModalClosing(false);
      modalCloseTimer.current = null;
    }, 180);
  }

  async function saveRecord(event) {
    event.preventDefault();
    const updated = { ...form };

    for (const field of activeTable.fields) {
      const value = updated[field.name];

      if (field.required && (value === "" || value === null || value === undefined)) {
        setNotice(`${visibleTableName(field.label)} is required.`);
        return;
      }

      if (field.type === "number" && value !== "" && !Number.isFinite(Number(value))) {
        setNotice(`${visibleTableName(field.label)} must be a valid number.`);
        return;
      }

      if (field.type === "number" && value !== "" &&
          field.min !== undefined && Number(value) < field.min) {
        setNotice(`${visibleTableName(field.label)} must be at least ${field.min}.`);
        return;
      }

      if (field.type === "fk" && value !== "" &&
          !(records[field.ref] || []).some((item) =>
            String(item[database.find((t) => t.key === field.ref).pk]) === String(value)
          )) {
        setNotice(`Please select an existing ${visibleTableName(field.label).toLowerCase()}.`);
        return;
      }

      if (field.type === "number" && value !== "") {
        updated[field.name] = Number(value);
      }
    }

    const duplicate = (records[activeKey] || []).some((row) =>
      String(row[activeTable.pk]) === String(updated[activeTable.pk]) &&
      String(row[activeTable.pk]) !== String(editingId)
    );

    if (duplicate) {
      setNotice(`${activeTable.pk} already exists. Please use a unique ID.`);
      return;
    }

    try {
      await saveRemoteRecord(activeKey, activeTable.pk, updated, editingId);
      setRecords((previous) => {
        const rows = previous[activeKey] || [];
        return { ...previous, [activeKey]: editingId === null ? [...rows, updated] : rows.map((row) =>
          String(row[activeTable.pk]) === String(editingId) ? updated : row) };
      });
      closeModal();
      setNotice(ENABLE_SEED_DATA ? "Saved in this browser (seed mode)." : "Record saved to the backend.");
    } catch (error) { setNotice(error.message); }
  }

  function deleteRecord(row) {
    const confirmed = window.confirm(
      `Delete this ${visibleTableName(activeTable.label).toLowerCase()} record?`
    );

    if (!confirmed) return;

    deleteRemoteRecord(activeKey, activeTable.pk, row[activeTable.pk]).then(() => {
      setRecords((previous) => ({ ...previous, [activeKey]: (previous[activeKey] || []).filter(
        (item) => String(item[activeTable.pk]) !== String(row[activeTable.pk])) }));
      setNotice("Record deleted.");
    }).catch((error) => setNotice(error.message));
  }

  function renderInput(field) {
    const common = {
      id: field.name,
      name: field.name,
      value: form[field.name] ?? "",
      required: Boolean(field.required),
      disabled: viewOnly,
      onChange: (event) => setForm((previous) => ({
        ...previous,
        [field.name]: field.type === "boolean"
          ? event.target.checked
          : event.target.value,
      })),
    };

    if (field.type === "fk") {
      const refTable = database.find((item) => item.key === field.ref);
      const options = records[field.ref] || [];

      return (
        <select {...common}>
          <option value="">Select {visibleTableName(field.label)}</option>
          {options.map((row) => {
            const nameField = refTable.fields.find((item) =>
              ["name", "dept_name", "faculty_name", "course_Name",
               "subject_name", "exam_name"].includes(item.name)
            );

            const title = nameField ? row[nameField.name] : row[refTable.pk];

            return (
              <option key={row[refTable.pk]} value={row[refTable.pk]}>
                {row[refTable.pk]}{title ? ` â€” ${title}` : ""}
              </option>
            );
          })}
        </select>
      );
    }

    if (field.type === "select") {
      return (
        <select {...common}>
          <option value="">Select {visibleTableName(field.label)}</option>
          {field.options.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      );
    }

    if (field.type === "boolean") {
      return (
        <label className="check-control">
          <input
            {...common}
            type="checkbox"
            checked={Boolean(form[field.name])}
          />
          Yes
        </label>
      );
    }

    if (field.type === "textarea") {
      return <textarea {...common} rows="3" />;
    }

    return (
      <input
        {...common}
        type={field.type}
        min={field.min}
        step={field.step}
      />
    );
  }

  if (loading) return <main className="status-screen" role="status">Loading student recordsâ€¦</main>;
  if (activeKey === "not-found") return <main className="status-screen"><div><span className="eyebrow">404 Â· PAGE NOT FOUND</span><h1>We couldnâ€™t find that page.</h1><p>The address may be incorrect or the module may have moved.</p><div className="status-actions"><button className="primary-button" onClick={() => navigate("dashboard")}>Go to dashboard</button><button className="secondary-button" onClick={() => window.history.back()}>Go back</button></div></div></main>;
  if (loadError) return <main className="status-screen"><div><span className="eyebrow">DATA CONNECTION</span><h1>Records are unavailable</h1><p>{loadError}</p><div className="status-actions"><button className="primary-button" onClick={() => { setLoading(true); setLoadError(""); loadRecords().then(setRecords).catch((error) => setLoadError(error.message)).finally(() => setLoading(false)); }}>Try again</button><button className="secondary-button" onClick={() => navigate("dashboard")}>Dashboard</button></div></div></main>;

  return (
    <div className={`app-shell${sidebarCollapsed ? " sidebar-collapsed" : ""}`} onPointerMove={trackDashboardLight}>
      <div className={`drawer-layer${navigationOpen ? " is-open" : ""}`}>
        <button className="drawer-scrim" type="button" aria-label="Close navigation menu" tabIndex={navigationOpen ? 0 : -1} onClick={() => setNavigationOpen(false)} />
        <aside className="dashboard-drawer" id="dashboard-navigation" aria-label="Dashboard navigation">
          <div className="drawer-brand">
            <span className="drawer-brand-mark" aria-hidden="true"><GraduationCap size={23} /></span>
            <span><strong>Student Management System</strong><small>ACADEMIC WORKSPACE</small></span>
          </div>
          <span className="drawer-section-label">WORKSPACE</span>
          <nav className="drawer-nav">
            <button className={`drawer-item${activeKey === "dashboard" ? " is-active" : ""}`} type="button" style={{ "--item-delay": "0ms" }} onClick={() => { navigate("dashboard"); setNavigationOpen(false); }}>
              <LayoutDashboard size={19} aria-hidden="true" /><span>Dashboard</span>
            </button>
            <span className="drawer-section-label drawer-tables-label">DATABASE TABLES</span>
            {database.map((table, index) => {
              const Icon = dashboardNavIcons[table.key];
              return (
                <button className={`drawer-item${activeKey === table.key ? " is-active" : ""}`} type="button" key={table.key} style={{ "--item-delay": `${(index + 1) * 24}ms` }} onClick={() => { navigate(table.key); setNavigationOpen(false); }}>
                  <Icon size={19} aria-hidden="true" /><span>{visibleTableName(table.label)}</span><small>{(records[table.key] || []).length}</small>
                </button>
              );
            })}
          </nav>
          <div className="drawer-footer">
            <span className="drawer-status"><i />{ENABLE_SEED_DATA ? "Seed data mode" : "Backend mode"}</span>
            <button className="drawer-logout" type="button" onClick={() => { setNavigationOpen(false); onLogout(); }}><LogOut size={18} aria-hidden="true" /><span>Log out</span></button>
          </div>
        </aside>
      </div>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-leading">
            <button className={`menu-toggle${navigationOpen ? " is-open" : ""}`} type="button" aria-label={window.matchMedia("(max-width: 760px)").matches
              ? navigationOpen ? "Close navigation menu" : "Open navigation menu"
              : sidebarCollapsed ? "Expand navigation menu" : "Collapse navigation menu"} aria-expanded={window.matchMedia("(max-width: 760px)").matches ? navigationOpen : !sidebarCollapsed} aria-controls="dashboard-navigation" onClick={() => {
              if (window.matchMedia("(max-width: 760px)").matches) setNavigationOpen((open) => !open);
              else setSidebarCollapsed((collapsed) => !collapsed);
            }}>
              <span className="hamburger-glyph" aria-hidden="true"><Menu size={23} strokeWidth={2} /></span>
              <span className="close-glyph" aria-hidden="true"><X size={23} strokeWidth={2} /></span>
            </button>
            <div className="topbar-title" key={activeKey}>
            <span className="dashboard-header-mark" aria-hidden="true"><GraduationCap size={23} strokeWidth={1.8} /></span>
            <div>
            <span className="eyebrow">ACADEMIC ADMINISTRATION</span>
            <h1>{activeTable ? visibleTableName(activeTable.label) : "DASHBOARD"}</h1>
            </div>
            </div>
          </div>

          <div className="topbar-right">
            {activeKey === "dashboard" && <form className="dashboard-search" role="search" onSubmit={(event) => { event.preventDefault(); navigate("student", true); }}>
              <input aria-label="Search student records" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search students" />
              <button type="submit" aria-label="Open matching student records"><Search size={15} aria-hidden="true" /></button>
            </form>}
            <button className="notification-button" type="button" aria-label="Notifications">
              <Bell size={16} aria-hidden="true" />
              <span aria-hidden="true" />
            </button>
            <button className="dashboard-logout" onClick={onLogout}>Log out</button>
          </div>
        </header>

        {activeKey === "dashboard" ? (
          <section className="content overview-content" key={activeKey} ref={dashboardLightRef}>
            <div className="dashboard-page-heading">
              <time dateTime={today.toISOString().slice(0, 10)}>{new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(today)}</time>
            </div>

            <div className="stats-grid analytics-stat-grid">
              <button className="stat-card analytics-stat-card tone-student" type="button" onClick={() => navigate("student")} aria-label={`View ${stats.students} student records`}>
                <span className="stat-icon sage" aria-hidden="true"><Users size={25} strokeWidth={1.8} /></span><span className="stat-label">TOTAL STUDENTS</span><strong><AnimatedNumber value={stats.students} /></strong><small>Registered student profiles</small>
              </button>
              <button className="stat-card analytics-stat-card tone-departments" type="button" onClick={() => navigate("DEPARTMENT")} aria-label={`View ${stats.departments} department records`}>
                <span className="stat-icon sand" aria-hidden="true"><Building2 size={25} strokeWidth={1.8} /></span><span className="stat-label">TOTAL DEPARTMENTS</span><strong><AnimatedNumber value={stats.departments} /></strong><small>Academic departments</small>
              </button>
              <button className="stat-card analytics-stat-card tone-faculty" type="button" onClick={() => navigate("faculty")} aria-label={`View ${stats.faculty} faculty records`}>
                <span className="stat-icon lilac" aria-hidden="true"><BriefcaseBusiness size={25} strokeWidth={1.8} /></span><span className="stat-label">FACULTY MEMBERS</span><strong><AnimatedNumber value={stats.faculty} /></strong><small>Faculty profiles</small>
              </button>
              <button className="stat-card analytics-stat-card tone-courses" type="button" onClick={() => navigate("COURSE")} aria-label={`View ${stats.courses} course records`}>
                <span className="stat-icon blue" aria-hidden="true"><BookOpen size={25} strokeWidth={1.8} /></span><span className="stat-label">TOTAL COURSES</span><strong><AnimatedNumber value={stats.courses} /></strong><small>Available courses</small>
              </button>
            </div>

            <OverviewAcademicAnalytics records={records} />
            <RecentActivityPanel records={records} />
            <ModuleMarquee records={records} navigate={navigate} />
          </section>
        ) : (
          <section className="content" key={activeKey} ref={dashboardLightRef}>
            <div className="table-toolbar">
              <div>
                <span className="eyebrow">DATABASE TABLE</span>
                <h2>{visibleTableName(activeTable.label)} records</h2>
                <p>Review and manage {visibleTableName(activeTable.label).toLowerCase()} information using the fields configured for this section.</p>
              </div>

              <button className="primary-button add-record-button" onClick={openAdd} title={`Add ${visibleTableName(activeTable.label).replace(/s$/, "")}`} aria-label={`Add ${visibleTableName(activeTable.label).replace(/s$/, "")}`}>
                <Plus size={19} aria-hidden="true" />
              </button>
            </div>

            {activeKey === "Attendance" && <AttendanceAnalytics attendanceRows={records.Attendance || []} students={records.student || []} subjects={records.subjects || []} />}

            <div className="data-panel">
              <div className="data-panel-top">
                <div>
                  <strong>{currentRows.length} records</strong>
                  <span> / {visibleTableName(activeTable.key)}</span>
                </div>

                <input
                  className="search-input"
                  placeholder={`Search ${visibleTableName(activeTable.label).toLowerCase()}...`}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>

              {filteredRows.length === 0 ? (
                <div className="empty-state">
                  <h3>
                    {query ? "No matching records" : "No records added yet"}
                  </h3>
                  <p>
                    {query
                      ? "Try another search term."
                      : `Add your first ${visibleTableName(activeTable.label).toLowerCase()} record to get started.`}
                  </p>
                  {!query && (
                    <button className="secondary-button" onClick={openAdd}>
                      Add First Record
                    </button>
                  )}
                </div>
              ) : (
                <div className={`table-scroll${activeKey === "student" ? " student-table-scroll" : ""}`}>
                  <table className={activeKey === "student" ? "student-record-table" : undefined}>
                    <thead>
                      <tr>
                        {activeTable.fields.map((field) => (
                          <th key={field.name}>{visibleTableName(field.label)}</th>
                        ))}
                        <th className="actions-heading">Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredRows.map((row, index) => (
                        <tr key={`${row[activeTable.pk]}-${index}`}>
                          {activeTable.fields.map((field) => (
                            <td key={field.name} data-label={visibleTableName(field.label)}>
                              {/status|fees_paid/i.test(field.name)
                                ? <StatusBadge value={displayValue(field, row[field.name], records)} />
                                : displayValue(field, row[field.name], records)}
                            </td>
                          ))}
                          <td className={activeKey === "student" ? "student-actions-cell" : undefined} data-label="Actions">
                            <div className="row-actions">
                              <button type="button" title="View record" aria-label="View record" onClick={() => openView(row)}><Eye size={16} /></button>
                              <button type="button" title="Edit record" aria-label="Edit record" onClick={() => openEdit(row)}><Pencil size={16} /></button>
                              <button
                                type="button"
                                className="delete-action"
                                title="Delete record"
                                aria-label="Delete record"
                                onClick={() => deleteRecord(row)}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <p className="table-footnote">
              {ENABLE_SEED_DATA ? "Seed mode changes are stored in this browser only." : "Changes are sent to the configured backend API."}
            </p>
          </section>
        )}
      </main>

      {notice && (
        <div className="toast" onClick={() => setNotice("")}>
          {notice}
          <button type="button" aria-label="Close" onClick={() => setNotice("")}>&times;</button>
        </div>
      )}

      {modalOpen && (
        <div
          className={`modal-backdrop${modalClosing ? " is-closing" : ""}`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <form className={`record-modal${modalClosing ? " is-closing" : ""}${viewOnly ? " record-details-modal" : ""}`} onSubmit={viewOnly ? (event) => event.preventDefault() : saveRecord}>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">
                  {viewOnly ? "RECORD DETAILS" : editingId === null ? "NEW ENTRY" : "UPDATE ENTRY"}
                </span>
                <h2>
                  {viewOnly ? "View" : editingId === null ? "Add" : "Edit"} {visibleTableName(activeTable.label)}
                </h2>
              </div>
              <button
                type="button"
                className="close-button"
                onClick={closeModal}
              ><X size={19} strokeWidth={2} aria-hidden="true" /></button>
            </div>

            <div className="form-grid">
              {activeTable.fields.map((field) => (
                <div
                  className={`form-field ${
                    field.type === "textarea" ? "wide-field" : ""
                  }`}
                  key={field.name}
                >
                  <label htmlFor={field.name}>
                    {visibleTableName(field.label)}
                    {field.required && <span> *</span>}
                  </label>
                  {renderInput(field)}
                  <small>{visibleTableName(field.name)}</small>
                </div>
              ))}
            </div>

            {!viewOnly && <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={closeModal}
              >
                Cancel
              </button>
              <button type="submit" className="primary-button">
                {editingId === null ? "Save record" : "Update record"}
              </button>
            </div>}
            {viewOnly && <div className="modal-actions"><button type="button" className="secondary-button" onClick={closeModal}>Close</button></div>}
          </form>
        </div>
      )}
    </div>
  );
}

function resolveRoute() {
  const path = window.location.pathname;
  if (path === "/" && window.location.hash.startsWith("#/")) {
    if (!hasSession()) {
      window.history.replaceState({}, "", "/login");
      return "/login";
    }
    const previousModuleUrl = window.location.hash;
    window.history.replaceState({}, "", `/dashboard${previousModuleUrl}`);
    return "/dashboard";
  }
  if (path === "/" || path === "/login") return path;
  if (path === "/dashboard" || path.startsWith("/dashboard/")) {
    if (!hasSession()) {
      window.history.replaceState({}, "", "/login");
      return "/login";
    }
    if (path !== "/dashboard" && !window.location.hash) {
      const moduleKey = path.slice("/dashboard/".length);
      window.history.replaceState({}, "", `/dashboard#/${moduleKey}`);
    }
    return "/dashboard";
  }
  return "/not-found";
}

function App() {
  const [route, setRoute] = useState(resolveRoute);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    refreshSession().finally(() => { setRoute(resolveRoute()); setAuthReady(true); });
    const syncRoute = () => setRoute(resolveRoute());
    window.addEventListener("popstate", syncRoute);
    return () => window.removeEventListener("popstate", syncRoute);
  }, []);

  function navigate(path, replace = false) {
    if (path.startsWith("/dashboard") && !hasSession()) path = "/login";
    if (replace) window.history.replaceState({}, "", path);
    else window.history.pushState({}, "", path);
    setRoute(path.startsWith("/dashboard") ? "/dashboard" : path);
    window.scrollTo(0, 0);
  }

  const login = useCallback(async (credential) => {
    await googleLogin(credential);
    navigate("/dashboard", true);
  }, []);

  async function logout() {
    try { await logoutRequest(); } catch { clearSession(); }
    navigate("/", true);
  }

  if (!authReady) return <main className="status-screen" aria-live="polite"><div><p>Restoring your session...</p></div></main>;
  if (route === "/dashboard") return <Dashboard onLogout={logout} />;
  if (route === "/login") return <LoginPage onLogin={login} onNavigate={navigate} />;
  if (route === "/not-found") return <main className="status-screen"><div><span className="eyebrow">404 Â· PAGE NOT FOUND</span><h1>We couldnâ€™t find that page.</h1><p>Try returning home to continue exploring ScholarDesk.</p><div className="status-actions"><button className="primary-button" onClick={() => navigate("/")}>Back to home</button><button className="secondary-button" onClick={() => window.history.back()}>Go back</button></div></div></main>;
  return <LandingPage onNavigate={navigate} />;
}

export default App;
