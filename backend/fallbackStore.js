const express = require('express');
const fs = require('fs');
const path = require('path');
const auth = require('./middleware/auth');

const DATA_DIR = path.join(__dirname, 'data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

const today = new Date().toISOString().split('T')[0];
const year = new Date().getFullYear();

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

function createInitialData() {
  return {
    classes: [
      { id: 1, name: 'Grade 1', class_name: 'Grade 1', numeric_value: 1, numeric_name: 1, description: 'Primary Level 1' },
      { id: 2, name: 'Grade 2', class_name: 'Grade 2', numeric_value: 2, numeric_name: 2, description: 'Primary Level 2' },
      { id: 3, name: 'Grade 3', class_name: 'Grade 3', numeric_value: 3, numeric_name: 3, description: 'Primary Level 3' },
      { id: 4, name: 'Grade 4', class_name: 'Grade 4', numeric_value: 4, numeric_name: 4, description: 'Intermediate Level 4' },
      { id: 5, name: 'Grade 5', class_name: 'Grade 5', numeric_value: 5, numeric_name: 5, description: 'Intermediate Level 5' },
      { id: 6, name: 'Grade 6', class_name: 'Grade 6', numeric_value: 6, numeric_name: 6, description: 'Senior Primary Level 6' },
    ],
    sections: [
      { id: 1, class_id: 1, name: 'A', section_name: 'A', capacity: 40 },
      { id: 2, class_id: 1, name: 'B', section_name: 'B', capacity: 40 },
      { id: 3, class_id: 2, name: 'A', section_name: 'A', capacity: 40 },
      { id: 4, class_id: 2, name: 'B', section_name: 'B', capacity: 40 },
      { id: 5, class_id: 3, name: 'A', section_name: 'A', capacity: 40 },
      { id: 6, class_id: 4, name: 'A', section_name: 'A', capacity: 40 },
      { id: 7, class_id: 5, name: 'A', section_name: 'A', capacity: 40 },
      { id: 8, class_id: 6, name: 'A', section_name: 'A', capacity: 40 },
    ],
    parents: [
      { id: 1, first_name: 'Xasan', last_name: 'Yuusuf', relation: 'Father', phone: '+252 61 5100001', email: 'xasan@dugsi.edu.so', address: 'Hodan, Mogadishu', occupation: 'Ganacsade', user_id: 3, username: 'parent1', account_status: 'active', created_at: daysAgo(90) },
      { id: 2, first_name: 'Xaliimo', last_name: 'Warsame', relation: 'Mother', phone: '+252 61 5100002', email: 'xaliimo@dugsi.edu.so', address: 'Wadajir, Mogadishu', occupation: 'Macallimad', user_id: null, username: null, account_status: null, created_at: daysAgo(80) },
      { id: 3, first_name: 'Cabdullaahi', last_name: 'Geeddi', relation: 'Father', phone: '+252 61 5100003', email: 'cabdullaahi@dugsi.edu.so', address: 'Yaqshiid, Mogadishu', occupation: 'Injineer', user_id: null, username: null, account_status: null, created_at: daysAgo(60) },
      { id: 4, first_name: 'Maryan', last_name: 'Cumar', relation: 'Guardian', phone: '+252 61 5100004', email: 'maryan@dugsi.edu.so', address: 'Hawlwadag, Mogadishu', occupation: 'Kalkaaliye', user_id: null, username: null, account_status: null, created_at: daysAgo(45) },
    ],
    teachers: [
      { id: 1, employee_id: 'EMP-001', first_name: 'Maxamed', last_name: 'Cali', gender: 'Male', dob: '1988-05-12', phone: '+252 61 5200001', email: 'maxamed@dugsi.edu.so', address: 'Hodan, Mogadishu', qualification: 'M.Ed Mathematics', experience: 8, join_date: '2021-09-01', salary: 850, status: 'Active', user_id: 2 },
      { id: 2, employee_id: 'EMP-002', first_name: 'Safiyo', last_name: 'Axmed', gender: 'Female', dob: '1991-03-20', phone: '+252 61 5200002', email: 'safiyo@dugsi.edu.so', address: 'Karaan, Mogadishu', qualification: 'B.Sc Physics', experience: 5, join_date: '2022-09-01', salary: 750, status: 'Active', user_id: null },
      { id: 3, employee_id: 'EMP-003', first_name: 'Cismaan', last_name: 'Faarax', gender: 'Male', dob: '1986-11-04', phone: '+252 61 5200003', email: 'cismaan@dugsi.edu.so', address: 'Waberi, Mogadishu', qualification: 'B.A Arabic & Islamic', experience: 10, join_date: '2020-09-01', salary: 900, status: 'Active', user_id: null },
      { id: 4, employee_id: 'EMP-004', first_name: 'Naciimo', last_name: 'Maxamuud', gender: 'Female', dob: '1993-08-15', phone: '+252 61 5200004', email: 'naciimo@dugsi.edu.so', address: 'Dayniile, Mogadishu', qualification: 'B.A English Literature', experience: 4, join_date: '2023-09-01', salary: 700, status: 'Active', user_id: null },
    ],
    subjects: [
      { id: 1, subject_name: 'Xisaab (Mathematics)', subject_code: 'MATH101', class_id: 1, teacher_id: 1 },
      { id: 2, subject_name: 'Af-Soomaali', subject_code: 'SOM101', class_id: 1, teacher_id: 3 },
      { id: 3, subject_name: 'English', subject_code: 'ENG101', class_id: 1, teacher_id: 4 },
      { id: 4, subject_name: 'Saynis (Science)', subject_code: 'SCI101', class_id: 1, teacher_id: 2 },
      { id: 5, subject_name: 'Tarbiyo Islaami', subject_code: 'ISL101', class_id: 1, teacher_id: 3 },
      { id: 6, subject_name: 'Xisaab (Mathematics)', subject_code: 'MATH201', class_id: 2, teacher_id: 1 },
      { id: 7, subject_name: 'English', subject_code: 'ENG201', class_id: 2, teacher_id: 4 },
      { id: 8, subject_name: 'Saynis (Science)', subject_code: 'SCI201', class_id: 2, teacher_id: 2 },
    ],
    students: [
      { id: 1, admission_no: `ADM-${year}-001`, first_name: 'Cabdiraxmaan', last_name: 'Xasan', dob: '2014-04-12', gender: 'Male', blood_group: 'O+', class_id: 1, section_id: 1, parent_id: 1, email: 'cabdiraxmaan@student.dugsi.so', phone: '+252 61 5100001', address: 'Hodan, Mogadishu', admission_date: '2024-09-01', status: 'Active', created_at: daysAgo(30) },
      { id: 2, admission_no: `ADM-${year}-002`, first_name: 'Hodan', last_name: 'Xasan', dob: '2013-07-22', gender: 'Female', blood_group: 'A+', class_id: 2, section_id: 3, parent_id: 1, email: 'hodan@student.dugsi.so', phone: '+252 61 5100001', address: 'Hodan, Mogadishu', admission_date: '2024-09-01', status: 'Active', created_at: daysAgo(28) },
      { id: 3, admission_no: `ADM-${year}-003`, first_name: 'Khaalid', last_name: 'Faarax', dob: '2014-01-19', gender: 'Male', blood_group: 'B+', class_id: 1, section_id: 1, parent_id: 2, email: 'khaalid@student.dugsi.so', phone: '+252 61 5100002', address: 'Wadajir, Mogadishu', admission_date: '2024-09-02', status: 'Active', created_at: daysAgo(25) },
      { id: 4, admission_no: `ADM-${year}-004`, first_name: 'Fadumo', last_name: 'Cabdullaahi', dob: '2014-09-05', gender: 'Female', blood_group: 'AB+', class_id: 1, section_id: 2, parent_id: 3, email: 'fadumo@student.dugsi.so', phone: '+252 61 5100003', address: 'Yaqshiid, Mogadishu', admission_date: '2024-09-03', status: 'Active', created_at: daysAgo(20) },
      { id: 5, admission_no: `ADM-${year}-005`, first_name: 'Axmed', last_name: 'Jaamac', dob: '2012-11-30', gender: 'Male', blood_group: 'O-', class_id: 3, section_id: 5, parent_id: 4, email: 'axmed@student.dugsi.so', phone: '+252 61 5100004', address: 'Hawlwadag, Mogadishu', admission_date: '2024-09-05', status: 'Active', created_at: daysAgo(15) },
      { id: 6, admission_no: `ADM-${year}-006`, first_name: 'Yasmiin', last_name: 'Yuusuf', dob: '2011-02-14', gender: 'Female', blood_group: 'A-', class_id: 4, section_id: 6, parent_id: 2, email: 'yasmiin@student.dugsi.so', phone: '+252 61 5100002', address: 'Wadajir, Mogadishu', admission_date: '2024-09-06', status: 'Active', created_at: daysAgo(10) },
    ],
    attendance: [
      { id: 1, student_id: 1, class_id: 1, section_id: 1, date: today, status: 'Present', remarks: '' },
      { id: 2, student_id: 3, class_id: 1, section_id: 1, date: today, status: 'Present', remarks: '' },
      { id: 3, student_id: 4, class_id: 1, section_id: 2, date: today, status: 'Late', remarks: 'Traffic' },
      { id: 4, student_id: 2, class_id: 2, section_id: 3, date: today, status: 'Present', remarks: '' },
      { id: 5, student_id: 5, class_id: 3, section_id: 5, date: today, status: 'Absent', remarks: 'Sick' },
      { id: 6, student_id: 1, class_id: 1, section_id: 1, date: daysAgo(1), status: 'Present', remarks: '' },
      { id: 7, student_id: 3, class_id: 1, section_id: 1, date: daysAgo(1), status: 'Present', remarks: '' },
      { id: 8, student_id: 2, class_id: 2, section_id: 3, date: daysAgo(1), status: 'Present', remarks: '' },
    ],
    examinations: [
      { id: 1, exam_name: 'Mid-Term Exam 2026', name: 'Mid-Term Exam 2026', exam_type: 'Mid-Term', class_id: 1, start_date: daysAgo(10), end_date: daysAgo(5), status: 'Completed' },
      { id: 2, exam_name: 'Monthly Quiz - Grade 2', name: 'Monthly Quiz - Grade 2', exam_type: 'Monthly', class_id: 2, start_date: today, end_date: today, status: 'Ongoing' },
    ],
    exam_results: [
      { id: 1, exam_id: 1, student_id: 1, subject_id: 1, marks_obtained: 92, max_marks: 100, grade: 'A+' },
      { id: 2, exam_id: 1, student_id: 1, subject_id: 2, marks_obtained: 88, max_marks: 100, grade: 'A' },
      { id: 3, exam_id: 1, student_id: 1, subject_id: 3, marks_obtained: 85, max_marks: 100, grade: 'A' },
      { id: 4, exam_id: 1, student_id: 3, subject_id: 1, marks_obtained: 78, max_marks: 100, grade: 'B+' },
      { id: 5, exam_id: 1, student_id: 3, subject_id: 2, marks_obtained: 82, max_marks: 100, grade: 'A' },
      { id: 6, exam_id: 1, student_id: 4, subject_id: 1, marks_obtained: 95, max_marks: 100, grade: 'A+' },
      { id: 7, exam_id: 1, student_id: 4, subject_id: 3, marks_obtained: 90, max_marks: 100, grade: 'A+' },
    ],
    fee_types: [
      { id: 1, name: 'Monthly Tuition Fee', amount: 50, description: 'Standard monthly school fee' },
      { id: 2, name: 'Registration Fee', amount: 30, description: 'New student admission fee' },
      { id: 3, name: 'Exam Fee', amount: 15, description: 'Term examination fee' },
      { id: 4, name: 'School Bus', amount: 25, description: 'Monthly transport service' },
    ],
    fees: [
      { id: 1, receipt_no: `RCP-${year}-001`, student_id: 1, fee_type_id: 1, amount: 50, paid_amount: 50, status: 'Paid', due_date: daysAgo(5), paid_date: daysAgo(6), payment_method: 'Mobile', academic_year: '2026-2027', remarks: 'EVC Plus', created_at: daysAgo(15) },
      { id: 2, receipt_no: `RCP-${year}-002`, student_id: 2, fee_type_id: 1, amount: 50, paid_amount: 25, status: 'Partial', due_date: daysAgo(2), paid_date: daysAgo(2), payment_method: 'Cash', academic_year: '2026-2027', remarks: 'Half paid', created_at: daysAgo(12) },
      { id: 3, receipt_no: `RCP-${year}-003`, student_id: 3, fee_type_id: 1, amount: 50, paid_amount: 0, status: 'Overdue', due_date: daysAgo(3), paid_date: null, payment_method: 'Cash', academic_year: '2026-2027', remarks: '', created_at: daysAgo(10) },
      { id: 4, receipt_no: `RCP-${year}-004`, student_id: 4, fee_type_id: 3, amount: 15, paid_amount: 15, status: 'Paid', due_date: today, paid_date: today, payment_method: 'Bank', academic_year: '2026-2027', remarks: '', created_at: daysAgo(4) },
      { id: 5, receipt_no: `RCP-${year}-005`, student_id: 5, fee_type_id: 1, amount: 50, paid_amount: 0, status: 'Unpaid', due_date: daysAgo(-7), paid_date: null, payment_method: 'Cash', academic_year: '2026-2027', remarks: '', created_at: daysAgo(2) },
    ],
    timetable: [
      { id: 1, class_id: 1, section_id: 1, subject_id: 1, teacher_id: 1, day: 'Monday', start_time: '08:00', end_time: '08:45', room: '101' },
      { id: 2, class_id: 1, section_id: 1, subject_id: 2, teacher_id: 3, day: 'Monday', start_time: '09:00', end_time: '09:45', room: '101' },
      { id: 3, class_id: 1, section_id: 1, subject_id: 3, teacher_id: 4, day: 'Tuesday', start_time: '08:00', end_time: '08:45', room: '101' },
      { id: 4, class_id: 1, section_id: 1, subject_id: 4, teacher_id: 2, day: 'Wednesday', start_time: '08:00', end_time: '08:45', room: '102' },
      { id: 5, class_id: 1, section_id: 1, subject_id: 5, teacher_id: 3, day: 'Thursday', start_time: '09:00', end_time: '09:45', room: '101' },
    ],
    school_settings: {
      id: 1,
      school_name: 'Dugsi Academy',
      school_motto: 'Aqoon, Anshax & Horumar',
      phone: '+252 61 5000000',
      email: 'info@dugsiacademy.edu',
      address: 'Maka Al-Mukarama Road, Mogadishu, Somalia',
      currency: 'USD',
      currency_symbol: '$',
      logo_text: 'DA',
      attendance_pass_rate: 75,
    },
    academic_years: [
      { id: 1, name: '2024-2025', start_date: '2024-09-01', end_date: '2025-06-30', is_current: 0, status: 'closed', description: 'Completed Academic Year' },
      { id: 2, name: '2025-2026', start_date: '2025-09-01', end_date: '2026-06-30', is_current: 0, status: 'closed', description: 'Previous Academic Year' },
      { id: 3, name: '2026-2027', start_date: '2026-09-01', end_date: '2027-06-30', is_current: 1, status: 'active', description: 'Current Active Academic Year' },
    ],
    role_permissions: [
      { role: 'admin', module: 'students', can_view: 1, can_create: 1, can_edit: 1, can_delete: 1 },
      { role: 'admin', module: 'teachers', can_view: 1, can_create: 1, can_edit: 1, can_delete: 1 },
      { role: 'admin', module: 'classes', can_view: 1, can_create: 1, can_edit: 1, can_delete: 1 },
      { role: 'admin', module: 'attendance', can_view: 1, can_create: 1, can_edit: 1, can_delete: 1 },
      { role: 'admin', module: 'examinations', can_view: 1, can_create: 1, can_edit: 1, can_delete: 1 },
      { role: 'admin', module: 'fees', can_view: 1, can_create: 1, can_edit: 1, can_delete: 1 },
      { role: 'admin', module: 'parents', can_view: 1, can_create: 1, can_edit: 1, can_delete: 1 },
      { role: 'admin', module: 'timetable', can_view: 1, can_create: 1, can_edit: 1, can_delete: 1 },
      { role: 'admin', module: 'reports', can_view: 1, can_create: 1, can_edit: 1, can_delete: 1 },
      { role: 'admin', module: 'settings', can_view: 1, can_create: 1, can_edit: 1, can_delete: 1 },
      { role: 'teacher', module: 'students', can_view: 1, can_create: 0, can_edit: 0, can_delete: 0 },
      { role: 'teacher', module: 'teachers', can_view: 1, can_create: 0, can_edit: 0, can_delete: 0 },
      { role: 'teacher', module: 'classes', can_view: 1, can_create: 0, can_edit: 0, can_delete: 0 },
      { role: 'teacher', module: 'attendance', can_view: 1, can_create: 1, can_edit: 1, can_delete: 0 },
      { role: 'teacher', module: 'examinations', can_view: 1, can_create: 1, can_edit: 1, can_delete: 0 },
      { role: 'teacher', module: 'fees', can_view: 0, can_create: 0, can_edit: 0, can_delete: 0 },
      { role: 'teacher', module: 'parents', can_view: 1, can_create: 0, can_edit: 0, can_delete: 0 },
      { role: 'teacher', module: 'timetable', can_view: 1, can_create: 0, can_edit: 0, can_delete: 0 },
      { role: 'teacher', module: 'reports', can_view: 1, can_create: 0, can_edit: 0, can_delete: 0 },
      { role: 'teacher', module: 'settings', can_view: 0, can_create: 0, can_edit: 0, can_delete: 0 },
      { role: 'parent', module: 'students', can_view: 1, can_create: 0, can_edit: 0, can_delete: 0 },
      { role: 'parent', module: 'attendance', can_view: 1, can_create: 0, can_edit: 0, can_delete: 0 },
      { role: 'parent', module: 'examinations', can_view: 1, can_create: 0, can_edit: 0, can_delete: 0 },
      { role: 'parent', module: 'fees', can_view: 1, can_create: 0, can_edit: 0, can_delete: 0 },
      { role: 'parent', module: 'timetable', can_view: 1, can_create: 0, can_edit: 0, can_delete: 0 },
    ],
    notifications: [
      { id: 1, target_role: 'all', title: 'Sanad Dugsiyeedka 2026-2027', message: 'Ku soo dhawoow sanad dugsiyeedka cusub ee Dugsi Academy!', type: 'info', is_read: 0, created_by: 'admin', created_at: new Date().toISOString() },
      { id: 2, target_role: 'admin', title: 'Xasuusin Lacagaha', message: 'Waxaa jira arday lacagtoodu ka dib dhacday (Overdue). Fadlan hubi qaybta Fees.', type: 'warning', is_read: 0, created_by: 'System', created_at: daysAgo(1) },
    ],
    audit_logs: [
      { id: 1, user_id: 1, username: 'admin', role: 'admin', action: 'MIGRATION', entity_type: 'database', entity_id: '002', summary: 'Initialized strong database schema & enterprise tables', old_values: null, new_values: { version: '002' }, created_at: daysAgo(1) },
    ],
    backup_history: [],
    applied_migrations: [
      { version: '001', name: '001_initial_schema.sql', applied_at: daysAgo(2) },
      { version: '002', name: '002_enterprise_features.sql', applied_at: daysAgo(1) },
    ],
    users: [
      { id: 1, username: 'admin', password: '$2a$10$GfViJy2hBu0BIQS7rINaEOQWFpHp0Vs5bYqq1QklltEKHnSQFCk1O', full_name: 'Maamulka Guud (Admin)', email: 'admin@dugsiacademy.edu', role: 'admin', status: 'active', must_change_password: true },
      { id: 2, username: 'teacher1', password: '$2a$10$Z5hlnBhoY5vsZhZrDk8mxO6JTA8RoJLBBZZmte6BIFWimmYwPAoVu', full_name: 'Macallin Maxamed Cali', email: 'teacher1@dugsiacademy.edu', role: 'teacher', status: 'active', must_change_password: true },
      { id: 3, username: 'parent1', password: '$2a$10$f9YHnuZD08EhI8sKUzZ8ueJfvIWiJC7RHWDpGqPCx2vDQo.EcDoei', full_name: 'Waalid Xasan Yuusuf', email: 'parent1@dugsiacademy.edu', role: 'parent', status: 'active', must_change_password: true },
    ],
  };
}

function ensureEnterpriseCollections(store) {
  const defaults = createInitialData();
  const keys = ['users', 'school_settings', 'academic_years', 'role_permissions', 'notifications', 'audit_logs', 'backup_history', 'applied_migrations'];
  let changed = false;
  keys.forEach((k) => {
    if (!store[k] || (Array.isArray(defaults[k]) && Array.isArray(store[k]) && k === 'users' && store[k].length === 0)) {
      store[k] = defaults[k];
      changed = true;
    }
  });
  if (changed) saveStore(store);
  return store;
}

function appendAudit(store, req, action, entity_type, entity_id, summary, old_values = null, new_values = null) {
  if (!Array.isArray(store.audit_logs)) store.audit_logs = [];
  store.audit_logs.unshift({
    id: nextId(store.audit_logs),
    user_id: req.user?.id || 1,
    username: req.user?.username || 'admin',
    role: req.user?.role || 'admin',
    action,
    entity_type,
    entity_id: entity_id !== null && entity_id !== undefined ? String(entity_id) : null,
    summary,
    old_values,
    new_values,
    created_at: new Date().toISOString(),
  });
  if (store.audit_logs.length > 300) store.audit_logs.length = 300;
}

function loadStore() {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(STORE_FILE)) {
      const init = createInitialData();
      fs.writeFileSync(STORE_FILE, JSON.stringify(init, null, 2));
      return init;
    }
    return ensureEnterpriseCollections(JSON.parse(fs.readFileSync(STORE_FILE, 'utf8')));
  } catch {
    return createInitialData();
  }
}

function saveStore(store) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2));
  } catch (err) {
    console.warn('Could not persist local store:', err.message);
  }
}

function nextId(arr) {
  return arr.length > 0 ? Math.max(...arr.map(x => Number(x.id) || 0)) + 1 : 1;
}

function calcGrade(marks, maxMarks = 100) {
  const pct = maxMarks > 0 ? (Number(marks) / Number(maxMarks)) * 100 : 0;
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B+';
  if (pct >= 60) return 'B';
  if (pct >= 50) return 'C+';
  if (pct >= 40) return 'C';
  return 'F';
}

function enrichStudent(store, s) {
  const cls = store.classes.find(c => c.id == s.class_id);
  const sec = store.sections.find(x => x.id == s.section_id);
  const par = store.parents.find(p => p.id == s.parent_id);
  return {
    ...s,
    full_name: `${s.first_name} ${s.last_name}`,
    class_name: cls ? cls.class_name : '-',
    section_name: sec ? sec.section_name : '-',
    parent_first_name: par?.first_name || '',
    parent_last_name: par?.last_name || '',
    parent_name: par ? `${par.first_name} ${par.last_name}` : '',
    parent_phone: par?.phone || '',
    parent_relation: par?.relation || '',
  };
}

function createFallbackRouter() {
  const router = express.Router();
  const { enforcePermissionMiddleware } = require('./middleware/permissionCheck');
  const permCheck = enforcePermissionMiddleware(() => loadStore().role_permissions);

  // Only intercept when MySQL is NOT connected
  router.use((req, res, next) => {
    if (global.dbConnected) return next();
    if (req.path.startsWith('/auth') || req.path === '/health') return next();
    return auth(req, res, () => permCheck(req, res, () => handleFallback(req, res, next)));
  });

  function handleFallback(req, res, next) {
    const store = loadStore();
    const p = req.path;
    const m = req.method;

    // ─── DASHBOARD ─────────────────────────────────────────────────────────────
    if (p === '/dashboard/stats' && m === 'GET') {
      const totalCollected = store.fees.reduce((a, f) => a + Number(f.paid_amount || 0), 0);
      const totalFees = store.fees.reduce((a, f) => a + Number(f.amount || 0), 0);
      const todayRecs = store.attendance.filter(a => a.date === today);
      return res.json({
        success: true,
        totalStudents: store.students.length,
        totalTeachers: store.teachers.length,
        totalClasses: store.classes.length,
        totalFees: totalCollected,
        data: {
          totalStudents: store.students.length,
          totalTeachers: store.teachers.length,
          totalClasses: store.classes.length,
          totalParents: store.parents.length,
          totalFees,
          totalCollected,
          totalPending: Math.max(0, totalFees - totalCollected),
          todayAttendance: {
            present: todayRecs.filter(a => a.status === 'Present').length,
            absent: todayRecs.filter(a => a.status === 'Absent').length,
            total: todayRecs.length,
          },
        },
      });
    }

    if (p === '/dashboard/charts' && m === 'GET') {
      const maleCount = store.students.filter(s => s.gender === 'Male').length;
      const femaleCount = store.students.filter(s => s.gender === 'Female').length;
      const paidVal = store.fees.reduce((a, f) => a + Number(f.paid_amount || 0), 0);
      const pendingVal = store.fees.filter(f => f.status !== 'Overdue').reduce((a, f) => a + Math.max(0, Number(f.amount) - Number(f.paid_amount)), 0);
      const overdueVal = store.fees.filter(f => f.status === 'Overdue').reduce((a, f) => a + Math.max(0, Number(f.amount) - Number(f.paid_amount)), 0);

      return res.json({
        success: true,
        attendance: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => ({
          day,
          present: Math.max(1, store.students.length - (idx % 2)),
          absent: idx % 2,
        })),
        fees: [
          { name: 'Collected', value: paidVal || 100, color: '#10b981' },
          { name: 'Pending', value: pendingVal || 50, color: '#f59e0b' },
          { name: 'Overdue', value: overdueVal || 25, color: '#ef4444' },
        ],
        gender: [
          { name: 'Male', value: maleCount || 1, color: '#4f46e5' },
          { name: 'Female', value: femaleCount || 1, color: '#ec4899' },
        ],
        classes: store.classes.map(c => ({
          name: c.class_name,
          students: store.students.filter(s => s.class_id == c.id).length,
        })),
        recentStudents: store.students.slice(-5).reverse().map(s => {
          const e = enrichStudent(store, s);
          return { ...e, name: `${e.first_name} ${e.last_name}`, section: e.section_name };
        }),
        recentPayments: store.fees.slice(-5).reverse().map(f => {
          const st = store.students.find(x => x.id == f.student_id);
          const ft = store.fee_types.find(x => x.id == f.fee_type_id);
          return {
            id: f.id,
            student_name: st ? `${st.first_name} ${st.last_name}` : 'Student',
            type: ft ? ft.name : 'Tuition',
            amount: f.paid_amount || f.amount,
            method: f.payment_method,
            status: (f.status || 'unpaid').toLowerCase(),
            date: f.paid_date || f.created_at,
          };
        }),
      });
    }

    // ─── CLASSES & SECTIONS ────────────────────────────────────────────────────
    if (p === '/classes' && m === 'GET') {
      const data = store.classes.map(c => ({
        ...c,
        name: c.class_name,
        numeric_value: c.numeric_name,
        sections_count: store.sections.filter(s => s.class_id == c.id).length,
        section_count: store.sections.filter(s => s.class_id == c.id).length,
        students_count: store.students.filter(st => st.class_id == c.id).length,
        student_count: store.students.filter(st => st.class_id == c.id).length,
      }));
      return res.json({ success: true, data });
    }

    if (p === '/classes' && m === 'POST') {
      const name = req.body.class_name || req.body.name;
      const num = req.body.numeric_name || req.body.numeric_value;
      if (!name) return res.status(400).json({ success: false, message: 'Class name is required' });
      const cls = { id: nextId(store.classes), name, class_name: name, numeric_value: Number(num) || null, numeric_name: Number(num) || null, description: req.body.description || '' };
      store.classes.push(cls);
      if (Array.isArray(req.body.sections)) {
        req.body.sections.forEach(sec => {
          const sname = sec.section_name || sec.name || sec;
          if (sname) store.sections.push({ id: nextId(store.sections), class_id: cls.id, name: sname, section_name: sname, capacity: Number(sec.capacity) || 40 });
        });
      }
      saveStore(store);
      return res.status(201).json({ success: true, data: cls });
    }

    let match;
    if ((match = p.match(/^\/classes\/sections\/by-class\/(\d+)$/)) && m === 'GET') {
      const classId = Number(match[1]);
      const data = store.sections.filter(s => s.class_id === classId).map(s => ({ ...s, name: s.section_name }));
      return res.json({ success: true, data });
    }

    if ((match = p.match(/^\/classes\/sections\/(\d+)$/)) && m === 'PUT') {
      const sid = Number(match[1]);
      const sec = store.sections.find(s => s.id === sid);
      if (!sec) return res.status(404).json({ success: false, message: 'Section not found' });
      const newName = req.body.section_name || req.body.name;
      if (newName) { sec.section_name = newName; sec.name = newName; }
      if (req.body.capacity !== undefined) sec.capacity = Number(req.body.capacity);
      saveStore(store);
      return res.json({ success: true, data: sec });
    }

    if ((match = p.match(/^\/classes\/sections\/(\d+)$/)) && m === 'DELETE') {
      const sid = Number(match[1]);
      store.sections = store.sections.filter(s => s.id !== sid);
      saveStore(store);
      return res.json({ success: true, message: 'Section deleted' });
    }

    if ((match = p.match(/^\/classes\/(\d+)\/sections$/)) && m === 'GET') {
      const cid = Number(match[1]);
      const data = store.sections.filter(s => s.class_id === cid).map(s => ({
        ...s,
        student_count: store.students.filter(st => st.section_id === s.id).length,
      }));
      return res.json({ success: true, data });
    }

    if ((match = p.match(/^\/classes\/(\d+)\/sections$/)) && m === 'POST') {
      const cid = Number(match[1]);
      const sname = req.body.section_name || req.body.name;
      if (!sname) return res.status(400).json({ success: false, message: 'Section name required' });
      const sec = { id: nextId(store.sections), class_id: cid, name: sname, section_name: sname, capacity: Number(req.body.capacity) || 40 };
      store.sections.push(sec);
      saveStore(store);
      return res.status(201).json({ success: true, data: sec });
    }

    if ((match = p.match(/^\/classes\/(\d+)$/)) && m === 'PUT') {
      const cid = Number(match[1]);
      const cls = store.classes.find(c => c.id === cid);
      if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });
      const newName = req.body.class_name || req.body.name;
      if (newName) { cls.class_name = newName; cls.name = newName; }
      const newNum = req.body.numeric_name ?? req.body.numeric_value;
      if (newNum !== undefined) { cls.numeric_name = Number(newNum); cls.numeric_value = Number(newNum); }
      if (req.body.description !== undefined) cls.description = req.body.description;
      saveStore(store);
      return res.json({ success: true, data: cls });
    }

    if ((match = p.match(/^\/classes\/(\d+)$/)) && m === 'DELETE') {
      const cid = Number(match[1]);
      store.classes = store.classes.filter(c => c.id !== cid);
      store.sections = store.sections.filter(s => s.class_id !== cid);
      saveStore(store);
      return res.json({ success: true, message: 'Class deleted' });
    }

    // ─── STUDENTS ──────────────────────────────────────────────────────────────
    if (p === '/students' && m === 'GET') {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.max(1, parseInt(req.query.limit) || 10);
      const { search = '', class_id, section_id, status, gender } = req.query;
      let list = store.students.map(s => enrichStudent(store, s));
      if (search) {
        const q = search.toLowerCase();
        list = list.filter(s => `${s.first_name} ${s.last_name} ${s.admission_no} ${s.phone || ''}`.toLowerCase().includes(q));
      }
      if (class_id) list = list.filter(s => s.class_id == class_id);
      if (section_id) list = list.filter(s => s.section_id == section_id);
      if (status) list = list.filter(s => (s.status || '').toLowerCase() === status.toLowerCase());
      if (gender) list = list.filter(s => (s.gender || '').toLowerCase() === gender.toLowerCase());
      list.sort((a, b) => b.id - a.id);
      const total = list.length;
      const pages = Math.max(1, Math.ceil(total / limit));
      const sliced = list.slice((page - 1) * limit, page * limit);
      return res.json({ success: true, data: sliced, pagination: { total, page, pages, limit } });
    }

    if (p === '/students' && m === 'POST') {
      const id = nextId(store.students);
      const st = {
        id,
        admission_no: `ADM-${year}-${String(id).padStart(3, '0')}`,
        first_name: req.body.first_name || '',
        last_name: req.body.last_name || '',
        dob: req.body.dob || '',
        gender: req.body.gender || 'Male',
        blood_group: req.body.blood_group || '',
        class_id: req.body.class_id ? Number(req.body.class_id) : null,
        section_id: req.body.section_id ? Number(req.body.section_id) : null,
        parent_id: req.body.parent_id ? Number(req.body.parent_id) : null,
        email: req.body.email || '',
        phone: req.body.phone || '',
        address: req.body.address || '',
        admission_date: req.body.admission_date || today,
        status: req.body.status || 'Active',
        created_at: new Date().toISOString(),
      };
      store.students.push(st);
      saveStore(store);
      return res.status(201).json({ success: true, data: enrichStudent(store, st) });
    }

    if ((match = p.match(/^\/students\/(\d+)$/)) && m === 'GET') {
      const sid = Number(match[1]);
      const st = store.students.find(s => s.id === sid);
      if (!st) return res.status(404).json({ success: false, message: 'Student not found' });
      const attRecs = store.attendance.filter(a => a.student_id === sid);
      const attSummary = {
        present: attRecs.filter(a => a.status === 'Present').length,
        absent: attRecs.filter(a => a.status === 'Absent').length,
        late: attRecs.filter(a => a.status === 'Late').length,
        total: attRecs.length,
      };
      const recentResults = store.exam_results.filter(r => r.student_id === sid).map(r => {
        const sub = store.subjects.find(x => x.id == r.subject_id);
        const ex = store.examinations.find(x => x.id == r.exam_id);
        return { ...r, subject_name: sub?.subject_name || 'Subject', exam_name: ex?.exam_name || 'Exam' };
      });
      return res.json({ success: true, data: { ...enrichStudent(store, st), attendance_summary: attSummary, recent_results: recentResults } });
    }

    if ((match = p.match(/^\/students\/(\d+)$/)) && m === 'PUT') {
      const sid = Number(match[1]);
      const idx = store.students.findIndex(s => s.id === sid);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Student not found' });
      store.students[idx] = { ...store.students[idx], ...req.body, id: sid };
      saveStore(store);
      return res.json({ success: true, data: enrichStudent(store, store.students[idx]) });
    }

    if ((match = p.match(/^\/students\/(\d+)$/)) && m === 'DELETE') {
      const sid = Number(match[1]);
      store.students = store.students.filter(s => s.id !== sid);
      saveStore(store);
      return res.json({ success: true, message: 'Student deleted' });
    }

    // ─── TEACHERS ──────────────────────────────────────────────────────────────
    if (p === '/teachers' && m === 'GET') {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.max(1, parseInt(req.query.limit) || 10);
      const { search = '', status } = req.query;
      let list = [...store.teachers];
      if (search) {
        const q = search.toLowerCase();
        list = list.filter(t => `${t.first_name} ${t.last_name} ${t.employee_id} ${t.phone || ''}`.toLowerCase().includes(q));
      }
      if (status) list = list.filter(t => (t.status || '').toLowerCase() === status.toLowerCase());
      list.sort((a, b) => b.id - a.id);
      const total = list.length;
      const pages = Math.max(1, Math.ceil(total / limit));
      return res.json({ success: true, data: list.slice((page - 1) * limit, page * limit), pagination: { total, page, pages, limit } });
    }

    if (p === '/teachers' && m === 'POST') {
      const id = nextId(store.teachers);
      const tc = {
        id,
        employee_id: `EMP-${String(id).padStart(3, '0')}`,
        first_name: req.body.first_name || '',
        last_name: req.body.last_name || '',
        gender: req.body.gender || 'Male',
        dob: req.body.dob || '',
        phone: req.body.phone || '',
        email: req.body.email || '',
        address: req.body.address || '',
        qualification: req.body.qualification || '',
        experience: Number(req.body.experience) || 0,
        join_date: req.body.join_date || today,
        salary: Number(req.body.salary) || 0,
        status: req.body.status || 'Active',
      };
      store.teachers.push(tc);
      saveStore(store);
      return res.status(201).json({ success: true, data: tc });
    }

    if ((match = p.match(/^\/teachers\/(\d+)$/)) && m === 'GET') {
      const tid = Number(match[1]);
      const tc = store.teachers.find(t => t.id === tid);
      if (!tc) return res.status(404).json({ success: false, message: 'Teacher not found' });
      const subjects = store.subjects.filter(s => s.teacher_id === tid).map(s => {
        const cls = store.classes.find(c => c.id == s.class_id);
        return { ...s, class_name: cls?.class_name || '' };
      });
      const timetable = store.timetable.filter(tt => tt.teacher_id === tid).map(tt => {
        const sub = store.subjects.find(s => s.id == tt.subject_id);
        const cls = store.classes.find(c => c.id == tt.class_id);
        return { ...tt, subject_name: sub?.subject_name || '', class_name: cls?.class_name || '' };
      });
      return res.json({ success: true, data: { ...tc, subjects, timetable } });
    }

    if ((match = p.match(/^\/teachers\/(\d+)$/)) && m === 'PUT') {
      const tid = Number(match[1]);
      const idx = store.teachers.findIndex(t => t.id === tid);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Teacher not found' });
      store.teachers[idx] = { ...store.teachers[idx], ...req.body, id: tid };
      saveStore(store);
      return res.json({ success: true, data: store.teachers[idx] });
    }

    if ((match = p.match(/^\/teachers\/(\d+)$/)) && m === 'DELETE') {
      const tid = Number(match[1]);
      store.teachers = store.teachers.filter(t => t.id !== tid);
      saveStore(store);
      return res.json({ success: true, message: 'Teacher deleted' });
    }

    // ─── ATTENDANCE ────────────────────────────────────────────────────────────
    if (p === '/attendance/today-stats' && m === 'GET') {
      const recs = store.attendance.filter(a => a.date === today);
      const present = recs.filter(a => a.status === 'Present').length;
      const absent = recs.filter(a => a.status === 'Absent').length;
      const late = recs.filter(a => a.status === 'Late').length;
      const not_marked = Math.max(0, store.students.length - recs.length);
      return res.json({ success: true, data: { present, absent, late, not_marked } });
    }

    if (p === '/attendance/report' && m === 'GET') {
      const { class_id, section_id, from_date, to_date } = req.query;
      let students = store.students;
      if (class_id) students = students.filter(s => s.class_id == class_id);
      if (section_id) students = students.filter(s => s.section_id == section_id);
      const rows = students.map(s => {
        let recs = store.attendance.filter(a => a.student_id === s.id);
        if (from_date) recs = recs.filter(a => a.date >= from_date);
        if (to_date) recs = recs.filter(a => a.date <= to_date);
        const present = recs.filter(a => a.status === 'Present').length;
        const absent = recs.filter(a => a.status === 'Absent').length;
        const late = recs.filter(a => a.status === 'Late').length;
        const excused = recs.filter(a => a.status === 'Excused').length;
        const total_days = recs.length;
        const percentage = total_days > 0 ? Math.round(((present + late) / total_days) * 100) : 100;
        const cls = store.classes.find(c => c.id == s.class_id);
        return {
          id: s.id,
          student_id: s.id,
          admission_no: s.admission_no,
          student_name: `${s.first_name} ${s.last_name}`,
          class_name: cls?.class_name || '-',
          total_days,
          present,
          absent,
          late,
          excused,
          percentage,
        };
      });
      const averageRate = rows.length > 0 ? Math.round(rows.reduce((a, r) => a + r.percentage, 0) / rows.length) : 0;
      return res.json({ success: true, data: rows, averageRate });
    }

    if (p === '/attendance' && m === 'GET') {
      const { class_id, section_id, date = today } = req.query;
      let students = store.students;
      if (class_id) students = students.filter(s => s.class_id == class_id);
      if (section_id) students = students.filter(s => s.section_id == section_id);
      const data = students.map(s => {
        const rec = store.attendance.find(a => a.student_id === s.id && a.date === date);
        return {
          student_id: s.id,
          admission_no: s.admission_no,
          first_name: s.first_name,
          last_name: s.last_name,
          status: rec ? rec.status : null,
          remarks: rec ? rec.remarks : '',
        };
      });
      return res.json({ success: true, data });
    }

    if (p === '/attendance' && m === 'POST') {
      const { date = today, class_id, section_id, records = [] } = req.body;
      records.forEach(r => {
        const idx = store.attendance.findIndex(a => a.student_id == r.student_id && a.date === date);
        if (idx !== -1) {
          store.attendance[idx].status = r.status;
          store.attendance[idx].remarks = r.remarks || '';
        } else {
          store.attendance.push({
            id: nextId(store.attendance),
            student_id: Number(r.student_id),
            class_id: class_id ? Number(class_id) : null,
            section_id: section_id ? Number(section_id) : null,
            date,
            status: r.status,
            remarks: r.remarks || '',
          });
        }
      });
      saveStore(store);
      return res.json({ success: true, message: 'Attendance saved successfully' });
    }

    // ─── EXAMINATIONS ──────────────────────────────────────────────────────────
    if (p === '/examinations' && m === 'GET') {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.max(1, parseInt(req.query.limit) || 10);
      const { exam_type, class_id, status } = req.query;
      let list = store.examinations.map(ex => {
        const cls = store.classes.find(c => c.id == ex.class_id);
        return { ...ex, exam_name: ex.exam_name || ex.name, class_name: cls?.class_name || '-' };
      });
      if (exam_type) list = list.filter(e => e.exam_type === exam_type);
      if (class_id) list = list.filter(e => e.class_id == class_id);
      if (status) list = list.filter(e => e.status === status);
      const total = list.length;
      const pages = Math.max(1, Math.ceil(total / limit));
      return res.json({ success: true, data: list.slice((page - 1) * limit, page * limit), pagination: { total, page, pages, limit } });
    }

    if (p === '/examinations' && m === 'POST') {
      const name = req.body.exam_name || req.body.name;
      const ex = {
        id: nextId(store.examinations),
        exam_name: name,
        name,
        exam_type: req.body.exam_type || 'Monthly',
        class_id: Number(req.body.class_id),
        start_date: req.body.start_date || today,
        end_date: req.body.end_date || req.body.start_date || today,
        status: req.body.status || 'Upcoming',
      };
      store.examinations.push(ex);
      saveStore(store);
      return res.status(201).json({ success: true, data: ex });
    }

    if ((match = p.match(/^\/examinations\/(\d+)$/)) && m === 'PUT') {
      const eid = Number(match[1]);
      const idx = store.examinations.findIndex(e => e.id === eid);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Exam not found' });
      const name = req.body.exam_name || req.body.name || store.examinations[idx].exam_name;
      store.examinations[idx] = { ...store.examinations[idx], ...req.body, id: eid, exam_name: name, name };
      saveStore(store);
      return res.json({ success: true, data: store.examinations[idx] });
    }

    if ((match = p.match(/^\/examinations\/(\d+)$/)) && m === 'DELETE') {
      const eid = Number(match[1]);
      store.examinations = store.examinations.filter(e => e.id !== eid);
      store.exam_results = store.exam_results.filter(r => r.exam_id !== eid);
      saveStore(store);
      return res.json({ success: true, message: 'Exam deleted' });
    }

    if ((match = p.match(/^\/examinations\/(\d+)\/results$/)) && m === 'GET') {
      const eid = Number(match[1]);
      const exam = store.examinations.find(e => e.id === eid);
      if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
      const cls = store.classes.find(c => c.id == exam.class_id);
      const subjects = store.subjects.filter(s => s.class_id == exam.class_id);
      const classStudents = store.students.filter(s => s.class_id == exam.class_id);
      const studentsWithResults = classStudents.map(st => {
        const resMap = {};
        let total = 0;
        let maxTotal = 0;
        subjects.forEach(sub => {
          const r = store.exam_results.find(x => x.exam_id === eid && x.student_id === st.id && x.subject_id === sub.id);
          if (r) {
            resMap[sub.id] = r;
            total += Number(r.marks_obtained);
            maxTotal += Number(r.max_marks);
          }
        });
        const percentage = maxTotal > 0 ? Math.round((total / maxTotal) * 100) : 0;
        return {
          id: st.id,
          name: `${st.first_name} ${st.last_name}`,
          results: resMap,
          total,
          max_total: maxTotal,
          percentage,
          grade: calcGrade(total, maxTotal || 100),
        };
      });
      studentsWithResults.sort((a, b) => b.total - a.total);
      studentsWithResults.forEach((s, idx) => { s.rank = idx + 1; });
      return res.json({
        success: true,
        data: { exam: { ...exam, class_name: cls?.class_name || '' }, subjects, students: studentsWithResults },
      });
    }

    if ((match = p.match(/^\/examinations\/(\d+)\/results$/)) && m === 'POST') {
      const eid = Number(match[1]);
      const subject_id = Number(req.body.subject_id);
      (req.body.results || []).forEach(r => {
        const maxM = Number(r.max_marks) || 100;
        const marks = Number(r.marks_obtained) || 0;
        const grade = calcGrade(marks, maxM);
        const idx = store.exam_results.findIndex(x => x.exam_id === eid && x.student_id == r.student_id && x.subject_id === subject_id);
        if (idx !== -1) {
          store.exam_results[idx].marks_obtained = marks;
          store.exam_results[idx].max_marks = maxM;
          store.exam_results[idx].grade = grade;
        } else {
          store.exam_results.push({ id: nextId(store.exam_results), exam_id: eid, student_id: Number(r.student_id), subject_id, marks_obtained: marks, max_marks: maxM, grade });
        }
      });
      saveStore(store);
      return res.json({ success: true, message: 'Results saved' });
    }

    if ((match = p.match(/^\/examinations\/(\d+)\/results\/(\d+)$/)) && m === 'GET') {
      const eid = Number(match[1]);
      const sid = Number(match[2]);
      const exam = store.examinations.find(e => e.id === eid);
      const student = store.students.find(s => s.id === sid);
      if (!exam || !student) return res.status(404).json({ success: false, message: 'Not found' });
      const cls = store.classes.find(c => c.id == exam.class_id);
      const results = store.exam_results.filter(r => r.exam_id === eid && r.student_id === sid).map(r => {
        const sub = store.subjects.find(s => s.id == r.subject_id);
        return { ...r, subject_name: sub?.subject_name || 'Subject' };
      });
      const total = results.reduce((a, r) => a + Number(r.marks_obtained), 0);
      const max_total = results.reduce((a, r) => a + Number(r.max_marks), 0);
      const percentage = max_total > 0 ? Math.round((total / max_total) * 100) : 0;
      return res.json({
        success: true,
        data: {
          exam: { ...exam, class_name: cls?.class_name || '' },
          student,
          results,
          total,
          max_total,
          percentage,
          grade: calcGrade(total, max_total || 100),
          rank: 1,
        },
      });
    }

    // ─── FEE TYPES & FEES ──────────────────────────────────────────────────────
    if (p === '/fee-types' && m === 'GET') {
      return res.json({ success: true, data: store.fee_types });
    }
    if (p === '/fee-types' && m === 'POST') {
      const ft = { id: nextId(store.fee_types), name: req.body.name, amount: Number(req.body.amount), description: req.body.description || '' };
      store.fee_types.push(ft);
      saveStore(store);
      return res.status(201).json({ success: true, data: ft });
    }
    if ((match = p.match(/^\/fee-types\/(\d+)$/)) && m === 'PUT') {
      const ftid = Number(match[1]);
      const idx = store.fee_types.findIndex(f => f.id === ftid);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Not found' });
      store.fee_types[idx] = { ...store.fee_types[idx], ...req.body, id: ftid, amount: Number(req.body.amount ?? store.fee_types[idx].amount) };
      saveStore(store);
      return res.json({ success: true, data: store.fee_types[idx] });
    }
    if ((match = p.match(/^\/fee-types\/(\d+)$/)) && m === 'DELETE') {
      const ftid = Number(match[1]);
      store.fee_types = store.fee_types.filter(f => f.id !== ftid);
      saveStore(store);
      return res.json({ success: true, message: 'Deleted' });
    }

    if (p === '/fees' && m === 'GET') {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.max(1, parseInt(req.query.limit) || 10);
      const { search = '', class_id, status } = req.query;
      let list = store.fees.map(f => {
        const st = store.students.find(s => s.id == f.student_id);
        const ft = store.fee_types.find(x => x.id == f.fee_type_id);
        return {
          ...f,
          student_name: st ? `${st.first_name} ${st.last_name}` : 'Unknown',
          admission_no: st?.admission_no || '',
          class_id: st?.class_id,
          fee_type_name: ft?.name || 'Fee',
        };
      });
      if (search) {
        const q = search.toLowerCase();
        list = list.filter(f => `${f.student_name} ${f.receipt_no} ${f.admission_no}`.toLowerCase().includes(q));
      }
      if (class_id) list = list.filter(f => f.class_id == class_id);
      if (status) list = list.filter(f => (f.status || '').toLowerCase() === status.toLowerCase());
      list.sort((a, b) => b.id - a.id);

      const summary = {
        totalCollected: store.fees.reduce((a, f) => a + Number(f.paid_amount || 0), 0),
        totalPending: store.fees.reduce((a, f) => a + Math.max(0, Number(f.amount) - Number(f.paid_amount)), 0),
        overdueCount: store.fees.filter(f => f.status === 'Overdue').length,
      };
      const total = list.length;
      const pages = Math.max(1, Math.ceil(total / limit));
      return res.json({ success: true, data: list.slice((page - 1) * limit, page * limit), summary, pagination: { total, page, pages, limit } });
    }

    if (p === '/fees' && m === 'POST') {
      const id = nextId(store.fees);
      const amount = Number(req.body.amount) || 0;
      const paid = Number(req.body.paid_amount) || 0;
      const status = paid >= amount && amount > 0 ? 'Paid' : paid > 0 ? 'Partial' : 'Unpaid';
      const fee = {
        id,
        receipt_no: `RCP-${year}-${String(id).padStart(3, '0')}`,
        student_id: Number(req.body.student_id),
        fee_type_id: Number(req.body.fee_type_id),
        amount,
        paid_amount: paid,
        status,
        due_date: req.body.due_date || today,
        paid_date: paid > 0 ? today : null,
        payment_method: req.body.payment_method || 'Cash',
        academic_year: req.body.academic_year || '2026-2027',
        remarks: req.body.remarks || '',
        created_at: new Date().toISOString(),
      };
      store.fees.push(fee);
      saveStore(store);
      return res.status(201).json({ success: true, data: fee });
    }

    if ((match = p.match(/^\/fees\/(\d+)\/pay$/)) && m === 'PUT') {
      const fid = Number(match[1]);
      const fee = store.fees.find(f => f.id === fid);
      if (!fee) return res.status(404).json({ success: false, message: 'Fee not found' });
      const payAmt = Number(req.body.amount) || 0;
      fee.paid_amount = Number(fee.paid_amount || 0) + payAmt;
      fee.payment_method = req.body.payment_method || fee.payment_method;
      fee.paid_date = today;
      fee.status = fee.paid_amount >= fee.amount ? 'Paid' : 'Partial';
      saveStore(store);
      return res.json({ success: true, data: fee });
    }

    if ((match = p.match(/^\/fees\/(\d+)\/receipt$/)) && m === 'GET') {
      const fid = Number(match[1]);
      const fee = store.fees.find(f => f.id === fid);
      if (!fee) return res.status(404).json({ success: false, message: 'Receipt not found' });
      const st = store.students.find(s => s.id == fee.student_id);
      const cls = st ? store.classes.find(c => c.id == st.class_id) : null;
      const sec = st ? store.sections.find(s => s.id == st.section_id) : null;
      const ft = store.fee_types.find(x => x.id == fee.fee_type_id);
      return res.json({
        success: true,
        data: {
          ...fee,
          student_name: st ? `${st.first_name} ${st.last_name}` : 'Student',
          admission_no: st?.admission_no || '',
          class_name: cls?.class_name || '',
          section_name: sec?.section_name || '',
          fee_type_name: ft?.name || 'School Fee',
        },
      });
    }

    if ((match = p.match(/^\/fees\/(\d+)$/)) && m === 'DELETE') {
      const fid = Number(match[1]);
      store.fees = store.fees.filter(f => f.id !== fid);
      saveStore(store);
      return res.json({ success: true, message: 'Fee deleted' });
    }

    // ─── PARENTS & PORTAL ──────────────────────────────────────────────────────
    if (p === '/parents/portal/my-children' && m === 'GET') {
      const parent = store.parents.find(x => x.user_id == req.user?.id) || store.parents[0];
      const children = store.students.filter(s => s.parent_id === parent.id).map(child => {
        const cls = store.classes.find(c => c.id == child.class_id);
        const sec = store.sections.find(s => s.id == child.section_id);
        const attRecs = store.attendance.filter(a => a.student_id === child.id);
        const present = attRecs.filter(a => a.status === 'Present').length;
        const absent = attRecs.filter(a => a.status === 'Absent').length;
        const late = attRecs.filter(a => a.status === 'Late').length;
        const percentage = attRecs.length > 0 ? Math.round(((present + late) / attRecs.length) * 100) : 100;
        const recent_results = store.exam_results.filter(r => r.student_id === child.id).map(r => {
          const sub = store.subjects.find(x => x.id == r.subject_id);
          return { ...r, subject_name: sub?.subject_name || 'Subject' };
        });
        const unpaid_fees = store.fees.filter(f => f.student_id === child.id && f.status !== 'Paid');
        return {
          ...child,
          class_name: cls?.class_name || '',
          section_name: sec?.section_name || '',
          attendance: { present, absent, late, total: attRecs.length, percentage },
          recent_results,
          unpaid_fees,
        };
      });
      return res.json({ success: true, data: { parent, children } });
    }

    if (p === '/parents' && m === 'GET') {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.max(1, parseInt(req.query.limit) || 10);
      const search = (req.query.search || '').toLowerCase();
      let list = store.parents.map(par => ({
        ...par,
        children_count: store.students.filter(s => s.parent_id === par.id).length,
      }));
      if (search) list = list.filter(x => `${x.first_name} ${x.last_name} ${x.phone}`.toLowerCase().includes(search));
      const total = list.length;
      const pages = Math.max(1, Math.ceil(total / limit));
      return res.json({ success: true, data: list.slice((page - 1) * limit, page * limit), pagination: { total, page, pages, limit } });
    }

    if (p === '/parents' && m === 'POST') {
      const par = { id: nextId(store.parents), ...req.body, created_at: new Date().toISOString() };
      store.parents.push(par);
      saveStore(store);
      return res.status(201).json({ success: true, data: par });
    }

    if ((match = p.match(/^\/parents\/(\d+)$/)) && m === 'GET') {
      const pid = Number(match[1]);
      const par = store.parents.find(x => x.id === pid);
      if (!par) return res.status(404).json({ success: false, message: 'Parent not found' });
      const children = store.students.filter(s => s.parent_id === pid).map(s => enrichStudent(store, s));
      return res.json({ success: true, data: { ...par, children } });
    }

    if ((match = p.match(/^\/parents\/(\d+)$/)) && m === 'PUT') {
      const pid = Number(match[1]);
      const idx = store.parents.findIndex(x => x.id === pid);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Parent not found' });
      store.parents[idx] = { ...store.parents[idx], ...req.body, id: pid };
      saveStore(store);
      return res.json({ success: true, data: store.parents[idx] });
    }

    if ((match = p.match(/^\/parents\/(\d+)$/)) && m === 'DELETE') {
      const pid = Number(match[1]);
      store.parents = store.parents.filter(x => x.id !== pid);
      saveStore(store);
      return res.json({ success: true, message: 'Parent deleted' });
    }

    // ─── TIMETABLE ─────────────────────────────────────────────────────────────
    if (p === '/timetable' && m === 'GET') {
      const { class_id, section_id, teacher_id } = req.query;
      let list = [...store.timetable];
      if (class_id) list = list.filter(x => x.class_id == class_id);
      if (section_id) list = list.filter(x => x.section_id == section_id);
      if (teacher_id) list = list.filter(x => x.teacher_id == teacher_id);
      const data = list.map(tt => {
        const sub = store.subjects.find(s => s.id == tt.subject_id);
        const tc = store.teachers.find(t => t.id == tt.teacher_id);
        return {
          ...tt,
          subject_name: sub?.subject_name || `Subject #${tt.subject_id}`,
          teacher_name: tc ? `${tc.first_name} ${tc.last_name}` : 'Teacher',
        };
      });
      return res.json({ success: true, data });
    }

    if (p === '/timetable' && m === 'POST') {
      const entry = {
        id: nextId(store.timetable),
        class_id: Number(req.body.class_id),
        section_id: req.body.section_id ? Number(req.body.section_id) : null,
        subject_id: Number(req.body.subject_id),
        teacher_id: Number(req.body.teacher_id),
        day: req.body.day,
        start_time: req.body.start_time,
        end_time: req.body.end_time,
        room: req.body.room || '',
      };
      store.timetable.push(entry);
      saveStore(store);
      return res.status(201).json({ success: true, data: entry });
    }

    if ((match = p.match(/^\/timetable\/(\d+)$/)) && m === 'DELETE') {
      const tid = Number(match[1]);
      store.timetable = store.timetable.filter(x => x.id !== tid);
      saveStore(store);
      return res.json({ success: true, message: 'Deleted' });
    }

    // ─── REPORTS ───────────────────────────────────────────────────────────────
    if (p === '/reports/students' && m === 'GET') {
      const { class_id, section_id, status, gender } = req.query;
      let list = store.students.map(s => enrichStudent(store, s));
      if (class_id) list = list.filter(s => s.class_id == class_id);
      if (section_id) list = list.filter(s => s.section_id == section_id);
      if (status) list = list.filter(s => (s.status || '').toLowerCase() === status.toLowerCase());
      if (gender) list = list.filter(s => (s.gender || '').toLowerCase() === gender.toLowerCase());
      return res.json({ success: true, data: list });
    }

    if (p === '/reports/attendance' && m === 'GET') {
      req.url = '/attendance/report';
      return handleFallback({ ...req, path: '/attendance/report' }, res, next);
    }

    if (p === '/reports/examination' && m === 'GET') {
      const eid = Number(req.query.exam_id);
      const exam = store.examinations.find(e => e.id === eid) || store.examinations[0];
      if (!exam) return res.json({ success: true, data: { exam: {}, students: [], gradeDistribution: {} } });
      const cls = store.classes.find(c => c.id == exam.class_id);
      const subjects = store.subjects.filter(s => s.class_id == exam.class_id);
      const students = store.students.filter(s => s.class_id == exam.class_id).map(st => {
        const resList = store.exam_results.filter(r => r.exam_id === exam.id && r.student_id === st.id);
        const total = resList.reduce((a, r) => a + Number(r.marks_obtained), 0);
        const maxTotal = resList.reduce((a, r) => a + Number(r.max_marks), 0);
        const percentage = maxTotal > 0 ? Math.round((total / maxTotal) * 100) : 0;
        return { id: st.id, name: `${st.first_name} ${st.last_name}`, total, percentage, grade: calcGrade(total, maxTotal || 100) };
      }).sort((a, b) => b.total - a.total);
      const gradeDistribution = {};
      students.forEach(s => { gradeDistribution[s.grade] = (gradeDistribution[s.grade] || 0) + 1; });
      return res.json({ success: true, data: { exam: { ...exam, class_name: cls?.class_name || '' }, subjects, students, gradeDistribution } });
    }

    if (p === '/reports/fees' && m === 'GET') {
      const { class_id, status } = req.query;
      let list = store.fees.map(f => {
        const st = store.students.find(s => s.id == f.student_id);
        const cls = st ? store.classes.find(c => c.id == st.class_id) : null;
        const ft = store.fee_types.find(x => x.id == f.fee_type_id);
        return { ...f, student: st, class_name: cls?.class_name || '', fee_type_name: ft?.name || 'Fee' };
      });
      if (class_id) list = list.filter(f => f.student?.class_id == class_id);
      if (status) list = list.filter(f => (f.status || '').toLowerCase() === status.toLowerCase());
      const total_charged = list.reduce((a, f) => a + Number(f.amount), 0);
      const total_collected = list.reduce((a, f) => a + Number(f.paid_amount), 0);
      const byType = store.fee_types.map(ft => {
        const sub = list.filter(f => f.fee_type_id === ft.id);
        const charged = sub.reduce((a, f) => a + Number(f.amount), 0);
        const collected = sub.reduce((a, f) => a + Number(f.paid_amount), 0);
        return { name: ft.name, charged, collected, outstanding: Math.max(0, charged - collected) };
      });
      const byStudent = list.map(f => ({
        student_name: f.student ? `${f.student.first_name} ${f.student.last_name}` : 'Student',
        admission_no: f.student?.admission_no || '',
        class_name: f.class_name,
        total: f.amount,
        paid: f.paid_amount,
        balance: Math.max(0, Number(f.amount) - Number(f.paid_amount)),
        status: f.status,
      }));
      return res.json({
        success: true,
        data: {
          summary: {
            total_charged,
            total_collected,
            total_outstanding: Math.max(0, total_charged - total_collected),
            overdue_count: list.filter(f => f.status === 'Overdue').length,
          },
          byType,
          byStudent,
        },
      });
    }

    if (p === '/reports/advanced' && m === 'GET') {
      const classPerformance = store.classes.map((c) => {
        const sts = store.students.filter((s) => s.class_id == c.id);
        const stIds = new Set(sts.map((s) => s.id));
        const classFees = store.fees.filter((f) => stIds.has(f.student_id));
        const collected_fees = classFees.reduce((a, f) => a + Number(f.paid_amount || 0), 0);
        const pending_fees = classFees.reduce((a, f) => a + Math.max(0, Number(f.amount) - Number(f.paid_amount)), 0);
        return { class_name: c.class_name, student_count: sts.length, collected_fees, pending_fees };
      });
      const teacherWorkload = store.teachers.map((t) => ({
        teacher_name: `${t.first_name} ${t.last_name}`,
        qualification: t.qualification || '',
        subjects: store.subjects.filter((s) => s.teacher_id == t.id).length,
        weekly_lessons: store.timetable.filter((tt) => tt.teacher_id == t.id).length,
      }));
      const examSummary = store.examinations.map((e) => {
        const resList = store.exam_results.filter((r) => r.exam_id === e.id);
        const avg_score = resList.length > 0 ? Math.round(resList.reduce((a, r) => a + Number(r.marks_obtained), 0) / resList.length) : 0;
        return { exam_name: e.exam_name || e.name, avg_score, entries: resList.length };
      });
      return res.json({ success: true, data: { classPerformance, teacherWorkload, examSummary } });
    }

    // ─── SCHOOL SETTINGS ───────────────────────────────────────────────────────
    if (p === '/settings' && m === 'GET') {
      return res.json({ success: true, data: store.school_settings });
    }
    if (p === '/settings' && m === 'PUT') {
      const oldVal = { ...store.school_settings };
      store.school_settings = { ...store.school_settings, ...req.body, id: 1, updated_at: new Date().toISOString() };
      appendAudit(store, req, 'UPDATE', 'school_settings', 1, `Updated school settings (${store.school_settings.school_name})`, oldVal, store.school_settings);
      saveStore(store);
      return res.json({ success: true, data: store.school_settings });
    }

    // ─── ACADEMIC YEARS ────────────────────────────────────────────────────────
    if (p === '/academic-years' && m === 'GET') {
      return res.json({ success: true, data: store.academic_years });
    }
    if (p === '/academic-years' && m === 'POST') {
      const { name, start_date, end_date, is_current, status = 'upcoming', description = '' } = req.body;
      if (!name || !start_date || !end_date) return res.status(400).json({ success: false, message: 'Required fields missing' });
      if (is_current) store.academic_years.forEach((y) => { y.is_current = 0; });
      const created = { id: nextId(store.academic_years), name, start_date, end_date, is_current: is_current ? 1 : 0, status: is_current ? 'active' : status, description };
      store.academic_years.unshift(created);
      appendAudit(store, req, 'CREATE', 'academic_year', created.id, `Created academic year ${name}`, null, created);
      saveStore(store);
      return res.status(201).json({ success: true, data: created });
    }
    if ((match = p.match(/^\/academic-years\/(\d+)\/activate$/)) && m === 'PUT') {
      const yid = Number(match[1]);
      store.academic_years.forEach((y) => {
        y.is_current = y.id === yid ? 1 : 0;
        if (y.id === yid) y.status = 'active';
      });
      const active = store.academic_years.find((y) => y.id === yid);
      appendAudit(store, req, 'UPDATE', 'academic_year', yid, `Activated academic year ${active?.name}`, null, active);
      saveStore(store);
      return res.json({ success: true, data: active });
    }
    if ((match = p.match(/^\/academic-years\/(\d+)$/)) && m === 'PUT') {
      const yid = Number(match[1]);
      const idx = store.academic_years.findIndex((y) => y.id === yid);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Not found' });
      const oldVal = { ...store.academic_years[idx] };
      store.academic_years[idx] = { ...store.academic_years[idx], ...req.body, id: yid };
      appendAudit(store, req, 'UPDATE', 'academic_year', yid, `Updated academic year ${store.academic_years[idx].name}`, oldVal, store.academic_years[idx]);
      saveStore(store);
      return res.json({ success: true, data: store.academic_years[idx] });
    }
    if ((match = p.match(/^\/academic-years\/(\d+)$/)) && m === 'DELETE') {
      const yid = Number(match[1]);
      const target = store.academic_years.find((y) => y.id === yid);
      if (target?.is_current) return res.status(400).json({ success: false, message: 'Cannot delete active academic year' });
      store.academic_years = store.academic_years.filter((y) => y.id !== yid);
      appendAudit(store, req, 'DELETE', 'academic_year', yid, `Deleted academic year ${target?.name || yid}`, target, null);
      saveStore(store);
      return res.json({ success: true });
    }

    // ─── USER PERMISSIONS ──────────────────────────────────────────────────────
    if (p === '/permissions' && m === 'GET') {
      return res.json({ success: true, data: store.role_permissions });
    }
    if (p === '/permissions/my' && m === 'GET') {
      const role = req.user?.role || 'admin';
      return res.json({ success: true, data: store.role_permissions.filter((rp) => rp.role === role) });
    }
    if (p === '/permissions' && m === 'PUT') {
      const items = Array.isArray(req.body.permissions) ? req.body.permissions : [];
      items.forEach((item) => {
        const idx = store.role_permissions.findIndex((x) => x.role === item.role && x.module === item.module);
        const normalized = { role: item.role, module: item.module, can_view: item.can_view ? 1 : 0, can_create: item.can_create ? 1 : 0, can_edit: item.can_edit ? 1 : 0, can_delete: item.can_delete ? 1 : 0 };
        if (idx !== -1) store.role_permissions[idx] = normalized;
        else store.role_permissions.push(normalized);
      });
      appendAudit(store, req, 'PERMISSION_CHANGE', 'permissions', null, `Updated ${items.length} permission rules`, null, { updated: items.length });
      saveStore(store);
      return res.json({ success: true, data: store.role_permissions });
    }

    // ─── AUDIT LOGS ────────────────────────────────────────────────────────────
    if (p === '/audit-logs' && m === 'GET') {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.max(1, parseInt(req.query.limit) || 20);
      let list = [...(store.audit_logs || [])];
      if (req.query.action) list = list.filter((a) => a.action === req.query.action);
      if (req.query.entity_type) list = list.filter((a) => a.entity_type === req.query.entity_type);
      if (req.query.search) {
        const q = req.query.search.toLowerCase();
        list = list.filter((a) => `${a.username} ${a.summary} ${a.entity_type}`.toLowerCase().includes(q));
      }
      const total = list.length;
      const pages = Math.max(1, Math.ceil(total / limit));
      return res.json({ success: true, data: list.slice((page - 1) * limit, page * limit), pagination: { total, page, pages, limit } });
    }

    // ─── NOTIFICATIONS ─────────────────────────────────────────────────────────
    if (p === '/notifications' && m === 'GET') {
      const role = req.user?.role || 'admin';
      const list = (store.notifications || []).filter((n) => n.target_role === 'all' || n.target_role === role || role === 'admin');
      return res.json({ success: true, data: list, unreadCount: list.filter((n) => !n.is_read).length });
    }
    if (p === '/notifications' && m === 'POST') {
      const { title, message, target_role = 'all', type = 'info' } = req.body;
      if (!title || !message) return res.status(400).json({ success: false, message: 'Title and message required' });
      const created = { id: nextId(store.notifications), title, message, target_role, type, is_read: 0, created_by: req.user?.username || 'admin', created_at: new Date().toISOString() };
      store.notifications.unshift(created);
      appendAudit(store, req, 'CREATE', 'notification', created.id, `Sent notification: ${title}`, null, created);
      saveStore(store);
      return res.status(201).json({ success: true, data: created });
    }
    if (p === '/notifications/read-all' && m === 'PUT') {
      store.notifications.forEach((n) => { n.is_read = 1; });
      saveStore(store);
      return res.json({ success: true });
    }
    if ((match = p.match(/^\/notifications\/(\d+)\/read$/)) && m === 'PUT') {
      const nid = Number(match[1]);
      const n = store.notifications.find((x) => x.id === nid);
      if (n) n.is_read = 1;
      saveStore(store);
      return res.json({ success: true });
    }
    if ((match = p.match(/^\/notifications\/(\d+)$/)) && m === 'DELETE') {
      store.notifications = store.notifications.filter((x) => x.id !== Number(match[1]));
      saveStore(store);
      return res.json({ success: true });
    }

    // ─── BACKUP & RESTORE ──────────────────────────────────────────────────────
    if (p === '/backup/history' && m === 'GET') {
      return res.json({ success: true, data: store.backup_history || [] });
    }
    if (p === '/backup/export' && m === 'GET') {
      const tables = {
        users: store.users,
        classes: store.classes, sections: store.sections, parents: store.parents, teachers: store.teachers,
        subjects: store.subjects, students: store.students, attendance: store.attendance,
        examinations: store.examinations, exam_results: store.exam_results, fee_types: store.fee_types,
        fees: store.fees, timetable: store.timetable, academic_years: store.academic_years,
        school_settings: [store.school_settings], role_permissions: store.role_permissions,
        notifications: store.notifications, audit_logs: store.audit_logs, applied_migrations: store.applied_migrations,
      };
      const recordsCount = Object.values(tables).reduce((a, arr) => a + (Array.isArray(arr) ? arr.length : 0), 0);
      const payload = { app: 'Dugsi Academy SMS', version: '2.0.0', exported_at: new Date().toISOString(), exported_by: req.user?.username || 'admin', engine: 'local-store', tables };
      const filename = `dugsi_backup_${new Date().toISOString().slice(0, 10)}.json`;
      store.backup_history.unshift({ id: nextId(store.backup_history), filename, size_bytes: Buffer.byteLength(JSON.stringify(payload)), tables_count: Object.keys(tables).length, records_count: recordsCount, created_by: req.user?.username || 'admin', status: 'completed', created_at: new Date().toISOString() });
      appendAudit(store, req, 'BACKUP', 'database', null, `Exported database backup (${recordsCount} records)`);
      saveStore(store);
      return res.json({ success: true, data: payload, filename });
    }
    if (p === '/backup/restore' && m === 'POST') {
      const backup = req.body.backup || req.body;
      if (!backup || !backup.tables || typeof backup.tables !== 'object') {
        return res.status(400).json({ success: false, message: 'Invalid backup JSON format' });
      }
      let restoredCount = 0;
      const t = backup.tables;
      ['users', 'classes', 'sections', 'parents', 'teachers', 'subjects', 'students', 'attendance', 'examinations', 'exam_results', 'fee_types', 'fees', 'timetable', 'academic_years', 'role_permissions', 'notifications', 'audit_logs', 'applied_migrations'].forEach((k) => {
        if (Array.isArray(t[k])) { store[k] = t[k]; restoredCount += t[k].length; }
      });
      if (Array.isArray(t.school_settings) && t.school_settings[0]) store.school_settings = t.school_settings[0];
      else if (t.school_settings && !Array.isArray(t.school_settings)) store.school_settings = t.school_settings;
      store.backup_history.unshift({ id: nextId(store.backup_history), filename: backup.filename || 'restored_backup.json', size_bytes: Buffer.byteLength(JSON.stringify(backup)), tables_count: Object.keys(t).length, records_count: restoredCount, created_by: req.user?.username || 'admin', status: 'restored', created_at: new Date().toISOString() });
      appendAudit(store, req, 'RESTORE', 'database', null, `Restored database (${restoredCount} records)`);
      saveStore(store);
      return res.json({ success: true, message: `Restored ${restoredCount} records successfully` });
    }

    // ─── DATABASE MIGRATIONS ───────────────────────────────────────────────────
    if (p === '/migrations' && m === 'GET') {
      const { getMigrationCatalog } = require('./database/migrator');
      const catalog = getMigrationCatalog();
      const appliedMap = new Map((store.applied_migrations || []).map((a) => [a.version, a.applied_at]));
      const data = catalog.map((item) => ({
        ...item,
        status: appliedMap.has(item.version) ? 'applied' : 'pending',
        applied_at: appliedMap.get(item.version) || null,
      }));
      return res.json({ success: true, engine: 'Local Store (JSON)', data });
    }
    if (p === '/migrations/run' && m === 'POST') {
      const { getMigrationCatalog } = require('./database/migrator');
      const catalog = getMigrationCatalog();
      const existing = new Set((store.applied_migrations || []).map((a) => a.version));
      const newlyApplied = [];
      catalog.forEach((item) => {
        if (!existing.has(item.version)) {
          store.applied_migrations.push({ version: item.version, name: item.name, applied_at: new Date().toISOString() });
          newlyApplied.push(item.name);
        }
      });
      appendAudit(store, req, 'MIGRATION', 'database', null, `Executed migration check (${newlyApplied.length} newly applied)`);
      saveStore(store);
      return res.json({ success: true, data: { appliedCount: newlyApplied.length, newlyApplied, totalFiles: catalog.length } });
    }

    return next();
  }

  return router;
}

createFallbackRouter.loadStore = loadStore;
createFallbackRouter.saveStore = saveStore;
createFallbackRouter.appendAudit = appendAudit;

module.exports = createFallbackRouter;
