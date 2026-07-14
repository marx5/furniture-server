import { route, ok } from '../../lib/response.js';
import { validate } from '../../lib/validate.js';
import * as authSvc from '../auth/auth.service.js';
import * as orderSvc from './order.service.js';
import { checkoutSchema } from './order.validator.js';

export const listOrdersController = route(async (request, reply) => {
  const id = authSvc.resolveIdentity(request, reply);
  return ok(await orderSvc.listOrders(id));
});
export const getOrderController = route(async (request, reply) => {
  const id = authSvc.resolveIdentity(request, reply);
  return ok(await orderSvc.getOrder(id, Number(request.params.id)));
});
export const checkoutController = route(async (request, reply) => {
  const id = authSvc.resolveIdentity(request, reply);
  const b = validate(checkoutSchema, request.body);
  return ok(await orderSvc.checkout(id, b));
});
