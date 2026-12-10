const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');

let server;
let baseUrl;
let token;
let teacherToken;
let snapshot;

async function req(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  const activeToken = opts.token !== undefined ? opts.token : token;
  if (activeToken && !opts.noAuth) headers.Authorization = `Bearer ${activeToken}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method: opts.method || 'GET',
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, json };
}

describe('Dugsi Academy SMS — Security, Permissions, Backup & API Suite', () => {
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
    if (snapshot && token) {
      await req('/api/backup/restore', { method: 'POST', body: { backup: snapshot } });
    }
    if (server) await new Promise((r) => server.close(r));
  });

  it('rejects weak/invalid login credentials and enforces rate limiting', async () => {
    const res1 = await req('/api/auth/login', {
      method: 'POST',
      noAuth: true,
      body: { username: 'admin', password: 'wrong-password' },
    });
    assert.equal(res1.status, 401);

    // Rate limit check on repeated failures for a probe username
    for (let i = 0; i < 5; i++) {
      await req('/api/auth/login', {
        method: 'POST',
        noAuth: true,
        body: { username: 'rate_probe', password: 'bad' },
      });
    }
    const locked = await req('/api/auth/login', {
      method: 'POST',
      noAuth: true,
      body: { username: 'rate_probe', password: 'bad' },
    });
    assert.equal(locked.status, 429);
  });

  it('logs in admin & teacher with hashed credentials and issues JWTs', async () => {
    const adminRes = await req('/api/auth/login', {
      method: 'POST',
      noAuth: true,
      body: { username: 'admin', password: 'Dugsi@Admin#2026' },
    });
    assert.equal(adminRes.status, 200);
    assert.ok(adminRes.json.data.token);
    token = adminRes.json.data.token;

    const teacherRes = await req('/api/auth/login', {
      method: 'POST',
      noAuth: true,
      body: { username: 'teacher1', password: 'Dugsi@Teacher#2026' },
    });
    assert.equal(teacherRes.status, 200);
    teacherToken = teacherRes.json.data.token;
  });

  it('exports full backup including users and audit_logs', async () => {
    const res = await req('/api/backup/export');
    assert.equal(res.status, 200);
    const tables = res.json.data.tables;
    assert.ok(Array.isArray(tables.users) && tables.users.length >= 3);
    assert.ok(Array.isArray(tables.audit_logs));
    assert.ok(Array.isArray(tables.students));
    assert.ok(tables.users.every((u) => String(u.password || '').startsWith('$2')));
    snapshot = res.json.data;
  });

  it('enforces dynamic RBAC permission matrix on API endpoints', async () => {
    // Teacher cannot delete attendance or view fees by default
    const deniedFees = await req('/api/fees', { token: teacherToken });
    assert.equal(deniedFees.status, 403);

    // Admin grants teacher view permission on fees -> API immediately allows it
    const permList = (await req('/api/permissions')).json.data;
    const updated = permList.map((p) =>
      p.role === 'teacher' && p.module === 'fees' ? { ...p, can_view: 1 } : p
    );
    if (!updated.some((p) => p.role === 'teacher' && p.module === 'fees')) {
      updated.push({ role: 'teacher', module: 'fees', can_view: 1, can_create: 0, can_edit: 0, can_delete: 0 });
    }
    const savePerm = await req('/api/permissions', { method: 'PUT', body: { permissions: updated } });
    assert.equal(savePerm.status, 200);

    const allowedFees = await req('/api/fees', { token: teacherToken });
    assert.equal(allowedFees.status, 200);

    // Teacher still cannot create fees because can_create is 0
    const deniedCreateFee = await req('/api/fees', { method: 'POST', token: teacherToken, body: { student_id: 1, fee_type_id: 1, amount: 50 } });
    assert.equal(deniedCreateFee.status, 403);
  });

  it('supports password change with complexity rules', async () => {
    const weak = await req('/api/auth/change-password', {
      method: 'POST',
      body: { current_password: 'Dugsi@Admin#2026', new_password: '123' },
    });
    assert.equal(weak.status, 400);

    const ok = await req('/api/auth/change-password', {
      method: 'POST',
      body: { current_password: 'Dugsi@Admin#2026', new_password: 'NewStrongPass99' },
    });
    assert.equal(ok.status, 200);

    const loginNew = await req('/api/auth/login', {
      method: 'POST',
      noAuth: true,
      body: { username: 'admin', password: 'NewStrongPass99' },
    });
    assert.equal(loginNew.status, 200);
  });

  it('creates, updates, deletes student and logs audit trail', async () => {
    const created = await req('/api/students', {
      method: 'POST',
      body: { first_name: 'Test', last_name: 'Arday', gender: 'Male', class_id: 1, section_id: 1 },
    });
    assert.equal(created.status, 201);
    const sid = created.json.data.id;
    await req(`/api/students/${sid}`, { method: 'PUT', body: { first_name: 'UpdatedTest' } });
    await req(`/api/students/${sid}`, { method: 'DELETE' });

    const logs = await req('/api/audit-logs');
    assert.equal(logs.status, 200);
    assert.ok(logs.json.data.length > 0);
  });

  it('returns academic years, migrations, and advanced reports', async () => {
    const ay = await req('/api/academic-years');
    assert.equal(ay.status, 200);
    assert.ok(ay.json.data.some((y) => y.is_current === 1));

    const migs = await req('/api/migrations');
    assert.equal(migs.status, 200);
    assert.ok(migs.json.data.length >= 2);

    const adv = await req('/api/reports/advanced');
    assert.equal(adv.status, 200);
    assert.ok(Array.isArray(adv.json.data.classPerformance));
  });
});
