import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { config } from '../../config.js';
import { route, ok, ApiError } from '../../lib/response.js';
import * as authSvc from './auth.service.js';
import { validate } from '../../lib/validate.js';
import { registerSchema, loginSchema, updateProfileSchema } from './auth.validator.js';
import { generateCodeVerifier } from 'arctic';

const oauthStates = new Map();

export const registerController = route(async (request, reply) => {
  const body = validate(registerSchema, request.body);
  const user = await authSvc.registerUser(body);
  const token = authSvc.signToken(request.server, user);
  reply.setCookie(config.jwt.cookieName, token, {
    httpOnly: true, sameSite: 'lax', secure: config.cookieSecure, path: '/', maxAge: 7 * 24 * 3600,
  });
  return ok({ user });
});

export const loginController = route(async (request, reply) => {
  const body = validate(loginSchema, request.body);
  const user = await authSvc.loginUser(body);
  const token = authSvc.signToken(request.server, user);
  reply.setCookie(config.jwt.cookieName, token, {
    httpOnly: true, sameSite: 'lax', secure: config.cookieSecure, path: '/', maxAge: 7 * 24 * 3600,
  });
  return ok({ user });
});

export const meController = route(async (request) => {
  const user = await authSvc.getCurrentUser(request);
  return ok({ user, googleEnabled: authSvc.isGoogleEnabled() });
});

export const googleStartController = route(async (request, reply) => {
  const client = authSvc.getGoogleClient();
  if (!client) throw new Error('Google OAuth chưa cấu hình.');
  const state = crypto.randomUUID();
  const codeVerifier = generateCodeVerifier();
  const url = await client.createAuthorizationURL(state, codeVerifier, ['openid', 'email', 'profile']);
  oauthStates.set(state, { timestamp: Date.now(), codeVerifier });
  return reply.redirect(url.toString());
});

export const googleCallbackController = route(async (request, reply) => {
  const client = authSvc.getGoogleClient();
  if (!client) throw new Error('Google OAuth chưa cấu hình.');
  const { code, state, error } = request.query;
  if (error) {
    request.log.warn(`Google login cancelled/failed: ${error}`);
    const loginUrl = new URL('login', config.google.frontendAfterLogin).toString();
    return reply.redirect(loginUrl);
  }
  const stateData = oauthStates.get(state);
  if (!code || !state || !stateData) throw new Error('OAuth state không hợp lệ.');
  oauthStates.delete(state);
  const tokens = await client.validateAuthorizationCode(code, stateData.codeVerifier);
  const res = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: `Bearer ${tokens.accessToken()}` } });
  const profile = await res.json();
  const user = await authSvc.upsertUserFromGoogle({ sub: profile.sub, email: profile.email, name: profile.name, picture: profile.picture });
  const token = authSvc.signToken(request.server, user);
  reply.setCookie(config.jwt.cookieName, token, {
    httpOnly: true, sameSite: 'lax', secure: config.cookieSecure, path: '/', maxAge: 7 * 24 * 3600,
  });
  return reply.redirect(config.google.frontendAfterLogin);
});

export const logoutController = route(async (request, reply) => {
  reply.clearCookie(config.jwt.cookieName, { path: '/' });
  return ok({ loggedOut: true });
});

export const updateProfileController = route(async (request) => {
  const currentUser = await authSvc.getCurrentUser(request);
  if (!currentUser) throw ApiError.unauthorized('Chưa đăng nhập');
  const body = validate(updateProfileSchema, request.body);
  const updatedUser = await authSvc.updateProfile(currentUser.id, body);
  return ok({ user: updatedUser });
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = fs.existsSync('/app/uploads') ? '/app/uploads' : path.resolve(process.cwd(), 'uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

export const uploadAvatarController = route(async (request) => {
  const currentUser = await authSvc.getCurrentUser(request);
  if (!currentUser) throw ApiError.unauthorized('Chưa đăng nhập');
  
  const data = await request.file();
  if (!data) throw ApiError.badRequest('Không tìm thấy file tải lên');
  
  if (!data.mimetype.startsWith('image/')) {
    throw ApiError.badRequest('Chỉ hỗ trợ file ảnh');
  }

  const ext = path.extname(data.filename) || '.jpg';
  const newFilename = `${currentUser.id}-${crypto.randomUUID()}${ext}`;
  const targetPath = path.join(uploadsDir, newFilename);
  
  await pipeline(data.file, fs.createWriteStream(targetPath));

  const avatarUrl = `/uploads/${newFilename}`;
  const updatedUser = await authSvc.updateProfile(currentUser.id, { avatar: avatarUrl });
  
  return ok({ user: updatedUser, avatarUrl });
});
