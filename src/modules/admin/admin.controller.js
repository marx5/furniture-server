import { route, ok } from '../../lib/response.js';
import { validate } from '../../lib/validate.js';
import { requireAdmin } from '../../middlewares/authMiddleware.js';
import * as adminSvc from './admin.service.js';
import { auditQuerySchema } from './admin.validator.js';

export const auditController = route(async (request) => { await requireAdmin(request); const q = validate(auditQuerySchema, request.query); const r = await adminSvc.listAudit(q); return ok(r.data, r.meta); });
export const snapshotsController = route(async (request) => { await requireAdmin(request); return ok(await adminSvc.listSnapshots(request.params.entity, Number(request.params.id))); });
export const usersController = route(async (request) => { await requireAdmin(request); const r = await adminSvc.listUsers(validate(auditQuerySchema, request.query)); return ok(r.data, r.meta); });
export const clearCacheController = route(async (request) => { await requireAdmin(request); return ok(await adminSvc.clearCache()); });
export const statsController = route(async (request) => { await requireAdmin(request); return ok(await adminSvc.stats()); });
