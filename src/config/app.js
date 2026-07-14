export default {
  port: Number(process.env.PORT || 3000),
  host: process.env.HOST || '0.0.0.0',
  nodeEnv: process.env.NODE_ENV || 'production',

  // Frontend origin for CORS (comma separated allowed list)
  allowedOrigins: (process.env.ALLOWED_ORIGINS || 'https://shop.vulv.id.vn')
    .split(',').map((s) => s.trim()).filter(Boolean),

  // Rate limits (requests per window)
  rateLimit: {
    global: { max: 200, timeWindow: '1 minute' },
    auth: { max: 20, timeWindow: '1 minute' },
  },

  // Dev login: ONLY enable in non-production / local testing
  devLogin: process.env.DEV_LOGIN === 'true' || process.env.NODE_ENV !== 'production',

  cookieSecure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',

  // Public URL prefixes considered safe for redirect
  appUrl: process.env.APP_URL || 'https://shop.vulv.id.vn',
};
