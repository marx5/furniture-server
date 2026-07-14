import * as adminCtrl from './admin.controller.js';

export default async function adminRouter(fastify) {
  fastify.get('/admin/stats', adminCtrl.statsController);
  fastify.get('/admin/audit', adminCtrl.auditController);
  fastify.get('/admin/snapshots/:entity/:id', adminCtrl.snapshotsController);
  fastify.get('/admin/users', adminCtrl.usersController);
  fastify.post('/admin/cache/clear', adminCtrl.clearCacheController);
}
