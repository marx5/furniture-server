import * as wlCtrl from './wishlist.controller.js';

export default async function wishlistRouter(fastify) {
  fastify.get('/wishlist', wlCtrl.listWishlistController);
  fastify.post('/wishlist', wlCtrl.addWishlistController);
  fastify.delete('/wishlist/:product_id', wlCtrl.removeWishlistController);
  fastify.get('/addresses', wlCtrl.listAddressesController);
  fastify.post('/addresses', wlCtrl.createAddressController);
}
