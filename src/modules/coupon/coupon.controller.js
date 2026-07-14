import { route, ok } from '../../lib/response.js';
import { validate } from '../../lib/validate.js';
import { requireAdmin } from '../../middlewares/authMiddleware.js';
import * as couponSvc from './coupon.service.js';
import { couponCheckSchema, couponCreateSchema } from './coupon.validator.js';

export const checkCouponController = route(async (request) => { const b = validate(couponCheckSchema, request.body); return ok(await couponSvc.checkCoupon(b.code, b.subtotal)); });
export const listCouponsController = route(async () => ok(await couponSvc.listCoupons()));
export const createCouponController = route(async (request) => { await requireAdmin(request); const b = validate(couponCreateSchema, request.body); return ok(await couponSvc.createCoupon(b, request.user)); });
