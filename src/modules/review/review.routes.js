import * as reviewCtrl from './review.controller.js';

export default async function reviewRouter(fastify) {
  fastify.get('/products/:slug/reviews', reviewCtrl.listReviewsController);
  fastify.post('/products/:slug/reviews', reviewCtrl.createReviewController);
  fastify.get('/admin/reviews/pending', reviewCtrl.pendingReviewsController);
  fastify.post('/admin/reviews/:id/approve', reviewCtrl.approveReviewController);
}
