import { Op } from 'sequelize';
import { Coupon } from '../../models/index.js';

export async function getCouponByCode(code) {
  const now = new Date();
  return Coupon.findOne({
    where: {
      code: String(code).trim(),
      starts_at: { [Op.lte]: now },
      ends_at: { [Op.gte]: now },
      is_active: true,
    },
  });
}

export async function insertCoupon(data) {
  return Coupon.create({ ...data, ends_at: new Date(data.ends_at), is_active: true });
}

export async function listCoupons() {
  return Coupon.findAll({ order: [['created_at', 'DESC']] });
}
