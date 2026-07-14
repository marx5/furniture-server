import * as authCtrl from './auth.controller.js';

export default async function authRouter(fastify) {
  fastify.get('/auth/me', authCtrl.meController);
  fastify.get('/auth/google', authCtrl.googleStartController);
  fastify.get('/auth/google/callback', authCtrl.googleCallbackController);
  fastify.post('/auth/register', authCtrl.registerController);
  fastify.post('/auth/login', authCtrl.loginController);
  fastify.post('/auth/logout', authCtrl.logoutController);
  fastify.put('/auth/profile', authCtrl.updateProfileController);
  fastify.post('/auth/avatar', authCtrl.uploadAvatarController);

}
