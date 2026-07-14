import * as orderCtrl from './order.controller.js';

export default async function orderRouter(fastify) {
  fastify.get('/orders', orderCtrl.listOrdersController);
  fastify.get('/orders/:id', orderCtrl.getOrderController);
  fastify.post('/orders/checkout', orderCtrl.checkoutController);
}
