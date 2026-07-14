import { z } from '../../lib/validate.js';
export const cartItemSchema = z.object({
  product_id: z.number().int(),
  variant_id: z.number().int().nullable().optional(),
  quantity: z.number().int().min(1).max(99).optional(),
});
export const cartUpdateSchema = z.object({ quantity: z.number().int().min(1).max(99) });
