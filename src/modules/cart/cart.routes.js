import * as cartCtrl from './cart.controller.js';

export default async function cartRouter(fastify) {
  fastify.get('/cart', cartCtrl.getCartController);
  fastify.post('/cart', cartCtrl.addCartController);
  fastify.patch('/cart/:id', cartCtrl.updateCartController);
  fastify.delete('/cart/:id', cartCtrl.removeCartController);
  fastify.delete('/cart', cartCtrl.clearCartController);
}
