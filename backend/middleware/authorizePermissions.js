const authorizePermissions = (...requiredPermissions) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }

  const userPermissions = req.user.permissions || {};
  const hasAccess = requiredPermissions.every((permission) => Boolean(userPermissions[permission]));

  if (!hasAccess) {
    return res.status(403).json({ success: false, message: 'You do not have permission to perform this action.' });
  }

  return next();
};

module.exports = authorizePermissions;
