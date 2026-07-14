export default {
  secret: process.env.JWT_SECRET || 'CHANGE_ME_IN_PRODUCTION_please_use_long_random',
  expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: 'fs_token',
};
