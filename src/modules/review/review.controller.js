import { route, ok } from '../../lib/response.js';
import { validate } from '../../lib/validate.js';
import { requireAuth, requireAdmin } from '../../middlewares/authMiddleware.js';
import * as reviewSvc from './review.service.js';
import { reviewCreateSchema } from './review.validator.js';

export const listReviewsController = route(async (request) => ok(await reviewSvc.listReviews(request.params.slug)));
export const createReviewController = route(async (request) => { const u = await requireAuth(request); const b = validate(reviewCreateSchema, request.body); return ok(await reviewSvc.createReview(u, request.params.slug, b)); });
// Admin
export const pendingReviewsController = route(async () => ok(await reviewSvc.listPendingReviews()));
export const approveReviewController = route(async (request) => { const a = await requireAdmin(request); return ok(await reviewSvc.approveReview(Number(request.params.id), a)); });
