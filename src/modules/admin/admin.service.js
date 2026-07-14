import { AuditLog, Snapshot, User, Product, Order } from '../../models/index.js';
import { paginate } from '../../lib/utils.js';
import { delCacheByPrefix } from '../../cache.js';
import * as authSvc from '../auth/auth.service.js';

export async function listAudit({ page = 1, limit = 20, entity = null }) {
  const where = entity ? { entity } : {};
  const { count: total, rows: data } = await AuditLog.findAndCountAll({
    where,
    order: [['created_at', 'DESC']],
    limit,
    offset: (page - 1) * limit,
  });
  return { data, meta: paginate(page, limit, total) };
}

export async function listSnapshots(entity, entity_id) {
  return Snapshot.findAll({
    where: { entity, entity_id },
    order: [['created_at', 'DESC']],
  });
}

export async function listUsers({ page = 1, limit = 20, role = null }) {
  const where = role ? { role } : {};
  const { count: total, rows: data } = await User.findAndCountAll({
    where,
    order: [['created_at', 'DESC']],
    limit,
    offset: (page - 1) * limit,
  });
  return { data, meta: paginate(page, limit, total) };
}

export async function clearCache() {
  await delCacheByPrefix('products:');
  await delCacheByPrefix('product:detail:');
  await delCacheByPrefix('categories:');
  await delCacheByPrefix('brands:');
  await delCacheByPrefix('banners:');
  return { cleared: true };
}

export async function stats() {
  const [products, orders, users, totalRevenueResult] = await Promise.all([
    Product.count(),
    Order.count(),
    User.count(),
    Order.sum('total'),
  ]);
  const revenue = Number(totalRevenueResult) || 0;
  return { products, orders, users, revenue };
}
