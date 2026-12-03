/**
 * Environment Variable Validation and Security Module
 * Ensures critical secrets and database connection strings are properly loaded
 */

const validateEnv = () => {
  const errors = [];
  const warnings = [];

  // 1. Port
  const port = process.env.PORT || 5000;
  if (isNaN(Number(port))) {
    errors.push('PORT must be a valid number.');
  }

  // 2. JWT Access & Refresh Secrets
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    errors.push('JWT_SECRET is missing. Secure authentication requires a cryptographic secret.');
  } else if (jwtSecret.length < 16) {
    warnings.push('JWT_SECRET is relatively short (< 16 characters). Recommend using a 32+ character random secret.');
  }

  if (!process.env.JWT_REFRESH_SECRET) {
    warnings.push('JWT_REFRESH_SECRET is not set. Falling back to derived secret; configure a dedicated secret in production.');
  }

  // 3. MongoDB URI
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    warnings.push('MONGODB_URI is not set. The system will attempt local fallback or embedded in-memory MongoDB.');
  } else if (mongoUri.includes('your_mongodb_atlas_connection_string') || mongoUri.includes('<password>')) {
    warnings.push('MONGODB_URI contains unconfigured placeholder text ("<password>"). Please replace with your actual Atlas credentials.');
  }

  // 4. Cookie Secret
  if (!process.env.COOKIE_SECRET) {
    warnings.push('COOKIE_SECRET is not set. A random session key will be used for cookie signing.');
  }

  // Output warnings if any
  if (warnings.length > 0) {
    console.log('\n🔒 [Security & Environment Warnings]:');
    warnings.forEach((w) => console.warn(` ⚠️  ${w}`));
    console.log('');
  }

  // If fatal errors exist
  if (errors.length > 0) {
    console.error('\n🚨 [Fatal Environment Configuration Errors]:');
    errors.forEach((e) => console.error(` ❌ ${e}`));
    console.log('');
    if (process.env.NODE_ENV === 'production') {
      throw new Error(`Environment validation failed: ${errors.join(', ')}`);
    }
  }

  return {
    isValid: errors.length === 0,
    port,
    isProduction: process.env.NODE_ENV === 'production',
  };
};

/**
 * Mask credentials in MongoDB connection string for safe terminal logging
 */
const maskMongoUri = (uri) => {
  if (!uri) return 'undefined';
  // Handles both mongodb+srv://user:pass@host and mongodb://user:pass@host
  return uri.replace(/\/\/(.*?):(.*?)@/, '//***:***@');
};

module.exports = {
  validateEnv,
  maskMongoUri,
};

