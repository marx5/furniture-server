import { Op } from 'sequelize';
import { Coupon } from '../../models/index.js';
import { ApiError } from '../../lib/response.js';
import * as authSvc from '../auth/auth.service.js';

export async function checkCoupon(code, subtotal = 0) {
  const now = new Date();
  const cp = await Coupon.findOne({
    where: {
      code: String(code).trim(),
      starts_at: { [Op.lte]: now },
      ends_at: { [Op.gte]: now },
      is_active: true,
    },
  });
  if (!cp) throw ApiError.notFound('Mã không hợp lệ hoặc đã hết hạn');
  let discount = cp.type === 'percent' ? Number(subtotal) * (cp.value / 100) : Math.min(cp.value, Number(subtotal));
  discount = Math.max(0, Math.min(discount, Number(subtotal)));
  return { valid: true, code: cp.code, discount, type: cp.type };
}

export async function createCoupon(data, actor) {
  return Coupon.create({ ...data, ends_at: new Date(data.ends_at), is_active: true });
}

export async function listCoupons() {
  return Coupon.findAll({ order: [['created_at', 'DESC']] });
}
