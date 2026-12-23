const jwt = require('jsonwebtoken');

function verifyTokenOptional(req, _res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.slice(7);
  try {
    req.authUser = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
  } catch {
    req.authUser = null;
  }
  next();
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization token required' });
  }
  const token = authHeader.slice(7);
  try {
    req.authUser = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

function requireModerator(req, res, next) {
  if (!req.authUser || !['ranger', 'moderator', 'admin'].includes(req.authUser.role)) {
    return res.status(403).json({ message: 'Moderator or Ranger permissions required' });
  }
  return next();
}

module.exports = {
  verifyTokenOptional,
  requireAuth,
  requireModerator,
};
