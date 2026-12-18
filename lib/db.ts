import { DatabaseSync } from "node:sqlite";
import path from "path";
import fs from "fs";
import bcrypt from "bcryptjs";

// On Vercel the project folder is read-only, so the database lives in /tmp.
// It is filled from demo/seed.sql and resets when the server restarts.
const onVercel = !!process.env.VERCEL;
const dbPath = onVercel ? "/tmp/hr.db" : path.join(process.cwd(), "hr.db");
const freshDemo = onVercel && !fs.existsSync(dbPath);
const db = new DatabaseSync(dbPath);
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");

db.exec(`
CREATE TABLE IF NOT EXISTS company_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  company_name TEXT NOT NULL DEFAULT 'HR Portal',
  logo_data TEXT,
  accent_color TEXT NOT NULL DEFAULT '#10b981'
);

CREATE TABLE IF NOT EXISTS departments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  manager_employee_id INTEGER,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'worker')),
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS employees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  job_title TEXT,
  department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  pay_type TEXT NOT NULL DEFAULT 'salary' CHECK (pay_type IN ('salary', 'hourly')),
  pay_rate REAL NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  start_date TEXT,
  photo_data TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS pay_stubs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  period_start TEXT NOT NULL,
  period_end TEXT NOT NULL,
  gross_pay REAL NOT NULL,
  deductions REAL NOT NULL DEFAULT 0,
  net_pay REAL NOT NULL,
  notes TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS leave_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  leave_type TEXT NOT NULL DEFAULT 'vacation' CHECK (leave_type IN ('vacation', 'sick', 'unpaid', 'other')),
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS attendance (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  date TEXT NOT NULL,
  clock_in TEXT,
  clock_out TEXT,
  hours REAL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  review_period TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  strengths TEXT,
  improvements TEXT,
  reviewer_name TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_data TEXT NOT NULL,
  uploaded_by TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  author TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  due_date TEXT,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'in_progress', 'completed')),
  assigned_by TEXT,
  accepted_at TEXT,
  started_at TEXT,
  completed_at TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS task_comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  author_role TEXT NOT NULL CHECK (author_role IN ('admin', 'worker')),
  message TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS task_checklist_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0,
  position INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS clients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  contact_person TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  notes TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'completed', 'cancelled')),
  start_date TEXT,
  end_date TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS project_assignments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  UNIQUE(project_id, employee_id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT,
  link TEXT,
  read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);
`);

if (freshDemo) {
  const seedFile = path.join(process.cwd(), "demo", "seed.sql");
  if (fs.existsSync(seedFile)) {
    db.exec("PRAGMA foreign_keys = OFF");
    db.exec("BEGIN");
    db.exec(fs.readFileSync(seedFile, "utf8"));
    db.exec("COMMIT");
    db.exec("PRAGMA foreign_keys = ON");
  }
}

// Seed company settings (singleton row)
const settingsExist = db.prepare("SELECT id FROM company_settings WHERE id = 1").get();
if (!settingsExist) {
  db.prepare(
    "INSERT INTO company_settings (id, company_name, accent_color) VALUES (1, 'HR Portal', '#10b981')"
  ).run();
}

// Seed a default admin account on first run so there's always a way in.
const adminExists = db
  .prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1")
  .get();

if (!adminExists) {
  const hash = bcrypt.hashSync("admin123", 10);
  db.prepare(
    "INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'admin')"
  ).run("admin@company.com", hash);
}

// Seed a demo worker account + sample data.
const demoWorkerExists = db
  .prepare("SELECT id FROM users WHERE email = ?")
  .get("mitarbeiter@company.com");

if (!demoWorkerExists) {
  let deptId = (
    db.prepare("SELECT id FROM departments WHERE name = ?").get("Vertrieb") as
      | { id: number }
      | undefined
  )?.id;

  if (!deptId) {
    const deptResult = db.prepare("INSERT INTO departments (name) VALUES (?)").run("Vertrieb");
    deptId = Number(deptResult.lastInsertRowid);
  }

  const hash = bcrypt.hashSync("mitarbeiter123", 10);
  const userResult = db
    .prepare("INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'worker')")
    .run("mitarbeiter@company.com", hash);

  const empResult = db
    .prepare(
      `INSERT INTO employees (user_id, full_name, job_title, department_id, pay_type, pay_rate, start_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(userResult.lastInsertRowid, "Max Mustermann", "Sachbearbeiter", deptId, "hourly", 16, "2025-03-01");

  const employeeId = empResult.lastInsertRowid;

  db.prepare(
    `INSERT INTO pay_stubs (employee_id, period_start, period_end, gross_pay, deductions, net_pay, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(employeeId, "2026-07-01", "2026-07-31", 2200, 380, 1820, "Reguläre Abrechnung");

  db.prepare(
    "INSERT INTO announcements (title, body, author) VALUES (?, ?, ?)"
  ).run(
    "Willkommen im neuen Mitarbeiterportal",
    "Ab sofort können alle Aufgaben, Gehaltsabrechnungen und Urlaubsanträge hier zentral verwaltet werden.",
    "Personalabteilung"
  );

  const taskResult = db
    .prepare(
      `INSERT INTO tasks (employee_id, title, description, priority, assigned_by)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(
      employeeId,
      "Kundenangebot für Weber AG erstellen",
      "Angebot auf Basis der Anfrage vom Montag erstellen und zur Prüfung vorlegen.",
      "high",
      "admin"
    );
  db.prepare(
    "INSERT INTO task_checklist_items (task_id, text, position) VALUES (?, ?, 0), (?, ?, 1), (?, ?, 2)"
  ).run(
    taskResult.lastInsertRowid, "Anforderungen klären",
    taskResult.lastInsertRowid, "Preise kalkulieren",
    taskResult.lastInsertRowid, "Angebot versenden"
  );

  db.prepare(
    "INSERT INTO notifications (user_id, title, body, link) VALUES (?, ?, ?, ?)"
  ).run(userResult.lastInsertRowid, "Neue Aufgabe zugewiesen", "Kundenangebot für Weber AG erstellen", "/worker/tasks");
}

export default db;
