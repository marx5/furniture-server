import { AuditLog, Snapshot } from '../models/index.js';

// Write an audit log entry. Stores actor, action, target entity + snapshot.
export async function audit({ user_id = null, action, entity = null, entity_id = null, meta = null, trx = null }) {
  const options = trx ? { transaction: trx } : {};
  return AuditLog.create({
    user_id, action, entity, entity_id, meta,
  }, options);
}

// Persist a full snapshot of a record (before create/update/delete) for history view.
// action is required (create|update|delete|restore).
export async function snapshot({ entity, entity_id, data, action, actor_id = null, trx = null }) {
  if (!action) throw new Error('snapshot requires action');
  const options = trx ? { transaction: trx } : {};
  return Snapshot.create({ entity, entity_id, data, action, actor_id }, options);
}
