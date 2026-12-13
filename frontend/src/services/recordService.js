import { API_ENDPOINTS, ENABLE_SEED_DATA } from "../config/api.js";
import { seedData } from "../data/seedData.js";
import { request } from "./apiClient.js";

const STORAGE_KEY = "sms_frontend_records_v1";
const SEED_VERSION_KEY = `${STORAGE_KEY}_seed_version`;
const SEED_DATA_VERSION = "academic-records-v1";
const SEEDED_TABLES = {
  DEPARTMENT: { primaryKey: "dept_id", identityKey: "dept_name", stableIds: ["1"] },
  student: { primaryKey: "student_id", identityKey: "email", stableIds: ["1001", "1002"] },
  faculty: { primaryKey: "faculty_id", identityKey: "email", stableIds: ["201"] },
};
const readLocal = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; }
};
const writeLocal = (records) => localStorage.setItem(STORAGE_KEY, JSON.stringify(records));

function nextAvailableId(rows, primaryKey, seedId) {
  const usedIds = new Set(rows.map((row) => String(row[primaryKey])));
  const numericIds = rows.map((row) => Number(row[primaryKey])).filter(Number.isSafeInteger);
  let candidate = Math.max(Number(seedId), ...numericIds) + 1;
  while (usedIds.has(String(candidate))) candidate += 1;
  return candidate;
}

function mergeSeedRows(localRows, table, departmentIds = new Map()) {
  const { primaryKey, identityKey, stableIds } = SEEDED_TABLES[table];
  const rows = Array.isArray(localRows) ? [...localRows] : [];
  const idMap = new Map();
  const normalize = (value) => String(value ?? "").trim().toLowerCase();

  (seedData[table] || []).forEach((seed) => {
    const identity = normalize(seed[identityKey]);
    const match = rows.find((row) => identity && normalize(row[identityKey]) === identity)
      || (stableIds.includes(String(seed[primaryKey]))
        ? rows.find((row) => String(row[primaryKey]) === String(seed[primaryKey]))
        : null);

    if (match) {
      idMap.set(String(seed[primaryKey]), match[primaryKey]);
      return;
    }

    const record = { ...seed };
    if (departmentIds.has(String(record.dept_id))) record.dept_id = departmentIds.get(String(record.dept_id));
    if (rows.some((row) => String(row[primaryKey]) === String(record[primaryKey]))) {
      record[primaryKey] = nextAvailableId(rows, primaryKey, record[primaryKey]);
    }
    rows.push(record);
    idMap.set(String(seed[primaryKey]), record[primaryKey]);
  });

  return { rows, idMap };
}

function ensureSeedData() {
  const records = readLocal();
  if (localStorage.getItem(SEED_VERSION_KEY) === SEED_DATA_VERSION) return records;

  const departments = mergeSeedRows(records.DEPARTMENT, "DEPARTMENT");
  const students = mergeSeedRows(records.student, "student", departments.idMap);
  const faculty = mergeSeedRows(records.faculty, "faculty", departments.idMap);
  const seededDepartmentIds = new Set([...departments.idMap.values()].map(String));
  const studentCounts = new Map();
  const facultyCounts = new Map();

  students.rows.forEach((student) => {
    const id = String(student.dept_id ?? "");
    studentCounts.set(id, (studentCounts.get(id) || 0) + 1);
  });
  faculty.rows.forEach((person) => {
    const id = String(person.dept_id ?? "");
    facultyCounts.set(id, (facultyCounts.get(id) || 0) + 1);
  });

  records.DEPARTMENT = departments.rows.map((department) => {
    if (!seededDepartmentIds.has(String(department.dept_id))) return department;
    const id = String(department.dept_id);
    return {
      ...department,
      total_students: studentCounts.get(id) || 0,
      total_faculty: facultyCounts.get(id) || 0,
    };
  });
  records.student = students.rows;
  records.faculty = faculty.rows;
  writeLocal(records);
  localStorage.setItem(SEED_VERSION_KEY, SEED_DATA_VERSION);
  return records;
}

export async function loadRecords() {
  if (ENABLE_SEED_DATA) return { ...seedData, ...ensureSeedData() };
  const result = {};
  await Promise.all(Object.entries(API_ENDPOINTS).map(async ([key, endpoint]) => {
    const data = await request(endpoint);
    result[key] = Array.isArray(data) ? data : data?.data || [];
  }));
  return result;
}

export async function saveRecord(table, pk, record, previousId = null) {
  if (ENABLE_SEED_DATA) {
    const records = { ...seedData, ...ensureSeedData() };
    const rows = records[table] || [];
    records[table] = previousId === null ? [...rows, record]
      : rows.map((row) => String(row[pk]) === String(previousId) ? record : row);
    writeLocal(records);
    return records[table];
  }
  const endpoint = API_ENDPOINTS[table];
  await request(previousId === null ? endpoint : `${endpoint}/${encodeURIComponent(previousId)}`, {
    method: previousId === null ? "POST" : "PUT", body: record,
  });
}

export async function removeRecord(table, pk, id) {
  if (ENABLE_SEED_DATA) {
    const records = { ...seedData, ...ensureSeedData() };
    records[table] = (records[table] || []).filter((row) => String(row[pk]) !== String(id));
    writeLocal(records);
    return;
  }
  await request(`${API_ENDPOINTS[table]}/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export { ENABLE_SEED_DATA };
