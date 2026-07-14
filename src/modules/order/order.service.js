import { Op } from 'sequelize';
import { sequelize, Order, OrderItem, Coupon, CartItem, Product } from '../../models/index.js';
import { ApiError } from '../../lib/response.js';
import { snapshot, audit } from '../../lib/audit.js';
import * as productSvc from '../product/product.service.js';

export async function computeCoupon(code, subtotal) {
  if (!code) return { discount: 0, couponId: null };
  const now = new Date();
  const cp = await Coupon.findOne({
    where: {
      code: String(code).trim(),
      starts_at: { [Op.lte]: now },
      ends_at: { [Op.gte]: now },
      is_active: true,
    },
  });
  if (!cp) throw ApiError.bad('Mã không hợp lệ hoặc đã hết hạn');
  let discount = cp.type === 'percent' ? subtotal * (cp.value / 100) : Math.min(cp.value, subtotal);
  discount = Math.max(0, Math.min(discount, subtotal));
  return { discount, couponId: cp.id };
}

export async function listOrders(id) {
  const where = id.userId ? { user_id: id.userId } : { session_id: id.sessionId };
  return Order.findAll({
    where,
    order: [['created_at', 'DESC']],
  });
}

export async function getOrder(id, orderId) {
  const where = id.userId ? { user_id: id.userId, id: orderId } : { session_id: id.sessionId, id: orderId };
  const orderInstance = await Order.findOne({
    where,
    include: [{ model: OrderItem, as: 'items' }],
  });
  if (!orderInstance) throw ApiError.notFound();
  return orderInstance.get({ plain: true });
}

export async function checkout(id, { coupon_code, shipping_address_id, payment_method = 'cod' }) {
  const cartWhere = id.userId ? { user_id: id.userId } : { session_id: id.sessionId };
  const cartItems = await CartItem.findAll({
    where: cartWhere,
    include: [{ model: Product, as: 'product', attributes: ['price', 'sale_price', 'name'] }],
  });
  if (!cartItems.length) throw ApiError.bad('Giỏ hàng trống');
  
  let subtotal = 0;
  for (const it of cartItems) {
    subtotal += (it.product.sale_price || it.product.price) * it.quantity;
  }
  
  const { discount, couponId } = await computeCoupon(coupon_code, subtotal);
  const shippingFee = subtotal >= 5000000 ? 0 : 30000;
  const total = Math.max(0, subtotal - discount + shippingFee);

  const trx = await sequelize.transaction();
  try {
    const order = await Order.create({
      user_id: id.userId || null,
      session_id: id.sessionId || null,
      is_guest: !id.userId,
      coupon_id: couponId,
      subtotal,
      discount,
      shipping_fee: shippingFee,
      total,
      payment_method,
      status: 'pending',
      shipping_address_id: shipping_address_id || null,
      order_number: 'FS' + Date.now().toString(36).toUpperCase(),
    }, { transaction: trx });

    const itemsData = cartItems.map((it) => ({
      order_id: order.id,
      product_id: it.product_id,
      variant_id: it.variant_id,
      quantity: it.quantity,
      unit_price: it.product.sale_price || it.product.price,
      name: it.product.name,
    }));
    await OrderItem.bulkCreate(itemsData, { transaction: trx });

    // Clear cart
    await CartItem.destroy({ where: cartWhere, transaction: trx });

    await snapshot({ entity: 'orders', entity_id: order.id, data: order.get({ plain: true }), action: 'create', actor_id: id.userId || null });
    await audit({ user_id: id.userId || null, action: 'create', entity: 'orders', entity_id: order.id, meta: { total, is_guest: !id.userId } });

    await trx.commit();
    return order;
  } catch (e) {
    await trx.rollback();
    throw new ApiError('Lỗi đặt hàng: ' + e.message, 500);
  }
}
