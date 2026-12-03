const User = require('../models/User');
const { verifyAccessToken } = require('../utils/jwt');

const extractAccessToken = (req) => {
  if (req.cookies && req.cookies.accessToken && req.cookies.accessToken !== 'none') {
    return req.cookies.accessToken;
  }
  if (req.cookies && req.cookies.token && req.cookies.token !== 'none') {
    return req.cookies.token;
  }
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return req.headers.authorization.split(' ')[1];
  }
  return null;
};

// Protect routes: verify short-lived JWT access token from cookie or Authorization header
const protect = async (req, res, next) => {
  const token = extractAccessToken(req);

  if (!token || token === 'none') {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Please log in to continue.',
    });
  }

  try {
    const decoded = verifyAccessToken(token);

    if (decoded.type && decoded.type !== 'access') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token type. Access token required.',
      });
    }

    const user = await User.findById(decoded.id).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact support.',
      });
    }

    if ((decoded.tv ?? 0) !== (user.tokenVersion ?? 0)) {
      return res.status(401).json({
        success: false,
        message: 'Session has been invalidated. Please log in again.',
      });
    }

    if (user.changedPasswordAfter(decoded.iat)) {
      return res.status(401).json({
        success: false,
        message: 'Password was recently changed. Please log in again.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token. Please log in again.',
    });
  }
};

// Role-based authorization middleware
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: User role '${req.user.role}' is not authorized to access this resource.`,
      });
    }

    next();
  };
};

// Optional auth: attaches req.user if valid access token present, otherwise proceeds unauthenticated
const optionalAuth = async (req, res, next) => {
  const token = extractAccessToken(req);

  if (!token || token === 'none') {
    return next();
  }

  try {
    const decoded = verifyAccessToken(token);
    if (decoded.type && decoded.type !== 'access') {
      return next();
    }
    const user = await User.findById(decoded.id);
    if (
      user &&
      user.isActive &&
      (decoded.tv ?? 0) === (user.tokenVersion ?? 0) &&
      !user.changedPasswordAfter(decoded.iat)
    ) {
      req.user = user;
    }
  } catch (err) {
    // Ignore invalid/expired token for optional auth routes
  }
  next();
};

module.exports = {
  protect,
  authorize,
  optionalAuth,
};
