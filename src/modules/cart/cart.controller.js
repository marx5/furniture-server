import { route, ok } from '../../lib/response.js';
import { validate } from '../../lib/validate.js';
import * as authSvc from '../auth/auth.service.js';
import * as cartSvc from './cart.service.js';
import { cartItemSchema, cartUpdateSchema } from './cart.validator.js';

export const getCartController = route(async (request, reply) => {
  const id = authSvc.resolveIdentity(request, reply);
  return ok(await cartSvc.getCart(id));
});
export const addCartController = route(async (request, reply) => {
  const id = authSvc.resolveIdentity(request, reply);
  const b = validate(cartItemSchema, request.body);
  return ok(await cartSvc.addToCart(id, b));
});
export const updateCartController = route(async (request, reply) => {
  const id = authSvc.resolveIdentity(request, reply);
  const b = validate(cartUpdateSchema, request.body);
  return ok(await cartSvc.updateCartItem(id, Number(request.params.id), b.quantity));
});
export const removeCartController = route(async (request, reply) => {
  const id = authSvc.resolveIdentity(request, reply);
  return ok(await cartSvc.removeCartItem(id, Number(request.params.id)));
});
export const clearCartController = route(async (request, reply) => {
  const id = authSvc.resolveIdentity(request, reply);
  return ok(await cartSvc.clearCart(id));
});
