import { z } from '../../lib/validate.js';
export const reviewCreateSchema = z.object({ rating: z.number().min(1).max(5).optional(), title: z.string().max(160).optional(), comment: z.string().max(2000).optional() });
