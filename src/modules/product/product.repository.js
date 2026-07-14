import { Op } from 'sequelize';
import {
  Category, Brand, Banner, Product, ProductImage, ProductVariant, ProductAttribute
} from '../../models/index.js';

export async function getCategories() {
  return Category.findAll({ order: [['sort_order', 'ASC']] });
}

export async function getBrands() {
  return Brand.findAll({ order: [['name', 'ASC']] });
}

export async function getBanners() {
  const now = new Date();
  return Banner.findAll({
    where: {
      starts_at: { [Op.lte]: now },
      ends_at: { [Op.gte]: now },
    },
    order: [['sort_order', 'ASC']],
  });
}

export async function countProducts(q) {
  const where = {};
  if (q.category_id) where.category_id = q.category_id;
  if (q.brand_id) where.brand_id = q.brand_id;
  if (q.min_price != null && q.max_price != null) {
    where.price = { [Op.between]: [q.min_price, q.max_price] };
  } else if (q.min_price != null) {
    where.price = { [Op.gte]: q.min_price };
  } else if (q.max_price != null) {
    where.price = { [Op.lte]: q.max_price };
  }
  if (q.search) {
    where.name = { [Op.like]: `%${q.search}%` };
  }
  if (q.featured === 'true') {
    where.is_featured = true;
  }
  return Product.count({ where });
}

export async function getProducts(q, sort, limit, offset) {
  const where = {};
  if (q.category_id) where.category_id = q.category_id;
  if (q.brand_id) where.brand_id = q.brand_id;
  if (q.min_price != null && q.max_price != null) {
    where.price = { [Op.between]: [q.min_price, q.max_price] };
  } else if (q.min_price != null) {
    where.price = { [Op.gte]: q.min_price };
  } else if (q.max_price != null) {
    where.price = { [Op.lte]: q.max_price };
  }
  if (q.search) {
    where.name = { [Op.like]: `%${q.search}%` };
  }
  if (q.featured === 'true') {
    where.is_featured = true;
  }
  
  const rows = await Product.findAll({
    where,
    include: [{ model: Brand, as: 'brand', attributes: ['name'] }],
    order: [sort],
    limit,
    offset,
  });

  return rows.map(r => {
    const plain = r.get({ plain: true });
    plain.brand_name = plain.brand?.name || null;
    delete plain.brand;
    return plain;
  });
}

export async function getProductBySlug(slug) {
  const p = await Product.findOne({
    where: { slug },
    include: [
      { model: Brand, as: 'brand', attributes: ['name'] },
      { model: Category, as: 'category', attributes: ['name'] }
    ]
  });
  if (!p) return null;
  const plain = p.get({ plain: true });
  plain.brand_name = plain.brand?.name || null;
  plain.category_name = plain.category?.name || null;
  delete plain.brand;
  delete plain.category;
  return plain;
}

export async function getProductImages(productId) {
  return ProductImage.findAll({ where: { product_id: productId }, order: [['sort_order', 'ASC']] });
}

export async function getProductVariants(productId) {
  return ProductVariant.findAll({ where: { product_id: productId } });
}

export async function getProductAttributes(productId) {
  return ProductAttribute.findAll({ where: { product_id: productId } });
}

export async function getProductById(id) {
  return Product.findByPk(id);
}

export async function insertProduct(data) {
  return Product.create(data);
}

export async function updateProduct(id, data) {
  await Product.update(data, { where: { id } });
  return Product.findByPk(id);
}

export async function softDeleteProduct(id) {
  await Product.destroy({ where: { id } });
}
