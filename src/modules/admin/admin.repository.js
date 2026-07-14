import { AuditLog, Snapshot, User, Product, Order } from '../../models/index.js';

export async function countAuditLogs(entity) {
  const where = entity ? { entity } : {};
  return AuditLog.count({ where });
}

export async function getAuditLogs(entity, limit, offset) {
  const where = entity ? { entity } : {};
  return AuditLog.findAll({
    where,
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });
}

export async function listSnapshots(entity, entity_id) {
  return Snapshot.findAll({
    where: { entity, entity_id },
    order: [['created_at', 'DESC']],
  });
}

export async function countUsers(role) {
  const where = role ? { role } : {};
  return User.count({ where });
}

export async function getUsers(role, limit, offset) {
  const where = role ? { role } : {};
  return User.findAll({
    where,
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });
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
