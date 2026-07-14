import crypto from 'node:crypto';

/**
 * Hash a password using scrypt
 * @param {string} password 
 * @returns {Promise<string>} Format: "salt:hash"
 */
export function hashPassword(password) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(`${salt}:${derivedKey.toString('hex')}`);
    });
  });
}

/**
 * Verify a password against a stored hash
 * @param {string} password 
 * @param {string} storedHash Format: "salt:hash"
 * @returns {Promise<boolean>}
 */
export function verifyPassword(password, storedHash) {
  return new Promise((resolve, reject) => {
    if (!storedHash || !storedHash.includes(':')) {
      return resolve(false);
    }
    const [salt, key] = storedHash.split(':');
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      const matches = crypto.timingSafeEqual(
        Buffer.from(key, 'hex'),
        derivedKey
      );
      resolve(matches);
    });
  });
}
