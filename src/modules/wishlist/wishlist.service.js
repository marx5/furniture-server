import { Op } from 'sequelize';
import { Wishlist, Product, ShippingAddress } from '../../models/index.js';
import { ApiError } from '../../lib/response.js';
import * as authSvc from '../auth/auth.service.js';

export async function listWishlist(user) {
  const items = await Wishlist.findAll({
    where: { user_id: user.id },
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

export async function addWishlist(user, product_id) {
  if (!product_id) throw ApiError.bad('Thiếu product_id');
  const exists = await Wishlist.findOne({ where: { user_id: user.id, product_id } });
  if (exists) return { exists: true };
  await Wishlist.create({ user_id: user.id, product_id });
  return { added: true };
}

export async function removeWishlist(user, product_id) {
  await Wishlist.destroy({ where: { user_id: user.id, product_id } });
  return { removed: true };
}

export async function listAddresses(user) {
  return ShippingAddress.findAll({
    where: { user_id: user.id },
    order: [['is_default', 'DESC']],
  });
}

export async function createAddress(user, b) {
  const addr = await ShippingAddress.create({ user_id: user.id, ...b, country: b.country || 'VN' });
  if (addr.is_default) {
    await ShippingAddress.update({ is_default: false }, { where: { user_id: user.id, id: { [Op.ne]: addr.id } } });
  }
  return addr;
}
