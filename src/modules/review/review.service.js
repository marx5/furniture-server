import { Review, Product, User } from '../../models/index.js';
import { ApiError } from '../../lib/response.js';
import { snapshot, audit } from '../../lib/audit.js';

export async function listReviews(slug) {
  const product = await Product.findOne({ where: { slug }, attributes: ['id'] });
  if (!product) return [];
  const reviews = await Review.findAll({
    where: { product_id: product.id, is_approved: true },
    include: [{ model: User, as: 'user', attributes: ['full_name', 'avatar'] }],
    order: [['created_at', 'DESC']],
  });
  return reviews.map(r => {
    const plain = r.get({ plain: true });
    return {
      id: plain.id,
      rating: plain.rating,
      title: plain.title,
      comment: plain.comment,
      created_at: plain.created_at,
      full_name: plain.user?.full_name || null,
      avatar: plain.user?.avatar || null,
    };
  });
}

export async function createReview(user, slug, { rating = 5, title = '', comment = '' }) {
  const product = await Product.findOne({ where: { slug }, attributes: ['id'] });
  if (!product) throw ApiError.notFound('Không có sản phẩm');
  const rev = await Review.create({
    product_id: product.id,
    user_id: user.id,
    rating: Math.max(1, Math.min(5, Number(rating) || 5)),
    title: String(title).slice(0, 160),
    comment: String(comment).slice(0, 2000),
    is_approved: false,
  });
  await snapshot({ entity: 'reviews', entity_id: rev.id, data: rev.get({ plain: true }), action: 'create', actor_id: user.id });
  await audit({ user_id: user.id, action: 'create', entity: 'reviews', entity_id: rev.id });
  return rev;
}

export async function listPendingReviews() {
  const reviews = await Review.findAll({
    where: { is_approved: false },
    include: [
      { model: User, as: 'user', attributes: ['full_name'] },
      { model: Product, as: 'product', attributes: ['name'] }
    ],
    order: [['created_at', 'DESC']],
  });
  return reviews.map(r => {
    const plain = r.get({ plain: true });
    plain.full_name = plain.user?.full_name || null;
    plain.product_name = plain.product?.name || null;
    delete plain.user;
    delete plain.product;
    return plain;
  });
}

export async function approveReview(id, actor) {
  const rev = await Review.findByPk(id);
  if (!rev) throw ApiError.notFound();
  await rev.update({ is_approved: true });
  await audit({ user_id: actor?.id, action: 'approve', entity: 'reviews', entity_id: id });
  return { approved: true };
}
