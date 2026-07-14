import { Op } from 'sequelize';
import { Wishlist, Product, ShippingAddress } from '../../models/index.js';

export async function listWishlist(userId) {
  const items = await Wishlist.findAll({
    where: { user_id: userId },
    include: [
      {
        model: Product,
        as: 'product',
        attributes: ['id', 'name', 'slug', 'price', 'sale_price', 'thumbnail'],
      },
    ],
  });
  return items.map((item) => {
    const plain = item.get({ plain: true });
    return {
      id: plain.id,
      product_id: plain.product?.id || null,
      name: plain.product?.name || null,
      slug: plain.product?.slug || null,
      price: plain.product?.price || 0,
      sale_price: plain.product?.sale_price || null,
      thumbnail: plain.product?.thumbnail || null,
    };
  });
}

export async function getWishlistItem(userId, product_id) {
  return Wishlist.findOne({ where: { user_id: userId, product_id } });
}

export async function insertWishlist(userId, product_id) {
  await Wishlist.create({ user_id: userId, product_id });
}

export async function deleteWishlist(userId, product_id) {
  await Wishlist.destroy({ where: { user_id: userId, product_id } });
}

export async function listAddresses(userId) {
  return ShippingAddress.findAll({
    where: { user_id: userId },
    order: [['is_default', 'DESC']],
  });
}

export async function insertAddress(data) {
  return ShippingAddress.create(data);
}

export async function clearOtherDefaultAddresses(userId, addressId) {
  await ShippingAddress.update({ is_default: false }, { where: { user_id: userId, id: { [Op.ne]: addressId } } });
}
