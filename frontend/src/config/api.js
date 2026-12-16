export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
export const API_TIMEOUT_MS = Number(import.meta.env.VITE_API_TIMEOUT_MS || 10000);
export const ENABLE_SEED_DATA = import.meta.env.VITE_ENABLE_SEED_DATA === "true";
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

export const API_ENDPOINTS = {
  DEPARTMENT: "departments", student: "students", faculty: "faculty",
  COURSE: "courses", subjects: "subjects", CLASSROOM: "classrooms",
  enrollment: "enrollments", fees: "fees", Examination: "examinations",
  Result: "results", Library: "library", Attendance: "attendance",
  Assignment: "assignments", Hostel: "hostels",
};
