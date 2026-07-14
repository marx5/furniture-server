import * as productCtrl from './product.controller.js';

export default async function productRouter(fastify) {
  fastify.get('/categories', productCtrl.categoriesController);
  fastify.get('/brands', productCtrl.brandsController);
  fastify.get('/banners', productCtrl.bannersController);
  fastify.get('/products', productCtrl.productsController);
  fastify.get('/products/:slug', productCtrl.productDetailController);
  fastify.post('/admin/products', productCtrl.adminCreateProduct);
  fastify.patch('/admin/products/:id', productCtrl.adminUpdateProduct);
  fastify.delete('/admin/products/:id', productCtrl.adminDeleteProduct);
}
