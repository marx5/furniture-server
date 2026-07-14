import { User } from '../../models/index.js';

export async function getUserByOAuth(provider, oauthId) {
  return User.findOne({ where: { oauth_provider: provider, oauth_id: oauthId } });
}

export async function getUserByEmail(email) {
  return User.findOne({ where: { email } });
}

export async function updateUserOAuth(id, data) {
  await User.update(data, { where: { id } });
  return User.findByPk(id);
}

export async function insertUser(data) {
  return User.create(data);
}

export async function getUserById(id) {
  return User.findByPk(id);
}
