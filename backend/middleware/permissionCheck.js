const db = require('../config/database');

const METHOD_TO_COL = {
  GET: 'can_view',
  HEAD: 'can_view',
  POST: 'can_create',
  PUT: 'can_edit',
  PATCH: 'can_edit',
  DELETE: 'can_delete',
};

function normalizeApiPath(reqOrPath) {
  if (typeof reqOrPath === 'string') {
    return reqOrPath.split('?')[0].replace(/^\/api/, '').toLowerCase();
  }
  const full = `${reqOrPath.baseUrl || ''}${reqOrPath.path || ''}` || reqOrPath.originalUrl || '';
  return full.split('?')[0].replace(/^\/api/, '').toLowerCase();
}

function resolveModuleFromPath(reqOrPath) {
  const p = normalizeApiPath(reqOrPath);
  if (p.startsWith('/students')) return 'students';
  if (p.startsWith('/teachers')) return 'teachers';
  if (p.startsWith('/classes')) return 'classes';
  if (p.startsWith('/attendance')) return 'attendance';
  if (p.startsWith('/examinations')) return 'examinations';
  if (p.startsWith('/fees') || p.startsWith('/fee-types')) return 'fees';
  if (p.startsWith('/parents')) return 'parents';
  if (p.startsWith('/timetable')) return 'timetable';
  if (p.startsWith('/reports')) return 'reports';
  if (
    p.startsWith('/settings') ||
    p.startsWith('/academic-years') ||
    p.startsWith('/audit-logs') ||
    p.startsWith('/backup') ||
    p.startsWith('/migrations')
  ) {
    return 'settings';
  }
  return null;
}

function isBypassedForPermissionMatrix(reqOrPath, method, user) {
  const p = normalizeApiPath(reqOrPath);
  if (p.startsWith('/auth') || p === '/health') return { bypass: true, allow: true };
  if (p === '/permissions/my' && method === 'GET') return { bypass: true, allow: true };
  if (p.startsWith('/permissions')) {
    return { bypass: true, allow: user?.role === 'admin' };
  }
  if (p.startsWith('/notifications')) {
    if (method === 'GET' || p.includes('/read')) return { bypass: true, allow: true };
    return { bypass: true, allow: user?.role === 'admin' };
  }
  if (p === '/parents/portal/my-children' && user?.role === 'parent') {
    return { bypass: true, allow: true };
  }
  if (p.startsWith('/dashboard')) {
    return { bypass: true, allow: user?.role === 'admin' || user?.role === 'teacher' };
  }
  return { bypass: false, allow: false };
}

async function checkPermissionRule(role, moduleName, actionCol, localPermissions = null) {
  if (!moduleName || !actionCol) return true;
  let rule = null;
  if (global.dbConnected) {
    try {
      const [rows] = await db.query(
        'SELECT can_view, can_create, can_edit, can_delete FROM role_permissions WHERE role = ? AND module = ? LIMIT 1',
        [role, moduleName]
      );
      if (rows.length > 0) rule = rows[0];
    } catch (err) {
      console.warn('Permission check DB fallback:', err.message);
      return role === 'admin';
    }
  } else if (Array.isArray(localPermissions)) {
    rule = localPermissions.find((rp) => rp.role === role && rp.module === moduleName) || null;
  }

  if (!rule) return false;
  return Boolean(rule[actionCol]);
}

function enforcePermissionMiddleware(getLocalPermissions = null) {
  return async (req, res, next) => {
    try {
      const method = (req.method || 'GET').toUpperCase();
      const bypass = isBypassedForPermissionMatrix(req, method, req.user);
      if (bypass.bypass) {
        if (!bypass.allow) {
          return res.status(403).json({
            success: false,
            message: 'Access denied. You do not have permission to perform this action.',
          });
        }
        return next();
      }

      const mod = resolveModuleFromPath(req);
      if (!mod) return next();

      const col = METHOD_TO_COL[method] || 'can_view';
      const localPerms = typeof getLocalPermissions === 'function' ? getLocalPermissions() : req.localPermissions;
      const allowed = await checkPermissionRule(req.user?.role, mod, col, localPerms);
      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: `Permission denied: ${req.user?.role || 'user'} lacks ${col.replace('can_', '')} permission for ${mod}.`,
        });
      }
      return next();
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  };
}

module.exports = {
  METHOD_TO_COL,
  normalizeApiPath,
  resolveModuleFromPath,
  isBypassedForPermissionMatrix,
  checkPermissionRule,
  enforcePermissionMiddleware,
};
