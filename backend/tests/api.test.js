const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');

let server;
let baseUrl;
let token;
let snapshot;

async function req(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  if (token && !opts.noAuth) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method: opts.method || 'GET',
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, json };
}

describe('Dugsi Academy SMS — Automated API Suite', () => {
  before(async () => {
    global.dbConnected = false;
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    // Restore original snapshot so tests leave clean data
    if (snapshot && token) {
      await req('/api/backup/restore', { method: 'POST', body: { backup: snapshot } });
    }
    if (server) await new Promise((r) => server.close(r));
  });

  it('rejects invalid login credentials', async () => {
    const res = await req('/api/auth/login', {
      method: 'POST',
      noAuth: true,
      body: { username: 'admin', password: 'wrong-password' },
    });
    assert.equal(res.status, 401);
    assert.equal(res.json.success, false);
  });

  it('logs in with valid admin credentials and returns JWT', async () => {
    const res = await req('/api/auth/login', {
      method: 'POST',
      noAuth: true,
      body: { username: 'admin', password: 'admin123' },
    });
    assert.equal(res.status, 200);
    assert.equal(res.json.success, true);
    assert.ok(res.json.data.token);
    token = res.json.data.token;
  });

  it('exports full database backup snapshot before mutations', async () => {
    const res = await req('/api/backup/export');
    assert.equal(res.status, 200);
    assert.equal(res.json.success, true);
    assert.ok(res.json.data.tables.students);
    snapshot = res.json.data;
  });

  it('returns dashboard stats and classes', async () => {
    const stats = await req('/api/dashboard/stats');
    assert.equal(stats.status, 200);
    assert.equal(stats.json.success, true);
    assert.ok(typeof stats.json.totalStudents === 'number');

    const classes = await req('/api/classes');
    assert.equal(classes.status, 200);
    assert.ok(classes.json.data.length >= 1);
    assert.ok('sections_count' in classes.json.data[0]);
  });

  it('creates, updates, and deletes a student', async () => {
    const created = await req('/api/students', {
      method: 'POST',
      body: { first_name: 'Test', last_name: 'Arday', gender: 'Male', class_id: 1, section_id: 1 },
    });
    assert.equal(created.status, 201);
    const sid = created.json.data.id;
    assert.ok(sid);

    const fetched = await req(`/api/students/${sid}`);
    assert.equal(fetched.status, 200);
    assert.equal(fetched.json.data.first_name, 'Test');

    const updated = await req(`/api/students/${sid}`, {
      method: 'PUT',
      body: { first_name: 'UpdatedTest' },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.json.data.first_name, 'UpdatedTest');

    const removed = await req(`/api/students/${sid}`, { method: 'DELETE' });
    assert.equal(removed.status, 200);
  });

  it('manages school settings and records audit log', async () => {
    const getRes = await req('/api/settings');
    assert.equal(getRes.status, 200);

    const putRes = await req('/api/settings', {
      method: 'PUT',
      body: { school_motto: 'Automated Test Motto' },
    });
    assert.equal(putRes.status, 200);
    assert.equal(putRes.json.data.school_motto, 'Automated Test Motto');

    const logs = await req('/api/audit-logs');
    assert.equal(logs.status, 200);
    assert.ok(logs.json.data.some((l) => l.entity_type === 'school_settings'));
  });

  it('manages academic years, permissions, notifications, and migrations', async () => {
    const ay = await req('/api/academic-years', {
      method: 'POST',
      body: { name: '2028-2029', start_date: '2028-09-01', end_date: '2029-06-30', is_current: false },
    });
    assert.equal(ay.status, 201);
    const delAy = await req(`/api/academic-years/${ay.json.data.id}`, { method: 'DELETE' });
    assert.equal(delAy.status, 200);

    const perm = await req('/api/permissions');
    assert.equal(perm.status, 200);
    assert.ok(perm.json.data.length > 0);

    const notif = await req('/api/notifications', {
      method: 'POST',
      body: { title: 'Test Notice', message: 'Automated check', target_role: 'all', type: 'info' },
    });
    assert.equal(notif.status, 201);
    await req(`/api/notifications/${notif.json.data.id}`, { method: 'DELETE' });

    const migs = await req('/api/migrations');
    assert.equal(migs.status, 200);
    assert.ok(migs.json.data.length >= 2);
  });

  it('returns advanced analytics reports', async () => {
    const adv = await req('/api/reports/advanced');
    assert.equal(adv.status, 200);
    assert.ok(Array.isArray(adv.json.data.classPerformance));
    assert.ok(Array.isArray(adv.json.data.teacherWorkload));
  });
});
