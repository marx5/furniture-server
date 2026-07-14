export default {
  clientId: process.env.GOOGLE_CLIENT_ID || '',
  clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  redirectUri:
    process.env.GOOGLE_REDIRECT_URI || 'https://api.shop.vulv.id.vn/api/auth/google/callback',
  // Where to send the user after a successful OAuth round-trip
  frontendAfterLogin:
    process.env.FRONTEND_AFTER_LOGIN || 'https://shop.vulv.id.vn/',
};
