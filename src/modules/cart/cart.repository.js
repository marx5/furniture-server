import { CartItem, Product } from '../../models/index.js';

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

export async function getProductById(productId) {
  return Product.findByPk(productId);
}

export async function getCartItem(id, product_id, variant_id) {
  const where = id.userId ? { user_id: id.userId } : { session_id: id.sessionId };
  return CartItem.findOne({
    where: { ...where, product_id, variant_id }
  });
}

export async function updateCartItemQty(cartItemId, quantity) {
  await CartItem.update({ quantity }, { where: { id: cartItemId } });
}

export async function insertCartItem(data) {
  await CartItem.create(data);
}

export async function getCartItemById(id, cartItemId) {
  const where = id.userId ? { user_id: id.userId } : { session_id: id.sessionId };
  return CartItem.findOne({
    where: { id: cartItemId, ...where }
  });
}

export async function softDeleteCartItem(cartItemId) {
  await CartItem.destroy({ where: { id: cartItemId } });
}

export async function clearCart(id) {
  const where = id.userId ? { user_id: id.userId } : { session_id: id.sessionId };
  await CartItem.destroy({ where });
}
