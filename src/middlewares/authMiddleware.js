import { ApiError } from '../lib/response.js';
import * as authSvc from '../modules/auth/auth.service.js';

export async function requireAuth(request) {
  const user = await authSvc.getCurrentUser(request);
  if (!user) throw ApiError.unauthorized();
  if (!user.is_active) throw ApiError.forbidden('Tài khoản bị khoá');
  request.user = user;
  return user;
}

export async function requireAdmin(request) {
  const user = await requireAuth(request);
  if (user.role !== 'admin' && user.role !== 'staff') throw ApiError.forbidden();
  return user;
}
