import { Google } from 'arctic';
import { randomUUID } from 'node:crypto';
import { config } from '../../config.js';
import { User, UserAuth } from '../../models/index.js';
import { ApiError } from '../../lib/response.js';
import { hashPassword, verifyPassword } from '../../lib/password.js';

export async function registerUser({ email, password, full_name }) {
  const normalizedEmail = String(email).toLowerCase().trim();
  const existingAuth = await UserAuth.findOne({ where: { provider: 'local', identifier: normalizedEmail } });
  if (existingAuth) {
    throw ApiError.badRequest('Email đã được đăng ký sử dụng.');
  }

  const passwordHash = await hashPassword(password);
  const user = await User.create({
    full_name: full_name.trim(),
    role: 'customer',
    is_active: true,
  });

  await UserAuth.create({
    user_id: user.id,
    provider: 'local',
    identifier: normalizedEmail,
    password_hash: passwordHash,
  });

  const userPlain = user.get({ plain: true });
  userPlain.email = normalizedEmail;
  return userPlain;
}

export async function loginUser({ email, password }) {
  const normalizedEmail = String(email).toLowerCase().trim();
  const authRecord = await UserAuth.findOne({
    where: { provider: 'local', identifier: normalizedEmail },
    include: [{ model: User, as: 'user' }]
  });
  if (!authRecord || !authRecord.password_hash || !authRecord.user) {
    throw ApiError.badRequest('Email hoặc mật khẩu không chính xác.');
  }

  const isValid = await verifyPassword(password, authRecord.password_hash);
  if (!isValid) {
    throw ApiError.badRequest('Email hoặc mật khẩu không chính xác.');
  }

  const user = authRecord.user;
  if (!user.is_active) {
    throw ApiError.forbidden('Tài khoản đã bị vô hiệu hóa.');
  }

  const userPlain = user.get({ plain: true });
  userPlain.email = normalizedEmail;
  return userPlain;
}

let googleClient = null;
if (config.google.clientId && config.google.clientSecret) {
  googleClient = new Google(config.google.clientId, config.google.clientSecret, config.google.redirectUri);
}
export const isGoogleEnabled = () => googleClient !== null;
export const getGoogleClient = () => googleClient;

export async function upsertUserFromGoogle(profile) {
  const { sub, email, name, picture } = profile;
  const normalizedEmail = email ? String(email).toLowerCase().trim() : null;

  const existingGoogleAuth = await UserAuth.findOne({
    where: { provider: 'google', identifier: sub },
    include: [{ model: User, as: 'user' }]
  });
  if (existingGoogleAuth && existingGoogleAuth.user) {
    const userPlain = existingGoogleAuth.user.get({ plain: true });
    userPlain.email = normalizedEmail;
    return userPlain;
  }

  if (normalizedEmail) {
    const existingLocalAuth = await UserAuth.findOne({
      where: { provider: 'local', identifier: normalizedEmail },
      include: [{ model: User, as: 'user' }]
    });
    if (existingLocalAuth && existingLocalAuth.user) {
      const user = existingLocalAuth.user;
      await UserAuth.create({
        user_id: user.id,
        provider: 'google',
        identifier: sub,
      });
      if (picture && !user.avatar) {
        await user.update({ avatar: picture });
      }
      const userPlain = user.get({ plain: true });
      userPlain.email = normalizedEmail;
      return userPlain;
    }
  }

  const user = await User.create({
    full_name: name || 'Google User',
    avatar: picture || null,
    role: 'customer',
    is_active: true,
  });

  await UserAuth.create({
    user_id: user.id,
    provider: 'google',
    identifier: sub,
  });

  if (normalizedEmail) {
    await UserAuth.create({
      user_id: user.id,
      provider: 'local',
      identifier: normalizedEmail,
    });
  }

  const userPlain = user.get({ plain: true });
  userPlain.email = normalizedEmail;
  return userPlain;
}

export async function getUserById(id) {
  const user = await User.findByPk(id, {
    include: [{ model: UserAuth, as: 'auths' }]
  });
  if (!user) return null;
  const userPlain = user.get({ plain: true });
  const localAuth = userPlain.auths?.find(a => a.provider === 'local');
  const googleAuth = userPlain.auths?.find(a => a.provider === 'google');
  userPlain.email = localAuth?.identifier || googleAuth?.identifier || null;
  delete userPlain.auths;
  return userPlain;
}

export function signToken(fastify, user) {
  return fastify.jwt.sign({ uid: user.id, role: user.role, email: user.email }, { expiresIn: config.jwt.expiresIn });
}

// Resolve identity: logged-in user, else a stable guest session (cookie fs_sid).
// Sets the cookie if absent so the guest cart persists across requests.
const SID_COOKIE = 'fs_sid';
export function resolveIdentity(request, reply) {
  const user = request.user; // populated by requireAuth-like flow if token valid
  if (user) return { userId: user.id, sessionId: null };
  let sid = request.cookies?.[SID_COOKIE];
  if (!sid) {
    sid = randomUUID();
    if (reply) reply.setCookie(SID_COOKIE, sid, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 });
  }
  return { userId: null, sessionId: sid };
}

export async function getCurrentUser(request) {
  try {
    const token = request.cookies?.[config.jwt.cookieName] || (request.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token) return null;
    const payload = request.server.jwt.verify(token);
    return await getUserById(payload.uid);
  } catch {
    return null;
  }
}

export async function updateProfile(userId, { full_name, phone, avatar }) {
  const fields = {};
  if (full_name !== undefined) fields.full_name = full_name;
  if (phone !== undefined) fields.phone = phone;
  if (avatar !== undefined) fields.avatar = avatar || null;
  
  await User.update(fields, { where: { id: userId } });
  return getUserById(userId);
}
