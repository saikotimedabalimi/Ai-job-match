const rateLimit = require('express-rate-limit');

const createLimiter = ({ windowMs, max, message, skip = undefined }) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true, // Draft-7 RateLimit-* headers
    legacyHeaders: false,
    skip,
    handler: (req, res, _next, options) => {
      const retryAfterSeconds = Math.ceil(options.windowMs / 1000);
      res.status(options.statusCode).json({
        success: false,
        message,
        retryAfterSeconds,
      });
    },
  });

const WINDOW_15_MIN = 15 * 60 * 1000;

// General API rate limiter (200 requests per 15 mins per IP, skips health checks)
const apiLimiter = createLimiter({
  windowMs: WINDOW_15_MIN,
  max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 200,
  message: 'Too many requests from this IP, please try again after 15 minutes.',
  skip: (req) => req.path === '/health',
});

// Strict rate limiter for Login/Registration endpoints (brute-force protection)
const authLimiter = createLimiter({
  windowMs: WINDOW_15_MIN,
  max: parseInt(process.env.AUTH_RATE_LIMIT_MAX, 10) || 25,
  message: 'Too many authentication attempts from this IP. Please try again after 15 minutes.',
});

// Rate limiter for Refresh Token rotation endpoint
const refreshLimiter = createLimiter({
  windowMs: WINDOW_15_MIN,
  max: parseInt(process.env.REFRESH_RATE_LIMIT_MAX, 10) || 40,
  message: 'Too many token refresh requests. Please log in again later.',
});

// Strict limiter for sensitive security mutations (password update, logout-all)
const passwordLimiter = createLimiter({
  windowMs: WINDOW_15_MIN,
  max: parseInt(process.env.PASSWORD_RATE_LIMIT_MAX, 10) || 10,
  message: 'Too many password or session security requests. Please wait 15 minutes.',
});

module.exports = {
  apiLimiter,
  authLimiter,
  refreshLimiter,
  passwordLimiter,
};
