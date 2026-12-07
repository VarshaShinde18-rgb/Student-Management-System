import { useEffect, useMemo, useState } from "react";
import "./App.css";

const database = [
  {
    key: "DEPARTMENT", label: "Departments", icon: "🏛️", pk: "dept_id",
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
    key: "student", label: "Students", icon: "🎓", pk: "student_id",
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
    key: "faculty", label: "Faculty", icon: "👨‍🏫", pk: "faculty_id",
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
    key: "COURSE", label: "Courses", icon: "📚", pk: "course_id",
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
    key: "subjects", label: "Subjects", icon: "📖", pk: "subject_id",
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
    key: "CLASSROOM", label: "Classrooms", icon: "🏫", pk: "CLASS_ID",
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
    key: "enrollment", label: "Enrollment", icon: "📝", pk: "enrollment_id",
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
    key: "fees", label: "Fees", icon: "💳", pk: "fees_id",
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
    key: "Examination", label: "Examinations", icon: "📋", pk: "exam_id",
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
    key: "Result", label: "Results", icon: "🏆", pk: "result_id",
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
    key: "Library", label: "Library", icon: "📕", pk: "issue_id",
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
    key: "Attendance", label: "Attendance", icon: "📅", pk: "attendance_id",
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
    key: "Assignment", label: "Assignments", icon: "📝", pk: "assignment_id",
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
    key: "Hostel", label: "Hostel", icon: "🏠", pk: "hostel_id",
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

const STORAGE_KEY = "sms_frontend_records_v1";

function emptyForm(table) {
  return Object.fromEntries(
    table.fields.map((field) => [
      field.name,
      field.default ?? (field.type === "boolean" ? false : ""),
    ])
  );
}

function displayValue(field, value, records) {
  if (value === null || value === undefined || value === "") return "—";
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
      ? `${value} · ${linked[nameField.name]}`
      : value;
  }

  return String(value);
}

function App() {
  const [records, setRecords] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  });

  const [activeKey, setActiveKey] = useState("dashboard");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({});
  const [notice, setNotice] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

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
    setEditingId(null);
    setForm(emptyForm(activeTable));
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditingId(row[activeTable.pk]);
    setForm({ ...emptyForm(activeTable), ...row });
    setModalOpen(true);
  }

  function saveRecord(event) {
    event.preventDefault();
    const updated = { ...form };

    for (const field of activeTable.fields) {
      const value = updated[field.name];

      if (field.required && (value === "" || value === null || value === undefined)) {
        setNotice(`${field.label} is required.`);
        return;
      }

      if (field.type === "number" && value !== "" && !Number.isFinite(Number(value))) {
        setNotice(`${field.label} must be a valid number.`);
        return;
      }

      if (field.type === "number" && value !== "" &&
          field.min !== undefined && Number(value) < field.min) {
        setNotice(`${field.label} must be at least ${field.min}.`);
        return;
      }

      if (field.type === "fk" && value !== "" &&
          !(records[field.ref] || []).some((item) =>
            String(item[database.find((t) => t.key === field.ref).pk]) === String(value)
          )) {
        setNotice(`Please select an existing ${field.label.toLowerCase()}.`);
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

    setRecords((previous) => {
      const rows = previous[activeKey] || [];
      const nextRows = editingId === null
        ? [...rows, updated]
        : rows.map((row) =>
            String(row[activeTable.pk]) === String(editingId) ? updated : row
          );

      return { ...previous, [activeKey]: nextRows };
    });

    setModalOpen(false);
    setNotice(editingId === null
      ? "Record added successfully."
      : "Record updated successfully."
    );
  }

  function deleteRecord(row) {
    const confirmed = window.confirm(
      `Delete this ${activeTable.label.toLowerCase()} record?`
    );

    if (!confirmed) return;

    setRecords((previous) => ({
      ...previous,
      [activeKey]: (previous[activeKey] || []).filter(
        (item) => String(item[activeTable.pk]) !== String(row[activeTable.pk])
      ),
    }));

    setNotice("Record deleted.");
  }

  function renderInput(field) {
    const common = {
      id: field.name,
      name: field.name,
      value: form[field.name] ?? "",
      required: Boolean(field.required),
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
          <option value="">Select {field.label}</option>
          {options.map((row) => {
            const nameField = refTable.fields.find((item) =>
              ["name", "dept_name", "faculty_name", "course_Name",
               "subject_name", "exam_name"].includes(item.name)
            );

            const title = nameField ? row[nameField.name] : row[refTable.pk];

            return (
              <option key={row[refTable.pk]} value={row[refTable.pk]}>
                {row[refTable.pk]}{title ? ` — ${title}` : ""}
              </option>
            );
          })}
        </select>
      );
    }

    if (field.type === "select") {
      return (
        <select {...common}>
          <option value="">Select {field.label}</option>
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

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">S</div>
          <div>
            <strong>ScholarDesk</strong>
            <span>STUDENT MANAGEMENT</span>
          </div>
        </div>

        <div className="side-caption">WORKSPACE</div>

        <button
          className={`nav-item ${activeKey === "dashboard" ? "active" : ""}`}
          onClick={() => {
            setActiveKey("dashboard");
            setQuery("");
          }}
        >
          <span>⌂</span> Dashboard
        </button>

        <div className="side-caption tables-caption">DATABASE TABLES</div>

        <nav className="nav-list">
          {database.map((table) => (
            <button
              key={table.key}
              className={`nav-item ${activeKey === table.key ? "active" : ""}`}
              onClick={() => {
                setActiveKey(table.key);
                setQuery("");
              }}
            >
              <span>{table.icon}</span>
              {table.label}
              <small>{(records[table.key] || []).length}</small>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <span className="status-dot" /> Frontend preview <span>v1.0</span>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="eyebrow">ACADEMIC ADMINISTRATION</span>
            <h1>{activeTable ? activeTable.label : "Overview"}</h1>
          </div>

          <div className="topbar-right">
            <span className="date-chip">SMS · MySQL project</span>
            <div className="avatar">A</div>
          </div>
        </header>

        {activeKey === "dashboard" ? (
          <section className="content">
            <div className="welcome-panel">
              <div>
                <span className="eyebrow">STUDENT MANAGEMENT SYSTEM</span>
                <h2>Everything in one place.</h2>
                <p>
                  Manage students, departments, academics and campus records
                  from one workspace.
                </p>
              </div>
              <div className="welcome-symbol">✦</div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <span className="stat-icon sage">♙</span>
                <span className="stat-label">TOTAL STUDENTS</span>
                <strong>{stats.students}</strong>
                <small>Student records</small>
              </div>

              <div className="stat-card">
                <span className="stat-icon sand">▦</span>
                <span className="stat-label">DEPARTMENTS</span>
                <strong>{stats.departments}</strong>
                <small>Department records</small>
              </div>

              <div className="stat-card">
                <span className="stat-icon lilac">♧</span>
                <span className="stat-label">FACULTY MEMBERS</span>
                <strong>{stats.faculty}</strong>
                <small>Faculty records</small>
              </div>

              <div className="stat-card">
                <span className="stat-icon blue">▤</span>
                <span className="stat-label">TOTAL COURSES</span>
                <strong>{stats.courses}</strong>
                <small>Course records</small>
              </div>
            </div>

            <div className="section-heading">
              <div>
                <span className="eyebrow">YOUR DATABASE</span>
                <h2>Manage your records</h2>
              </div>
              <span className="table-count">14 tables</span>
            </div>

            <div className="module-grid">
              {database.map((table) => (
                <button
                  className="module-card"
                  key={table.key}
                  onClick={() => {
                    setActiveKey(table.key);
                    setQuery("");
                  }}
                >
                  <span className="module-icon">{table.icon}</span>
                  <span className="module-name">{table.label}</span>
                  <span className="module-meta">
                    {(records[table.key] || []).length} records <b>→</b>
                  </span>
                </button>
              ))}
            </div>

            <div className="notice-panel">
              <strong>Local preview mode</strong>
              <span>
                Records entered here are saved in this browser using localStorage.
                This frontend is not connected to your MySQL database yet.
              </span>
            </div>
          </section>
        ) : (
          <section className="content">
            <div className="table-toolbar">
              <div>
                <span className="eyebrow">DATABASE TABLE</span>
                <h2>{activeTable.label} records</h2>
                <p>Manage records using the columns defined in your SQL table.</p>
              </div>

              <button className="primary-button" onClick={openAdd}>
                ＋ Add {activeTable.label.replace(/s$/, "")}
              </button>
            </div>

            <div className="data-panel">
              <div className="data-panel-top">
                <div>
                  <strong>{currentRows.length} records</strong>
                  <span> · {activeTable.key}</span>
                </div>

                <input
                  className="search-input"
                  placeholder={`Search ${activeTable.label.toLowerCase()}...`}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>

              {filteredRows.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">▤</div>
                  <h3>
                    {query ? "No matching records" : "No records added yet"}
                  </h3>
                  <p>
                    {query
                      ? "Try another search term."
                      : `Add your first ${activeTable.label.toLowerCase()} record to get started.`}
                  </p>
                  {!query && (
                    <button className="secondary-button" onClick={openAdd}>
                      ＋ Add first record
                    </button>
                  )}
                </div>
              ) : (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        {activeTable.fields.map((field) => (
                          <th key={field.name}>{field.label}</th>
                        ))}
                        <th className="actions-heading">ACTIONS</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredRows.map((row, index) => (
                        <tr key={`${row[activeTable.pk]}-${index}`}>
                          {activeTable.fields.map((field) => (
                            <td key={field.name}>
                              {displayValue(field, row[field.name], records)}
                            </td>
                          ))}
                          <td>
                            <div className="row-actions">
                              <button onClick={() => openEdit(row)}>Edit</button>
                              <button
                                className="delete-action"
                                onClick={() => deleteRecord(row)}
                              >
                                Delete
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
              Changes are stored locally in this browser. MySQL/API integration
              will be a separate step.
            </p>
          </section>
        )}
      </main>

      {notice && (
        <div className="toast" onClick={() => setNotice("")}>
          {notice}
          <button aria-label="Close">×</button>
        </div>
      )}

      {modalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModalOpen(false);
          }}
        >
          <form className="record-modal" onSubmit={saveRecord}>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">
                  {editingId === null ? "NEW ENTRY" : "UPDATE ENTRY"}
                </span>
                <h2>
                  {editingId === null ? "Add" : "Edit"} {activeTable.label}
                </h2>
              </div>
              <button
                type="button"
                className="close-button"
                onClick={() => setModalOpen(false)}
              >
                ×
              </button>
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
                    {field.label}
                    {field.required && <span> *</span>}
                  </label>
                  {renderInput(field)}
                  <small>{field.name}</small>
                </div>
              ))}
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="primary-button">
                {editingId === null ? "Save record" : "Update record"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;