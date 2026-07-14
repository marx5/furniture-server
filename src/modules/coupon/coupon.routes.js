import * as couponCtrl from './coupon.controller.js';

export default async function couponRouter(fastify) {
  fastify.post('/coupons/check', couponCtrl.checkCouponController);
  fastify.get('/coupons', couponCtrl.listCouponsController);
  fastify.post('/coupons', couponCtrl.createCouponController);
}
