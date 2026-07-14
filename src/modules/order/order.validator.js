import { z } from '../../lib/validate.js';
export const checkoutSchema = z.object({
  coupon_code: z.string().optional(),
  shipping_address_id: z.number().int().optional(),
  payment_method: z.enum(['cod', 'bank', 'card', 'momo']).optional(),
});
