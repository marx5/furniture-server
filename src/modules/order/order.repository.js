import { Op } from 'sequelize';
import { sequelize, Order, OrderItem, Coupon, CartItem, Product } from '../../models/index.js';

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

export async function getOrdersById(id) {
  const where = id.userId ? { user_id: id.userId } : { session_id: id.sessionId };
  return Order.findAll({
    where,
    order: [['created_at', 'DESC']],
  });
}

export async function getOrderById(id, orderId) {
  const where = id.userId ? { user_id: id.userId, id: orderId } : { session_id: id.sessionId, id: orderId };
  return Order.findOne({ where });
}

export async function getOrderItems(orderId) {
  return OrderItem.findAll({ where: { order_id: orderId } });
}

export async function getCartItemsForCheckout(id) {
  const cartWhere = id.userId ? { user_id: id.userId } : { session_id: id.sessionId };
  const cartItems = await CartItem.findAll({
    where: cartWhere,
    include: [{ model: Product, as: 'product', attributes: ['price', 'sale_price', 'name'] }],
  });
  return cartItems.map(it => ({
    product_id: it.product_id,
    variant_id: it.variant_id,
    quantity: it.quantity,
    price: it.product.price,
    sale_price: it.product.sale_price,
    name: it.product.name,
  }));
}

export async function createOrderWithItems({ userId, sessionId, couponId, subtotal, discount, shippingFee, total, paymentMethod, shippingAddressId }, itemsData, id) {
  const cartWhere = id.userId ? { user_id: id.userId } : { session_id: id.sessionId };
  const trx = await sequelize.transaction();
  try {
    const order = await Order.create({
      user_id: userId || null,
      session_id: sessionId || null,
      is_guest: !userId,
      coupon_id: couponId,
      subtotal,
      discount,
      shipping_fee: shippingFee,
      total,
      payment_method: paymentMethod,
      status: 'pending',
      shipping_address_id: shippingAddressId || null,
      order_number: 'FS' + Date.now().toString(36).toUpperCase(),
    }, { transaction: trx });

    const items = itemsData.map((it) => ({
      order_id: order.id,
      product_id: it.product_id,
      variant_id: it.variant_id,
      quantity: it.quantity,
      unit_price: it.sale_price || it.price,
      name: it.name
    }));

    await OrderItem.bulkCreate(items, { transaction: trx });
    await CartItem.destroy({ where: cartWhere, transaction: trx });
    await trx.commit();
    return order;
  } catch (e) {
    await trx.rollback();
    throw e;
  }
}
