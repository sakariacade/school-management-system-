const {
  METHOD_TO_COL,
  resolveModuleFromPath,
  isBypassedForPermissionMatrix,
  checkPermissionRule,
} = require('./permissionCheck');

const roleCheck = (...roles) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    const method = (req.method || 'GET').toUpperCase();
    const bypass = isBypassedForPermissionMatrix(req, method, req.user);
    if (bypass.bypass) {
      if (bypass.allow) return next();
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have permission to perform this action.',
      });
    }

    // Dynamic permission matrix check takes precedence over static role lists
    const mod = resolveModuleFromPath(req);
    if (mod && global.dbConnected) {
      const col = METHOD_TO_COL[method] || 'can_view';
      const allowed = await checkPermissionRule(req.user.role, mod, col);
      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: `Permission denied: ${req.user.role} lacks ${col.replace('can_', '')} permission for ${mod}.`,
        });
      }
      return next();
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have permission to perform this action.',
      });
    }
    return next();
  };
};

module.exports = roleCheck;
