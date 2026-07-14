import { z } from '../../lib/validate.js';
export const auditQuerySchema = z.object({ page: z.coerce.number().optional(), limit: z.coerce.number().optional(), entity: z.string().optional() });
