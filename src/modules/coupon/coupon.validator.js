import { z } from '../../lib/validate.js';
export const couponCheckSchema = z.object({ code: z.string().min(1), subtotal: z.number().nonnegative().optional() });
export const couponCreateSchema = z.object({
  code: z.string().min(3).max(40),
  type: z.enum(['percent', 'fixed']),
  value: z.number().positive(),
  min_subtotal: z.number().nonnegative().optional(),
  ends_at: z.string(),
});
