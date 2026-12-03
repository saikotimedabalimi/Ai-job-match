const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const RefreshToken = require('../models/RefreshToken');

const getAccessSecret = () =>
  process.env.JWT_SECRET || 'jobmatch_ai_super_secret_jwt_key_2026';

const getRefreshSecret = () =>
  process.env.JWT_REFRESH_SECRET ||
  `${getAccessSecret()}_refresh`;

const getAccessExpiresIn = () => process.env.JWT_ACCESS_EXPIRES_IN || '15m';
const getRefreshExpiresIn = () => process.env.JWT_REFRESH_EXPIRES_IN || '7d';

/**
 * Parse duration strings like '15m', '7d', '1h', '30s' into milliseconds.
 */
const parseDurationMs = (value, fallbackMs) => {
  if (!value) return fallbackMs;
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value * 1000;
  }
  const match = String(value).trim().match(/^(\d+)(ms|s|m|h|d)$/i);
  if (!match) return fallbackMs;
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = {
    ms: 1,
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return amount * (multipliers[unit] || 1000);
};

// Generate short-lived JWT Access Token
const generateAccessToken = (userId, role = 'user', tokenVersion = 0) => {
  return jwt.sign(
    { id: userId, role, tv: tokenVersion, type: 'access' },
    getAccessSecret(),
    { expiresIn: getAccessExpiresIn() }
  );
};

// Generate long-lived JWT Refresh Token
const generateRefreshToken = (userId, tokenId = crypto.randomUUID()) => {
  return jwt.sign(
    { id: userId, jti: tokenId, type: 'refresh' },
    getRefreshSecret(),
    { expiresIn: getRefreshExpiresIn() }
  );
};

const verifyAccessToken = (token) => jwt.verify(token, getAccessSecret());
const verifyRefreshToken = (token) => jwt.verify(token, getRefreshSecret());

const getCookieOptions = (maxAgeMs, cookiePath = '/') => {
  const isProduction = process.env.NODE_ENV === 'production';
  // Cross-origin Render API + Vercel Frontend requires SameSite=None over HTTPS.
  // Override via COOKIE_SAME_SITE=lax & COOKIE_SECURE=false for single-origin HTTP Docker.
  const sameSite = process.env.COOKIE_SAME_SITE || (isProduction ? 'none' : 'lax');
  const secure =
    sameSite === 'none'
      ? true
      : process.env.COOKIE_SECURE !== undefined
      ? process.env.COOKIE_SECURE === 'true'
      : isProduction;

  return {
    maxAge: maxAgeMs,
    httpOnly: true,
    secure,
    sameSite,
    path: cookiePath,
  };
};

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  profile: user.profile,
  resume: user.resume
    ? {
        fileName: user.resume.fileName,
        originalName: user.resume.originalName,
        uploadedAt: user.resume.uploadedAt,
        parsedData: user.resume.parsedData,
      }
    : null,
  createdAt: user.createdAt,
});

// Issue access + refresh tokens and persist hashed refresh token in MongoDB
const issueTokenPair = async (user, req = null, family = null) => {
  const accessToken = generateAccessToken(user._id, user.role, user.tokenVersion || 0);
  const refreshToken = generateRefreshToken(user._id);
  const refreshHash = RefreshToken.hashToken(refreshToken);

  const accessMaxAgeMs = parseDurationMs(getAccessExpiresIn(), 15 * 60 * 1000);
  const refreshMaxAgeMs = parseDurationMs(getRefreshExpiresIn(), 7 * 24 * 60 * 60 * 1000);

  await RefreshToken.create({
    user: user._id,
    tokenHash: refreshHash,
    family: family || crypto.randomUUID(),
    expiresAt: new Date(Date.now() + refreshMaxAgeMs),
    createdByIp: req?.ip || '',
    userAgent: req?.get ? req.get('user-agent') || '' : '',
  });

  return {
    accessToken,
    refreshToken,
    refreshHash,
    accessMaxAgeMs,
    refreshMaxAgeMs,
    expiresIn: getAccessExpiresIn(),
  };
};

// Send JWT Access & Refresh Tokens via HTTP-only cookies + JSON payload
const sendTokenResponse = async (user, statusCode, res, message = 'Success', req = null, family = null) => {
  const {
    accessToken,
    refreshToken,
    accessMaxAgeMs,
    refreshMaxAgeMs,
    expiresIn,
  } = await issueTokenPair(user, req, family);

  res
    .status(statusCode)
    .cookie('token', accessToken, getCookieOptions(accessMaxAgeMs, '/'))
    .cookie('accessToken', accessToken, getCookieOptions(accessMaxAgeMs, '/'))
    .cookie('refreshToken', refreshToken, getCookieOptions(refreshMaxAgeMs, '/api/auth'))
    .json({
      success: true,
      message,
      token: accessToken, // Backwards-compatible alias
      accessToken,
      refreshToken,
      expiresIn,
      user: sanitizeUser(user),
    });
};

// Clear access & refresh token cookies on logout
const clearTokenCookie = (res) => {
  const clearAccessOpts = { ...getCookieOptions(0, '/'), expires: new Date(0) };
  const clearRefreshOpts = { ...getCookieOptions(0, '/api/auth'), expires: new Date(0) };

  res.cookie('token', 'none', clearAccessOpts);
  res.cookie('accessToken', 'none', clearAccessOpts);
  res.cookie('refreshToken', 'none', clearRefreshOpts);
};

module.exports = {
  generateToken: generateAccessToken,
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  issueTokenPair,
  sendTokenResponse,
  clearTokenCookie,
  getCookieOptions,
  sanitizeUser,
  parseDurationMs,
};
