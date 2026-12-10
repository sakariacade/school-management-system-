const STORAGE_KEY = 'dugsi_academy_browser_db_v1';
const today = new Date().toISOString().split('T')[0];
const year = new Date().getFullYear();

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

const USERS = [
  { id: 1, username: 'admin', password: 'admin123', full_name: 'Maamulka Guud (Admin)', email: 'admin@dugsiacademy.edu', role: 'admin', status: 'active' },
  { id: 2, username: 'teacher1', password: 'teacher123', full_name: 'Macallin Maxamed Cali', email: 'teacher1@dugsiacademy.edu', role: 'teacher', status: 'active' },
  { id: 3, username: 'parent1', password: 'parent123', full_name: 'Waalid Xasan Yuusuf', email: 'parent1@dugsiacademy.edu', role: 'parent', status: 'active' },
];

function initialData() {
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
      { id: 2, first_name: 'Xaliimo', last_name: 'Warsame', relation: 'Mother', phone: '+252 61 5100002', email: 'xaliimo@dugsi.edu.so', address: 'Wadajir, Mogadishu', occupation: 'Macallimad', user_id: null, created_at: daysAgo(80) },
      { id: 3, first_name: 'Cabdullaahi', last_name: 'Geeddi', relation: 'Father', phone: '+252 61 5100003', email: 'cabdullaahi@dugsi.edu.so', address: 'Yaqshiid, Mogadishu', occupation: 'Injineer', user_id: null, created_at: daysAgo(60) },
      { id: 4, first_name: 'Maryan', last_name: 'Cumar', relation: 'Guardian', phone: '+252 61 5100004', email: 'maryan@dugsi.edu.so', address: 'Hawlwadag, Mogadishu', occupation: 'Kalkaaliye', user_id: null, created_at: daysAgo(45) },
    ],
    teachers: [
      { id: 1, employee_id: 'EMP-001', first_name: 'Maxamed', last_name: 'Cali', gender: 'Male', dob: '1988-05-12', phone: '+252 61 5200001', email: 'maxamed@dugsi.edu.so', address: 'Hodan, Mogadishu', qualification: 'M.Ed Mathematics', experience: 8, join_date: '2021-09-01', salary: 850, status: 'Active', user_id: 2 },
      { id: 2, employee_id: 'EMP-002', first_name: 'Safiyo', last_name: 'Axmed', gender: 'Female', dob: '1991-03-20', phone: '+252 61 5200002', email: 'safiyo@dugsi.edu.so', address: 'Karaan, Mogadishu', qualification: 'B.Sc Physics', experience: 5, join_date: '2022-09-01', salary: 750, status: 'Active' },
      { id: 3, employee_id: 'EMP-003', first_name: 'Cismaan', last_name: 'Faarax', gender: 'Male', dob: '1986-11-04', phone: '+252 61 5200003', email: 'cismaan@dugsi.edu.so', address: 'Waberi, Mogadishu', qualification: 'B.A Arabic & Islamic', experience: 10, join_date: '2020-09-01', salary: 900, status: 'Active' },
      { id: 4, employee_id: 'EMP-004', first_name: 'Naciimo', last_name: 'Maxamuud', gender: 'Female', dob: '1993-08-15', phone: '+252 61 5200004', email: 'naciimo@dugsi.edu.so', address: 'Dayniile, Mogadishu', qualification: 'B.A English Literature', experience: 4, join_date: '2023-09-01', salary: 700, status: 'Active' },
    ],
    subjects: [
      { id: 1, subject_name: 'Xisaab (Mathematics)', subject_code: 'MATH101', class_id: 1, teacher_id: 1 },
      { id: 2, subject_name: 'Af-Soomaali', subject_code: 'SOM101', class_id: 1, teacher_id: 3 },
      { id: 3, subject_name: 'English', subject_code: 'ENG101', class_id: 1, teacher_id: 4 },
      { id: 4, subject_name: 'Saynis (Science)', subject_code: 'SCI101', class_id: 1, teacher_id: 2 },
      { id: 5, subject_name: 'Tarbiyo Islaami', subject_code: 'ISL101', class_id: 1, teacher_id: 3 },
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
      { id: 5, exam_id: 1, student_id: 4, subject_id: 1, marks_obtained: 95, max_marks: 100, grade: 'A+' },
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
  };
}

function getStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const init = initialData();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
  return init;
}

function setStore(store) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch {}
}

function nextId(arr) {
  return arr.length > 0 ? Math.max(...arr.map((x) => Number(x.id) || 0)) + 1 : 1;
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
  const cls = store.classes.find((c) => c.id == s.class_id);
  const sec = store.sections.find((x) => x.id == s.section_id);
  const par = store.parents.find((p) => p.id == s.parent_id);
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

export function handleLocalApi(config) {
  const method = (config.method || 'GET').toUpperCase();
  const rawUrl = (config.url || '').replace(/^\/api/, '');
  const path = rawUrl.split('?')[0];
  const params = config.params || {};
  let body = config.data || {};
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }

  // AUTH
  if (path === '/auth/login' && method === 'POST') {
    const u = (body.username || '').trim().toLowerCase();
    const p = body.password || '';
    const found = USERS.find((x) => x.username.toLowerCase() === u || x.email.toLowerCase() === u);
    if (!found || found.password !== p) {
      return { status: 401, data: { success: false, message: 'Invalid username or password' } };
    }
    const token = `local-demo-token-${found.id}-${found.role}`;
    return {
      status: 200,
      data: {
        success: true,
        message: 'Login successful',
        data: {
          token,
          user: { id: found.id, username: found.username, full_name: found.full_name, name: found.full_name, email: found.email, role: found.role },
        },
      },
    };
  }

  if (path === '/auth/me' && method === 'GET') {
    const tok = localStorage.getItem('token') || '';
    const parts = tok.split('-');
    const uid = Number(parts[3]) || 1;
    const found = USERS.find((u) => u.id === uid) || USERS[0];
    return {
      status: 200,
      data: { success: true, data: { id: found.id, username: found.username, full_name: found.full_name, name: found.full_name, email: found.email, role: found.role } },
    };
  }

  const store = getStore();
  let match;

  // DASHBOARD
  if (path === '/dashboard/stats' && method === 'GET') {
    const totalCollected = store.fees.reduce((a, f) => a + Number(f.paid_amount || 0), 0);
    return {
      status: 200,
      data: { success: true, totalStudents: store.students.length, totalTeachers: store.teachers.length, totalClasses: store.classes.length, totalFees: totalCollected },
    };
  }

  if (path === '/dashboard/charts' && method === 'GET') {
    const paidVal = store.fees.reduce((a, f) => a + Number(f.paid_amount || 0), 0);
    const pendingVal = store.fees.filter((f) => f.status !== 'Overdue').reduce((a, f) => a + Math.max(0, Number(f.amount) - Number(f.paid_amount)), 0);
    const overdueVal = store.fees.filter((f) => f.status === 'Overdue').reduce((a, f) => a + Math.max(0, Number(f.amount) - Number(f.paid_amount)), 0);
    return {
      status: 200,
      data: {
        success: true,
        attendance: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => ({ day, present: Math.max(1, store.students.length - (idx % 2)), absent: idx % 2 })),
        fees: [
          { name: 'Collected', value: paidVal || 100, color: '#10b981' },
          { name: 'Pending', value: pendingVal || 50, color: '#f59e0b' },
          { name: 'Overdue', value: overdueVal || 25, color: '#ef4444' },
        ],
        gender: [
          { name: 'Male', value: store.students.filter((s) => s.gender === 'Male').length || 1, color: '#4f46e5' },
          { name: 'Female', value: store.students.filter((s) => s.gender === 'Female').length || 1, color: '#ec4899' },
        ],
        classes: store.classes.map((c) => ({ name: c.class_name, students: store.students.filter((s) => s.class_id == c.id).length })),
        recentStudents: store.students.slice(-5).reverse().map((s) => {
          const e = enrichStudent(store, s);
          return { ...e, name: `${e.first_name} ${e.last_name}`, section: e.section_name };
        }),
        recentPayments: store.fees.slice(-5).reverse().map((f) => {
          const st = store.students.find((x) => x.id == f.student_id);
          const ft = store.fee_types.find((x) => x.id == f.fee_type_id);
          return { id: f.id, student_name: st ? `${st.first_name} ${st.last_name}` : 'Student', type: ft?.name || 'Tuition', amount: f.paid_amount || f.amount, method: f.payment_method, status: (f.status || 'unpaid').toLowerCase(), date: f.paid_date || f.created_at };
        }),
      },
    };
  }

  // CLASSES & SECTIONS
  if (path === '/classes' && method === 'GET') {
    const data = store.classes.map((c) => ({
      ...c,
      sections_count: store.sections.filter((s) => s.class_id == c.id).length,
      students_count: store.students.filter((st) => st.class_id == c.id).length,
    }));
    return { status: 200, data: { success: true, data } };
  }
  if (path === '/classes' && method === 'POST') {
    const name = body.class_name || body.name;
    const num = Number(body.numeric_name || body.numeric_value) || null;
    const cls = { id: nextId(store.classes), name, class_name: name, numeric_value: num, numeric_name: num, description: body.description || '' };
    store.classes.push(cls);
    (body.sections || []).forEach((sec) => {
      const sname = sec.section_name || sec.name || sec;
      if (sname) store.sections.push({ id: nextId(store.sections), class_id: cls.id, name: sname, section_name: sname, capacity: Number(sec.capacity) || 40 });
    });
    setStore(store);
    return { status: 201, data: { success: true, data: cls } };
  }
  if ((match = path.match(/^\/classes\/sections\/by-class\/(\d+)$/)) && method === 'GET') {
    const cid = Number(match[1]);
    return { status: 200, data: { success: true, data: store.sections.filter((s) => s.class_id === cid) } };
  }
  if ((match = path.match(/^\/classes\/(\d+)\/sections$/)) && method === 'GET') {
    const cid = Number(match[1]);
    const data = store.sections.filter((s) => s.class_id === cid).map((s) => ({ ...s, student_count: store.students.filter((st) => st.section_id === s.id).length }));
    return { status: 200, data: { success: true, data } };
  }
  if ((match = path.match(/^\/classes\/(\d+)\/sections$/)) && method === 'POST') {
    const cid = Number(match[1]);
    const sname = body.section_name || body.name;
    const sec = { id: nextId(store.sections), class_id: cid, name: sname, section_name: sname, capacity: Number(body.capacity) || 40 };
    store.sections.push(sec);
    setStore(store);
    return { status: 201, data: { success: true, data: sec } };
  }
  if ((match = path.match(/^\/classes\/sections\/(\d+)$/)) && method === 'PUT') {
    const sid = Number(match[1]);
    const sec = store.sections.find((s) => s.id === sid);
    if (sec) {
      const sname = body.section_name || body.name;
      if (sname) { sec.section_name = sname; sec.name = sname; }
      if (body.capacity !== undefined) sec.capacity = Number(body.capacity);
      setStore(store);
    }
    return { status: 200, data: { success: true, data: sec } };
  }
  if ((match = path.match(/^\/classes\/sections\/(\d+)$/)) && method === 'DELETE') {
    store.sections = store.sections.filter((s) => s.id !== Number(match[1]));
    setStore(store);
    return { status: 200, data: { success: true } };
  }
  if ((match = path.match(/^\/classes\/(\d+)$/)) && method === 'PUT') {
    const cls = store.classes.find((c) => c.id === Number(match[1]));
    if (cls) {
      const n = body.class_name || body.name;
      if (n) { cls.class_name = n; cls.name = n; }
      if (body.numeric_name !== undefined) { cls.numeric_name = Number(body.numeric_name); cls.numeric_value = Number(body.numeric_name); }
      if (body.description !== undefined) cls.description = body.description;
      setStore(store);
    }
    return { status: 200, data: { success: true, data: cls } };
  }
  if ((match = path.match(/^\/classes\/(\d+)$/)) && method === 'DELETE') {
    const cid = Number(match[1]);
    store.classes = store.classes.filter((c) => c.id !== cid);
    store.sections = store.sections.filter((s) => s.class_id !== cid);
    setStore(store);
    return { status: 200, data: { success: true } };
  }

  // STUDENTS
  if (path === '/students' && method === 'GET') {
    const page = Math.max(1, parseInt(params.page) || 1);
    const limit = Math.max(1, parseInt(params.limit) || 10);
    let list = store.students.map((s) => enrichStudent(store, s));
    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter((s) => `${s.first_name} ${s.last_name} ${s.admission_no} ${s.phone || ''}`.toLowerCase().includes(q));
    }
    if (params.class_id) list = list.filter((s) => s.class_id == params.class_id);
    if (params.section_id) list = list.filter((s) => s.section_id == params.section_id);
    if (params.status) list = list.filter((s) => (s.status || '').toLowerCase() === params.status.toLowerCase());
    list.sort((a, b) => b.id - a.id);
    const total = list.length;
    return { status: 200, data: { success: true, data: list.slice((page - 1) * limit, page * limit), pagination: { total, page, pages: Math.max(1, Math.ceil(total / limit)), limit } } };
  }
  if (path === '/students' && method === 'POST') {
    const id = nextId(store.students);
    const st = { id, admission_no: `ADM-${year}-${String(id).padStart(3, '0')}`, ...body, class_id: body.class_id ? Number(body.class_id) : null, section_id: body.section_id ? Number(body.section_id) : null, parent_id: body.parent_id ? Number(body.parent_id) : null, status: body.status || 'Active', created_at: new Date().toISOString() };
    store.students.push(st);
    setStore(store);
    return { status: 201, data: { success: true, data: enrichStudent(store, st) } };
  }
  if ((match = path.match(/^\/students\/(\d+)$/)) && method === 'GET') {
    const sid = Number(match[1]);
    const st = store.students.find((s) => s.id === sid);
    if (!st) return { status: 404, data: { success: false, message: 'Not found' } };
    const attRecs = store.attendance.filter((a) => a.student_id === sid);
    const recentResults = store.exam_results.filter((r) => r.student_id === sid).map((r) => ({ ...r, subject_name: store.subjects.find((x) => x.id == r.subject_id)?.subject_name || 'Subject', exam_name: store.examinations.find((x) => x.id == r.exam_id)?.exam_name || 'Exam' }));
    return { status: 200, data: { success: true, data: { ...enrichStudent(store, st), attendance_summary: { present: attRecs.filter((a) => a.status === 'Present').length, absent: attRecs.filter((a) => a.status === 'Absent').length, late: attRecs.filter((a) => a.status === 'Late').length, total: attRecs.length }, recent_results: recentResults } } };
  }
  if ((match = path.match(/^\/students\/(\d+)$/)) && method === 'PUT') {
    const sid = Number(match[1]);
    const idx = store.students.findIndex((s) => s.id === sid);
    if (idx !== -1) { store.students[idx] = { ...store.students[idx], ...body, id: sid }; setStore(store); }
    return { status: 200, data: { success: true, data: store.students[idx] } };
  }
  if ((match = path.match(/^\/students\/(\d+)$/)) && method === 'DELETE') {
    store.students = store.students.filter((s) => s.id !== Number(match[1]));
    setStore(store);
    return { status: 200, data: { success: true } };
  }

  // TEACHERS
  if (path === '/teachers' && method === 'GET') {
    const page = Math.max(1, parseInt(params.page) || 1);
    const limit = Math.max(1, parseInt(params.limit) || 10);
    let list = [...store.teachers];
    if (params.search) { const q = params.search.toLowerCase(); list = list.filter((t) => `${t.first_name} ${t.last_name} ${t.employee_id}`.toLowerCase().includes(q)); }
    if (params.status) list = list.filter((t) => (t.status || '').toLowerCase() === params.status.toLowerCase());
    return { status: 200, data: { success: true, data: list.slice((page - 1) * limit, page * limit), pagination: { total: list.length, page, pages: Math.max(1, Math.ceil(list.length / limit)), limit } } };
  }
  if (path === '/teachers' && method === 'POST') {
    const id = nextId(store.teachers);
    const tc = { id, employee_id: `EMP-${String(id).padStart(3, '0')}`, ...body, status: body.status || 'Active' };
    store.teachers.push(tc); setStore(store);
    return { status: 201, data: { success: true, data: tc } };
  }
  if ((match = path.match(/^\/teachers\/(\d+)$/)) && method === 'GET') {
    const tid = Number(match[1]);
    const tc = store.teachers.find((t) => t.id === tid);
    if (!tc) return { status: 404, data: { success: false } };
    return { status: 200, data: { success: true, data: { ...tc, subjects: store.subjects.filter((s) => s.teacher_id === tid), timetable: store.timetable.filter((tt) => tt.teacher_id === tid) } } };
  }
  if ((match = path.match(/^\/teachers\/(\d+)$/)) && method === 'PUT') {
    const tid = Number(match[1]);
    const idx = store.teachers.findIndex((t) => t.id === tid);
    if (idx !== -1) { store.teachers[idx] = { ...store.teachers[idx], ...body, id: tid }; setStore(store); }
    return { status: 200, data: { success: true, data: store.teachers[idx] } };
  }
  if ((match = path.match(/^\/teachers\/(\d+)$/)) && method === 'DELETE') {
    store.teachers = store.teachers.filter((t) => t.id !== Number(match[1])); setStore(store);
    return { status: 200, data: { success: true } };
  }

  // ATTENDANCE
  if (path === '/attendance/today-stats' && method === 'GET') {
    const recs = store.attendance.filter((a) => a.date === today);
    return { status: 200, data: { success: true, data: { present: recs.filter((a) => a.status === 'Present').length, absent: recs.filter((a) => a.status === 'Absent').length, late: recs.filter((a) => a.status === 'Late').length, not_marked: Math.max(0, store.students.length - recs.length) } } };
  }
  if ((path === '/attendance/report' || path === '/reports/attendance') && method === 'GET') {
    let students = store.students;
    if (params.class_id) students = students.filter((s) => s.class_id == params.class_id);
    if (params.section_id) students = students.filter((s) => s.section_id == params.section_id);
    const rows = students.map((s) => {
      const recs = store.attendance.filter((a) => a.student_id === s.id);
      const present = recs.filter((a) => a.status === 'Present').length;
      const absent = recs.filter((a) => a.status === 'Absent').length;
      const late = recs.filter((a) => a.status === 'Late').length;
      const excused = recs.filter((a) => a.status === 'Excused').length;
      const percentage = recs.length > 0 ? Math.round(((present + late) / recs.length) * 100) : 100;
      return { id: s.id, student_id: s.id, admission_no: s.admission_no, student_name: `${s.first_name} ${s.last_name}`, class_name: store.classes.find((c) => c.id == s.class_id)?.class_name || '-', total_days: recs.length, present, absent, late, excused, percentage };
    });
    const averageRate = rows.length > 0 ? Math.round(rows.reduce((a, r) => a + r.percentage, 0) / rows.length) : 0;
    return { status: 200, data: { success: true, data: rows, averageRate } };
  }
  if (path === '/attendance' && method === 'GET') {
    let students = store.students;
    if (params.class_id) students = students.filter((s) => s.class_id == params.class_id);
    if (params.section_id) students = students.filter((s) => s.section_id == params.section_id);
    const date = params.date || today;
    return { status: 200, data: { success: true, data: students.map((s) => { const rec = store.attendance.find((a) => a.student_id === s.id && a.date === date); return { student_id: s.id, admission_no: s.admission_no, first_name: s.first_name, last_name: s.last_name, status: rec?.status || null, remarks: rec?.remarks || '' }; }) } };
  }
  if (path === '/attendance' && method === 'POST') {
    const date = body.date || today;
    (body.records || []).forEach((r) => {
      const idx = store.attendance.findIndex((a) => a.student_id == r.student_id && a.date === date);
      if (idx !== -1) { store.attendance[idx].status = r.status; store.attendance[idx].remarks = r.remarks || ''; }
      else store.attendance.push({ id: nextId(store.attendance), student_id: Number(r.student_id), class_id: Number(body.class_id) || null, section_id: Number(body.section_id) || null, date, status: r.status, remarks: r.remarks || '' });
    });
    setStore(store);
    return { status: 200, data: { success: true } };
  }

  // EXAMINATIONS
  if (path === '/examinations' && method === 'GET') {
    let list = store.examinations.map((ex) => ({ ...ex, class_name: store.classes.find((c) => c.id == ex.class_id)?.class_name || '-' }));
    if (params.exam_type) list = list.filter((e) => e.exam_type === params.exam_type);
    if (params.class_id) list = list.filter((e) => e.class_id == params.class_id);
    if (params.status) list = list.filter((e) => e.status === params.status);
    return { status: 200, data: { success: true, data: list, pagination: { total: list.length, page: 1, pages: 1, limit: 10 } } };
  }
  if (path === '/examinations' && method === 'POST') {
    const ex = { id: nextId(store.examinations), ...body, name: body.exam_name || body.name, class_id: Number(body.class_id) };
    store.examinations.push(ex); setStore(store);
    return { status: 201, data: { success: true, data: ex } };
  }
  if ((match = path.match(/^\/examinations\/(\d+)$/)) && method === 'PUT') {
    const idx = store.examinations.findIndex((e) => e.id === Number(match[1]));
    if (idx !== -1) { store.examinations[idx] = { ...store.examinations[idx], ...body }; setStore(store); }
    return { status: 200, data: { success: true, data: store.examinations[idx] } };
  }
  if ((match = path.match(/^\/examinations\/(\d+)$/)) && method === 'DELETE') {
    store.examinations = store.examinations.filter((e) => e.id !== Number(match[1])); setStore(store);
    return { status: 200, data: { success: true } };
  }
  if ((match = path.match(/^\/examinations\/(\d+)\/results$/)) && method === 'GET') {
    const eid = Number(match[1]);
    const exam = store.examinations.find((e) => e.id === eid);
    if (!exam) return { status: 404, data: { success: false } };
    const subjects = store.subjects.filter((s) => s.class_id == exam.class_id);
    const students = store.students.filter((s) => s.class_id == exam.class_id).map((st) => {
      const results = {}; let total = 0; let maxTotal = 0;
      subjects.forEach((sub) => {
        const r = store.exam_results.find((x) => x.exam_id === eid && x.student_id === st.id && x.subject_id === sub.id);
        if (r) { results[sub.id] = r; total += Number(r.marks_obtained); maxTotal += Number(r.max_marks); }
      });
      return { id: st.id, name: `${st.first_name} ${st.last_name}`, results, total, max_total: maxTotal, percentage: maxTotal > 0 ? Math.round((total / maxTotal) * 100) : 0, grade: calcGrade(total, maxTotal || 100) };
    }).sort((a, b) => b.total - a.total);
    students.forEach((s, i) => { s.rank = i + 1; });
    return { status: 200, data: { success: true, data: { exam: { ...exam, class_name: store.classes.find((c) => c.id == exam.class_id)?.class_name || '' }, subjects, students } } };
  }
  if ((match = path.match(/^\/examinations\/(\d+)\/results$/)) && method === 'POST') {
    const eid = Number(match[1]); const subId = Number(body.subject_id);
    (body.results || []).forEach((r) => {
      const idx = store.exam_results.findIndex((x) => x.exam_id === eid && x.student_id == r.student_id && x.subject_id === subId);
      const grade = calcGrade(r.marks_obtained, r.max_marks || 100);
      if (idx !== -1) { store.exam_results[idx].marks_obtained = Number(r.marks_obtained); store.exam_results[idx].max_marks = Number(r.max_marks || 100); store.exam_results[idx].grade = grade; }
      else store.exam_results.push({ id: nextId(store.exam_results), exam_id: eid, student_id: Number(r.student_id), subject_id: subId, marks_obtained: Number(r.marks_obtained), max_marks: Number(r.max_marks || 100), grade });
    });
    setStore(store);
    return { status: 200, data: { success: true } };
  }
  if ((match = path.match(/^\/examinations\/(\d+)\/results\/(\d+)$/)) && method === 'GET') {
    const eid = Number(match[1]); const sid = Number(match[2]);
    const exam = store.examinations.find((e) => e.id === eid);
    const student = store.students.find((s) => s.id === sid);
    const results = store.exam_results.filter((r) => r.exam_id === eid && r.student_id === sid).map((r) => ({ ...r, subject_name: store.subjects.find((s) => s.id == r.subject_id)?.subject_name || 'Subject' }));
    const total = results.reduce((a, r) => a + Number(r.marks_obtained), 0);
    const max_total = results.reduce((a, r) => a + Number(r.max_marks), 0);
    return { status: 200, data: { success: true, data: { exam: { ...exam, class_name: store.classes.find((c) => c.id == exam?.class_id)?.class_name || '' }, student, results, total, max_total, percentage: max_total > 0 ? Math.round((total / max_total) * 100) : 0, grade: calcGrade(total, max_total || 100), rank: 1 } } };
  }

  // FEES & FEE TYPES
  if (path === '/fee-types' && method === 'GET') return { status: 200, data: { success: true, data: store.fee_types } };
  if (path === '/fee-types' && method === 'POST') {
    const ft = { id: nextId(store.fee_types), ...body, amount: Number(body.amount) };
    store.fee_types.push(ft); setStore(store);
    return { status: 201, data: { success: true, data: ft } };
  }
  if ((match = path.match(/^\/fee-types\/(\d+)$/)) && method === 'PUT') {
    const idx = store.fee_types.findIndex((f) => f.id === Number(match[1]));
    if (idx !== -1) { store.fee_types[idx] = { ...store.fee_types[idx], ...body, amount: Number(body.amount ?? store.fee_types[idx].amount) }; setStore(store); }
    return { status: 200, data: { success: true, data: store.fee_types[idx] } };
  }
  if ((match = path.match(/^\/fee-types\/(\d+)$/)) && method === 'DELETE') {
    store.fee_types = store.fee_types.filter((f) => f.id !== Number(match[1])); setStore(store);
    return { status: 200, data: { success: true } };
  }
  if (path === '/fees' && method === 'GET') {
    let list = store.fees.map((f) => {
      const st = store.students.find((s) => s.id == f.student_id);
      return { ...f, student_name: st ? `${st.first_name} ${st.last_name}` : 'Unknown', admission_no: st?.admission_no || '', class_id: st?.class_id, fee_type_name: store.fee_types.find((x) => x.id == f.fee_type_id)?.name || 'Fee' };
    });
    if (params.search) { const q = params.search.toLowerCase(); list = list.filter((f) => `${f.student_name} ${f.receipt_no}`.toLowerCase().includes(q)); }
    if (params.class_id) list = list.filter((f) => f.class_id == params.class_id);
    if (params.status) list = list.filter((f) => (f.status || '').toLowerCase() === params.status.toLowerCase());
    return {
      status: 200,
      data: {
        success: true,
        data: list,
        summary: {
          totalCollected: store.fees.reduce((a, f) => a + Number(f.paid_amount || 0), 0),
          totalPending: store.fees.reduce((a, f) => a + Math.max(0, Number(f.amount) - Number(f.paid_amount)), 0),
          overdueCount: store.fees.filter((f) => f.status === 'Overdue').length,
        },
        pagination: { total: list.length, page: 1, pages: 1, limit: 10 },
      },
    };
  }
  if (path === '/fees' && method === 'POST') {
    const id = nextId(store.fees);
    const amount = Number(body.amount) || 0; const paid = Number(body.paid_amount) || 0;
    const fee = { id, receipt_no: `RCP-${year}-${String(id).padStart(3, '0')}`, ...body, student_id: Number(body.student_id), fee_type_id: Number(body.fee_type_id), amount, paid_amount: paid, status: paid >= amount && amount > 0 ? 'Paid' : paid > 0 ? 'Partial' : 'Unpaid', paid_date: paid > 0 ? today : null, created_at: new Date().toISOString() };
    store.fees.push(fee); setStore(store);
    return { status: 201, data: { success: true, data: fee } };
  }
  if ((match = path.match(/^\/fees\/(\d+)\/pay$/)) && method === 'PUT') {
    const fee = store.fees.find((f) => f.id === Number(match[1]));
    if (fee) {
      fee.paid_amount = Number(fee.paid_amount || 0) + Number(body.amount || 0);
      fee.payment_method = body.payment_method || fee.payment_method;
      fee.paid_date = today;
      fee.status = fee.paid_amount >= fee.amount ? 'Paid' : 'Partial';
      setStore(store);
    }
    return { status: 200, data: { success: true, data: fee } };
  }
  if ((match = path.match(/^\/fees\/(\d+)\/receipt$/)) && method === 'GET') {
    const fee = store.fees.find((f) => f.id === Number(match[1]));
    if (!fee) return { status: 404, data: { success: false } };
    const st = store.students.find((s) => s.id == fee.student_id);
    return { status: 200, data: { success: true, data: { ...fee, student_name: st ? `${st.first_name} ${st.last_name}` : 'Student', admission_no: st?.admission_no || '', class_name: store.classes.find((c) => c.id == st?.class_id)?.class_name || '', section_name: store.sections.find((s) => s.id == st?.section_id)?.section_name || '', fee_type_name: store.fee_types.find((x) => x.id == fee.fee_type_id)?.name || 'Fee' } } };
  }
  if ((match = path.match(/^\/fees\/(\d+)$/)) && method === 'DELETE') {
    store.fees = store.fees.filter((f) => f.id !== Number(match[1])); setStore(store);
    return { status: 200, data: { success: true } };
  }

  // PARENTS & PORTAL
  if (path === '/parents/portal/my-children' && method === 'GET') {
    const parent = store.parents[0];
    const children = store.students.filter((s) => s.parent_id === parent.id).map((child) => {
      const recs = store.attendance.filter((a) => a.student_id === child.id);
      const present = recs.filter((a) => a.status === 'Present').length;
      const absent = recs.filter((a) => a.status === 'Absent').length;
      const late = recs.filter((a) => a.status === 'Late').length;
      return {
        ...child,
        class_name: store.classes.find((c) => c.id == child.class_id)?.class_name || '',
        section_name: store.sections.find((s) => s.id == child.section_id)?.section_name || '',
        attendance: { present, absent, late, total: recs.length, percentage: recs.length > 0 ? Math.round(((present + late) / recs.length) * 100) : 100 },
        recent_results: store.exam_results.filter((r) => r.student_id === child.id).map((r) => ({ ...r, subject_name: store.subjects.find((x) => x.id == r.subject_id)?.subject_name || 'Subject' })),
        unpaid_fees: store.fees.filter((f) => f.student_id === child.id && f.status !== 'Paid'),
      };
    });
    return { status: 200, data: { success: true, data: { parent, children } } };
  }
  if (path === '/parents' && method === 'GET') {
    let list = store.parents.map((p) => ({ ...p, children_count: store.students.filter((s) => s.parent_id === p.id).length }));
    if (params.search) { const q = params.search.toLowerCase(); list = list.filter((p) => `${p.first_name} ${p.last_name} ${p.phone}`.toLowerCase().includes(q)); }
    return { status: 200, data: { success: true, data: list, pagination: { total: list.length, page: 1, pages: 1, limit: 10 } } };
  }
  if (path === '/parents' && method === 'POST') {
    const par = { id: nextId(store.parents), ...body, created_at: new Date().toISOString() };
    store.parents.push(par); setStore(store);
    return { status: 201, data: { success: true, data: par } };
  }
  if ((match = path.match(/^\/parents\/(\d+)$/)) && method === 'GET') {
    const pid = Number(match[1]);
    const par = store.parents.find((p) => p.id === pid);
    return { status: 200, data: { success: true, data: { ...par, children: store.students.filter((s) => s.parent_id === pid).map((s) => enrichStudent(store, s)) } } };
  }
  if ((match = path.match(/^\/parents\/(\d+)$/)) && method === 'PUT') {
    const idx = store.parents.findIndex((p) => p.id === Number(match[1]));
    if (idx !== -1) { store.parents[idx] = { ...store.parents[idx], ...body }; setStore(store); }
    return { status: 200, data: { success: true, data: store.parents[idx] } };
  }
  if ((match = path.match(/^\/parents\/(\d+)$/)) && method === 'DELETE') {
    store.parents = store.parents.filter((p) => p.id !== Number(match[1])); setStore(store);
    return { status: 200, data: { success: true } };
  }

  // TIMETABLE
  if (path === '/timetable' && method === 'GET') {
    let list = [...store.timetable];
    if (params.class_id) list = list.filter((x) => x.class_id == params.class_id);
    if (params.section_id) list = list.filter((x) => x.section_id == params.section_id);
    if (params.teacher_id) list = list.filter((x) => x.teacher_id == params.teacher_id);
    return { status: 200, data: { success: true, data: list.map((tt) => ({ ...tt, subject_name: store.subjects.find((s) => s.id == tt.subject_id)?.subject_name || `Subject #${tt.subject_id}`, teacher_name: (() => { const tc = store.teachers.find((t) => t.id == tt.teacher_id); return tc ? `${tc.first_name} ${tc.last_name}` : 'Teacher'; })() })) } };
  }
  if (path === '/timetable' && method === 'POST') {
    const entry = { id: nextId(store.timetable), ...body, class_id: Number(body.class_id), section_id: body.section_id ? Number(body.section_id) : null, subject_id: Number(body.subject_id), teacher_id: Number(body.teacher_id) };
    store.timetable.push(entry); setStore(store);
    return { status: 201, data: { success: true, data: entry } };
  }
  if ((match = path.match(/^\/timetable\/(\d+)$/)) && method === 'DELETE') {
    store.timetable = store.timetable.filter((x) => x.id !== Number(match[1])); setStore(store);
    return { status: 200, data: { success: true } };
  }

  // REPORTS
  if (path === '/reports/students' && method === 'GET') {
    let list = store.students.map((s) => enrichStudent(store, s));
    if (params.class_id) list = list.filter((s) => s.class_id == params.class_id);
    if (params.section_id) list = list.filter((s) => s.section_id == params.section_id);
    if (params.status) list = list.filter((s) => (s.status || '').toLowerCase() === params.status.toLowerCase());
    if (params.gender) list = list.filter((s) => (s.gender || '').toLowerCase() === params.gender.toLowerCase());
    return { status: 200, data: { success: true, data: list } };
  }
  if (path === '/reports/examination' && method === 'GET') {
    const exam = store.examinations.find((e) => e.id == params.exam_id) || store.examinations[0];
    const students = store.students.filter((s) => s.class_id == exam?.class_id).map((st) => {
      const resList = store.exam_results.filter((r) => r.exam_id === exam.id && r.student_id === st.id);
      const total = resList.reduce((a, r) => a + Number(r.marks_obtained), 0);
      const maxTotal = resList.reduce((a, r) => a + Number(r.max_marks), 0);
      return { id: st.id, name: `${st.first_name} ${st.last_name}`, total, percentage: maxTotal > 0 ? Math.round((total / maxTotal) * 100) : 0, grade: calcGrade(total, maxTotal || 100) };
    }).sort((a, b) => b.total - a.total);
    const gradeDistribution = {};
    students.forEach((s) => { gradeDistribution[s.grade] = (gradeDistribution[s.grade] || 0) + 1; });
    return { status: 200, data: { success: true, data: { exam: { ...exam, class_name: store.classes.find((c) => c.id == exam?.class_id)?.class_name || '' }, students, gradeDistribution } } };
  }
  if (path === '/reports/fees' && method === 'GET') {
    let list = store.fees.map((f) => { const st = store.students.find((s) => s.id == f.student_id); return { ...f, student: st, class_name: store.classes.find((c) => c.id == st?.class_id)?.class_name || '' }; });
    if (params.class_id) list = list.filter((f) => f.student?.class_id == params.class_id);
    if (params.status) list = list.filter((f) => (f.status || '').toLowerCase() === params.status.toLowerCase());
    const total_charged = list.reduce((a, f) => a + Number(f.amount), 0);
    const total_collected = list.reduce((a, f) => a + Number(f.paid_amount), 0);
    return {
      status: 200,
      data: {
        success: true,
        data: {
          summary: { total_charged, total_collected, total_outstanding: Math.max(0, total_charged - total_collected), overdue_count: list.filter((f) => f.status === 'Overdue').length },
          byType: store.fee_types.map((ft) => { const sub = list.filter((f) => f.fee_type_id === ft.id); const c = sub.reduce((a, f) => a + Number(f.amount), 0); const p = sub.reduce((a, f) => a + Number(f.paid_amount), 0); return { name: ft.name, charged: c, collected: p, outstanding: Math.max(0, c - p) }; }),
          byStudent: list.map((f) => ({ student_name: f.student ? `${f.student.first_name} ${f.student.last_name}` : 'Student', admission_no: f.student?.admission_no || '', class_name: f.class_name, total: f.amount, paid: f.paid_amount, balance: Math.max(0, Number(f.amount) - Number(f.paid_amount)), status: f.status })),
        },
      },
    };
  }

  return { status: 404, data: { success: false, message: 'Endpoint not found' } };
}
