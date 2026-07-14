import adminRouter from '../modules/admin/admin.routes.js';
import authRouter from '../modules/auth/auth.routes.js';
import cartRouter from '../modules/cart/cart.routes.js';
import couponRouter from '../modules/coupon/coupon.routes.js';
import orderRouter from '../modules/order/order.routes.js';
import productRouter from '../modules/product/product.routes.js';
import reviewRouter from '../modules/review/review.routes.js';
import wishlistRouter from '../modules/wishlist/wishlist.routes.js';

export default async function apiV1(fastify) {
  await fastify.register(adminRouter);
  await fastify.register(authRouter);
  await fastify.register(cartRouter);
  await fastify.register(couponRouter);
  await fastify.register(orderRouter);
  await fastify.register(productRouter);
  await fastify.register(reviewRouter);
  await fastify.register(wishlistRouter);
}
