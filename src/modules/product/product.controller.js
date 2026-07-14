import { route, ok } from '../../lib/response.js';
import { validate } from '../../lib/validate.js';
import * as productSvc from './product.service.js';
import { requireAdmin } from '../../middlewares/authMiddleware.js';
import { productQuerySchema, productCreateSchema, productUpdateSchema } from './product.validator.js';

export const categoriesController = route(async () => ok(await productSvc.listCategories()));
export const brandsController = route(async () => ok(await productSvc.listBrands()));
export const bannersController = route(async () => ok(await productSvc.listBanners()));
export const productsController = route(async (request) => {
  const q = validate(productQuerySchema, request.query);
  const payload = await productSvc.listProducts(q);
  return ok(payload.data, payload.meta);
});
export const productDetailController = route(async (request) => ok(await productSvc.getProductBySlug(request.params.slug)));

// Admin
export const adminCreateProduct = route(async (request) => {
  const actor = await requireAdmin(request);
  const data = validate(productCreateSchema, request.body);
  return ok(await productSvc.createProduct(data, actor));
});
export const adminUpdateProduct = route(async (request) => {
  const actor = await requireAdmin(request);
  const data = validate(productUpdateSchema, request.body);
  return ok(await productSvc.updateProduct(Number(request.params.id), data, actor));
});
export const adminDeleteProduct = route(async (request) => {
  const actor = await requireAdmin(request);
  return ok(await productSvc.deleteProduct(Number(request.params.id), actor));
});
