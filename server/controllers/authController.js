const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const {
  sendTokenResponse,
  clearTokenCookie,
  verifyRefreshToken,
  issueTokenPair,
  getCookieOptions,
  sanitizeUser,
} = require('../utils/jwt');

const extractRefreshToken = (req) => {
  if (req.cookies && req.cookies.refreshToken && req.cookies.refreshToken !== 'none') {
    return req.cookies.refreshToken;
  }
  if (req.body && req.body.refreshToken) {
    return req.body.refreshToken;
  }
  if (req.headers['x-refresh-token']) {
    return req.headers['x-refresh-token'];
  }
  return null;
};

// @desc    Register a new user & issue access + refresh tokens
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    // Create user (password hashed automatically via bcrypt pre-save hook)
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'user',
      profile: {
        skills: [],
        interests: [],
        profileCompletion: 25,
      }
    });

    await sendTokenResponse(user, 201, res, 'Registration successful! Welcome to JobMatch AI.', req);
  } catch (error) {
    next(error);
  }
};

// @desc    Login user & issue access + refresh tokens
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user with bcrypt password hash included
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials.',
      });
    }

    // Verify password against stored bcrypt hash
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials.',
      });
    }

    // Check if account is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact an administrator.',
      });
    }

    await sendTokenResponse(user, 200, res, `Welcome back, ${user.name}!`, req);
  } catch (error) {
    next(error);
  }
};

// @desc    Rotate Refresh Token & issue a new Access + Refresh Token pair
// @route   POST /api/auth/refresh
// @access  Public (requires valid refresh token cookie/body/header)
const refresh = async (req, res, next) => {
  try {
    const rawRefreshToken = extractRefreshToken(req);

    if (!rawRefreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token missing. Please log in again.',
      });
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(rawRefreshToken);
    } catch (err) {
      clearTokenCookie(res);
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token. Please log in again.',
      });
    }

    if (decoded.type !== 'refresh') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token type provided for refresh.',
      });
    }

    const tokenHash = RefreshToken.hashToken(rawRefreshToken);
    const storedToken = await RefreshToken.findOne({ tokenHash });

    if (!storedToken) {
      clearTokenCookie(res);
      return res.status(401).json({
        success: false,
        message: 'Refresh token not recognized. Please log in again.',
      });
    }

    // Reuse detection: if a previously rotated/revoked refresh token is replayed, revoke all user sessions
    if (storedToken.revokedAt) {
      await RefreshToken.revokeAllForUser(storedToken.user);
      clearTokenCookie(res);
      return res.status(401).json({
        success: false,
        message: 'Refresh token reuse detected. All sessions revoked for security; please log in again.',
      });
    }

    if (storedToken.isExpired) {
      storedToken.revokedAt = new Date();
      await storedToken.save();
      clearTokenCookie(res);
      return res.status(401).json({
        success: false,
        message: 'Refresh token has expired. Please log in again.',
      });
    }

    const user = await User.findById(storedToken.user);
    if (!user || !user.isActive) {
      await RefreshToken.revokeAllForUser(storedToken.user);
      clearTokenCookie(res);
      return res.status(401).json({
        success: false,
        message: 'Account unavailable or deactivated.',
      });
    }

    if (user.changedPasswordAfter(decoded.iat)) {
      await RefreshToken.revokeAllForUser(user._id);
      clearTokenCookie(res);
      return res.status(401).json({
        success: false,
        message: 'Password changed recently. Please log in again.',
      });
    }

    // Rotate token: issue new pair in the same token family and mark current token revoked
    const {
      accessToken,
      refreshToken: newRefreshToken,
      refreshHash: newRefreshHash,
      accessMaxAgeMs,
      refreshMaxAgeMs,
      expiresIn,
    } = await issueTokenPair(user, req, storedToken.family);

    storedToken.revokedAt = new Date();
    storedToken.replacedByTokenHash = newRefreshHash;
    await storedToken.save();

    res
      .status(200)
      .cookie('token', accessToken, getCookieOptions(accessMaxAgeMs, '/'))
      .cookie('accessToken', accessToken, getCookieOptions(accessMaxAgeMs, '/'))
      .cookie('refreshToken', newRefreshToken, getCookieOptions(refreshMaxAgeMs, '/api/auth'))
      .json({
        success: true,
        message: 'Session refreshed successfully.',
        token: accessToken,
        accessToken,
        refreshToken: newRefreshToken,
        expiresIn,
        user: sanitizeUser(user),
      });
  } catch (error) {
    next(error);
  }
};

// @desc    Log user out, revoke current refresh token & clear cookies
// @route   POST /api/auth/logout
// @access  Public
const logout = async (req, res, next) => {
  try {
    const rawRefreshToken = extractRefreshToken(req);
    if (rawRefreshToken) {
      const tokenHash = RefreshToken.hashToken(rawRefreshToken);
      await RefreshToken.findOneAndUpdate(
        { tokenHash, revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );
    }

    clearTokenCookie(res);
    res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Revoke all refresh tokens & invalidate active access tokens across all devices
// @route   POST /api/auth/logout-all
// @access  Private
const logoutAll = async (req, res, next) => {
  try {
    await Promise.all([
      RefreshToken.revokeAllForUser(req.user._id),
      User.findByIdAndUpdate(req.user._id, { $inc: { tokenVersion: 1 } }),
    ]);
    clearTokenCookie(res);
    res.status(200).json({
      success: true,
      message: 'Signed out from all active devices and sessions.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change user password using bcrypt verification & rotate tokens
// @route   PUT /api/auth/password
// @access  Private
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      });
    }

    const isCurrentValid = await user.matchPassword(currentPassword);
    if (!isCurrentValid) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    user.password = newPassword;
    await user.save(); // Triggers bcrypt pre-save hashing + passwordChangedAt update

    // Revoke previous refresh tokens and issue fresh tokens
    await RefreshToken.revokeAllForUser(user._id);
    await sendTokenResponse(user, 200, res, 'Password updated securely with bcrypt.', req);
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user details
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
      });
    }

    // Recalculate completion score
    user.calculateProfileCompletion();
    await user.save();

    const activeSessions = await RefreshToken.countDocuments({
      user: user._id,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    res.status(200).json({
      success: true,
      activeSessions,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  refresh,
  logout,
  logoutAll,
  changePassword,
  getMe,
};
