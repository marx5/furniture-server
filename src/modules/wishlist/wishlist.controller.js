import { route, ok } from '../../lib/response.js';
import { validate } from '../../lib/validate.js';
import { requireAuth } from '../../middlewares/authMiddleware.js';
import * as wlSvc from './wishlist.service.js';
import { wishlistSchema, addressSchema } from './wishlist.validator.js';

export const listWishlistController = route(async (request) => { const u = await requireAuth(request); return ok(await wlSvc.listWishlist(u)); });
export const addWishlistController = route(async (request) => { const u = await requireAuth(request); const b = validate(wishlistSchema, request.body); return ok(await wlSvc.addWishlist(u, b.product_id)); });
export const removeWishlistController = route(async (request) => { const u = await requireAuth(request); return ok(await wlSvc.removeWishlist(u, Number(request.params.product_id))); });
export const listAddressesController = route(async (request) => { const u = await requireAuth(request); return ok(await wlSvc.listAddresses(u)); });
export const createAddressController = route(async (request) => { const u = await requireAuth(request); const b = validate(addressSchema, request.body); return ok(await wlSvc.createAddress(u, b)); });
