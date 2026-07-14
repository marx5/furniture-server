import { Op } from 'sequelize';
import {
  sequelize, Category, Brand, Banner, Product, ProductImage, ProductVariant, ProductAttribute
} from '../../models/index.js';
import { paginate, slugify } from '../../lib/utils.js';
import { getCache, setCache, delCacheByPrefix } from '../../cache.js';
import { snapshot, audit } from '../../lib/audit.js';
import { ApiError } from '../../lib/response.js';
import { config } from '../../config.js';

const SORTS = {
  newest: ['created_at', 'DESC'],
  price_asc: ['price', 'ASC'],
  price_desc: ['price', 'DESC'],
  rating: ['avg_rating', 'DESC'],
  popular: ['sales_count', 'DESC'],
};

export async function listCategories() {
  const key = 'categories:tree';
  const cached = await getCache(key);
  if (cached) return cached;
  const rows = await Category.findAll({ order: [['sort_order', 'ASC']] });
  const byParent = {};
  for (const r of rows) {
    const plain = r.get({ plain: true });
    (byParent[plain.parent_id] ||= []).push(plain);
  }
  const build = (pid) => (byParent[pid] || []).map((c) => ({ ...c, children: build(c.id) }));
  const tree = build(null);
  await setCache(key, tree, config.redis.ttl.categories);
  return tree;
}

export async function listBrands() {
  const key = 'brands:all';
  const cached = await getCache(key);
  if (cached) return cached;
  const rows = await Brand.findAll({ order: [['name', 'ASC']] });
  await setCache(key, rows, config.redis.ttl.brands);
  return rows;
}

export async function listBanners() {
  const key = 'banners:active';
  const cached = await getCache(key);
  if (cached) return cached;
  const now = new Date();
  const rows = await Banner.findAll({
    where: {
      starts_at: { [Op.lte]: now },
      ends_at: { [Op.gte]: now },
    },
    order: [['sort_order', 'ASC']],
  });
  await setCache(key, rows, config.redis.ttl.banners);
  return rows;
}

export async function listProducts(q) {
  const page = q.page || 1, limit = q.limit || 20;
  const offset = (page - 1) * limit;
  const sort = SORTS[q.sort] || SORTS.newest;
  const cacheKey = `products:${page}:${limit}:${sort[0]}:${sort[1]}:${q.category_id || '-'}:${q.brand_id || '-'}:${q.min_price ?? '-'}:${q.max_price ?? '-'}:${q.search || '-'}:${q.featured || '-'}`;
  const cached = await getCache(cacheKey);
  if (cached) return cached;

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

  const { count: total, rows } = await Product.findAndCountAll({
    where,
    include: [{ model: Brand, as: 'brand', attributes: ['name'] }],
    order: [sort],
    limit,
    offset,
  });

  const formattedRows = rows.map((r) => {
    const plain = r.get({ plain: true });
    plain.brand_name = plain.brand?.name || null;
    delete plain.brand;
    return plain;
  });

  const meta = paginate(page, limit, total);
  const payload = { data: formattedRows, meta };
  await setCache(cacheKey, payload, config.redis.ttl.productsList);
  return payload;
}

export async function getProductBySlug(slug) {
  const key = `product:detail:${slug}`;
  const cached = await getCache(key);
  if (cached) return cached;

  const productInstance = await Product.findOne({
    where: { slug },
    include: [
      { model: Brand, as: 'brand', attributes: ['name'] },
      { model: Category, as: 'category', attributes: ['name'] },
      { model: ProductImage, as: 'images', order: [['sort_order', 'ASC']] },
      { model: ProductVariant, as: 'variants' },
      { model: ProductAttribute, as: 'attributes' }
    ]
  });

  if (!productInstance) throw ApiError.notFound('Không tìm thấy sản phẩm.');
  const product = productInstance.get({ plain: true });
  product.brand_name = product.brand?.name || null;
  product.category_name = product.category?.name || null;
  delete product.brand;
  delete product.category;

  await setCache(key, product, config.redis.ttl.productDetail);
  return product;
}

export async function createProduct(data, actor) {
  const slug = slugify(data.name);
  const product = await Product.create({ ...data, slug });
  await snapshot({ entity: 'products', entity_id: product.id, data: product.get({ plain: true }), action: 'create', actor_id: actor?.id });
  await audit({ user_id: actor?.id, action: 'create', entity: 'products', entity_id: product.id, meta: { name: product.name } });
  await invalidateProductCaches();
  return product;
}

export async function updateProduct(id, data, actor) {
  const existing = await Product.findByPk(id);
  if (!existing) throw ApiError.notFound();
  await snapshot({ entity: 'products', entity_id: id, data: existing.get({ plain: true }), action: 'update', actor_id: actor?.id });
  await Product.update(data, { where: { id } });
  const updated = await Product.findByPk(id);
  await audit({ user_id: actor?.id, action: 'update', entity: 'products', entity_id: id, meta: Object.keys(data) });
  await invalidateProductCaches();
  return updated;
}

export async function deleteProduct(id, actor) {
  const existing = await Product.findByPk(id);
  if (!existing) throw ApiError.notFound();
  await snapshot({ entity: 'products', entity_id: id, data: existing.get({ plain: true }), action: 'delete', actor_id: actor?.id });
  await Product.destroy({ where: { id } });
  await audit({ user_id: actor?.id, action: 'delete', entity: 'products', entity_id: id });
  await invalidateProductCaches();
  return { deleted: true };
}

export async function invalidateProductCaches() {
  await delCacheByPrefix('products:');
  await delCacheByPrefix('product:detail:');
  await delCacheByPrefix('categories:');
  await delCacheByPrefix('brands:');
  await delCacheByPrefix('banners:');
}
