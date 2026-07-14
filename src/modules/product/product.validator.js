import { z } from '../../lib/validate.js';

export const productQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'rating', 'popular']).optional(),
  category_id: z.coerce.number().int().optional(),
  brand_id: z.coerce.number().int().optional(),
  min_price: z.coerce.number().optional(),
  max_price: z.coerce.number().optional(),
  search: z.string().max(80).optional(),
  featured: z.enum(['true', 'false']).optional(),
});

export const productCreateSchema = z.object({
  name: z.string().min(2).max(200),
  category_id: z.number().int().optional(),
  brand_id: z.number().int().optional(),
  description: z.string().optional(),
  price: z.number().nonnegative(),
  sale_price: z.number().nonnegative().optional(),
  stock_quantity: z.number().int().min(0).optional(),
  thumbnail: z.string().optional(),
  is_featured: z.boolean().optional(),
});

export const productUpdateSchema = productCreateSchema.partial();
