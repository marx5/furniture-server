import { z } from '../../lib/validate.js';
import { addressSchema } from '../auth/auth.validator.js';
export const wishlistSchema = z.object({ product_id: z.number().int() });
export { addressSchema };
