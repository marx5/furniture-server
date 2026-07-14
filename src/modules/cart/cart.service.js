import { CartItem, Product } from '../../models/index.js';
import { ApiError } from '../../lib/response.js';
import * as authSvc from '../auth/auth.service.js';

export async function getCart(id) {
  const where = id.userId ? { user_id: id.userId } : { session_id: id.sessionId };
  const items = await CartItem.findAll({
    where,
    include: [
      {
        model: Product,
        as: 'product',
        attributes: ['name', 'slug', 'price', 'sale_price', 'thumbnail'],
      },
    ],
  });

  return items.map((item) => {
    const plain = item.get({ plain: true });
    return {
      id: plain.id,
      product_id: plain.product_id,
      variant_id: plain.variant_id,
      quantity: plain.quantity,
      name: plain.product?.name || null,
      slug: plain.product?.slug || null,
      price: plain.product?.price || 0,
      sale_price: plain.product?.sale_price || null,
      thumbnail: plain.product?.thumbnail || null,
    };
  });
}

export async function addToCart(id, { product_id, variant_id = null, quantity = 1 }) {
  const qty = Math.max(1, Math.min(99, Number(quantity) || 1));
  if (!product_id) throw ApiError.bad('Thiếu product_id');
  const product = await Product.findByPk(product_id);
  if (!product) throw ApiError.notFound('Sản phẩm không tồn tại');

  const where = id.userId ? { user_id: id.userId } : { session_id: id.sessionId };
  const existing = await CartItem.findOne({
    where: { ...where, product_id, variant_id }
  });

  if (existing) {
    await existing.update({ quantity: Math.min(99, existing.quantity + qty) });
  } else {
    await CartItem.create({
      user_id: id.userId || null,
      session_id: id.sessionId || null,
      product_id,
      variant_id,
      quantity: qty
    });
  }
  return { added: true };
}

export async function updateCartItem(id, cartItemId, quantity) {
  const qty = Math.max(1, Math.min(99, Number(quantity) || 1));
  const where = id.userId ? { user_id: id.userId } : { session_id: id.sessionId };
  const item = await CartItem.findOne({
    where: { id: cartItemId, ...where }
  });
  if (!item) throw ApiError.notFound();
  await item.update({ quantity: qty });
  return { updated: true };
}

export async function removeCartItem(id, cartItemId) {
  const where = id.userId ? { user_id: id.userId } : { session_id: id.sessionId };
  const item = await CartItem.findOne({
    where: { id: cartItemId, ...where }
  });
  if (!item) throw ApiError.notFound();
  await item.destroy();
  return { removed: true };
}

export async function clearCart(id) {
  const where = id.userId ? { user_id: id.userId } : { session_id: id.sessionId };
  await CartItem.destroy({ where });
  return { cleared: true };
}
