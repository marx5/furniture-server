import { Review, Product, User } from '../../models/index.js';

export async function getProductBySlug(slug) {
  return Product.findOne({ where: { slug }, attributes: ['id'] });
}

export async function listReviews(productId) {
  const reviews = await Review.findAll({
    where: { product_id: productId, is_approved: true },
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

export async function insertReview(data) {
  return Review.create(data);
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

export async function getReviewById(id) {
  return Review.findByPk(id);
}

export async function approveReview(id) {
  await Review.update({ is_approved: true }, { where: { id } });
}
