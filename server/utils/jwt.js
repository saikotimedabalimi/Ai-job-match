const jwt = require('jsonwebtoken');

// Generate JWT signed token
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET || 'jobmatch_ai_super_secret_jwt_key_2026',
    { expiresIn: '7d' }
  );
};

// Send JWT via HTTP-only cookie + sanitized user response
const sendTokenResponse = (user, statusCode, res, message = 'Success') => {
  const token = generateToken(user._id);

  const isProduction = process.env.NODE_ENV === 'production';

  const cookieOptions = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    httpOnly: true,
    secure: isProduction, // HTTPS in production
    sameSite: isProduction ? 'strict' : 'lax',
  };

  res
    .status(statusCode)
    .cookie('token', token, cookieOptions)
    .json({
      success: true,
      message,
      token, // Also provided for API client headers
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        profile: user.profile,
        resume: user.resume ? {
          fileName: user.resume.fileName,
          originalName: user.resume.originalName,
          uploadedAt: user.resume.uploadedAt,
          parsedData: user.resume.parsedData
        } : null,
        createdAt: user.createdAt,
      }
    });
};

// Clear token cookie on logout
const clearTokenCookie = (res) => {
  const isProduction = process.env.NODE_ENV === 'production';
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 5 * 1000),
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
  });
};

module.exports = {
  generateToken,
  sendTokenResponse,
  clearTokenCookie,
};

