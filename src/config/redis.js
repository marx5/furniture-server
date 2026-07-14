export default {
  host: process.env.REDIS_HOST || 'redis',
  port: Number(process.env.REDIS_PORT || 6379),
  password: process.env.REDIS_PASSWORD || '',
  // Cache TTLs (seconds)
  ttl: {
    categories: 600,
    productsList: 60,
    productDetail: 300,
    banners: 600,
    brands: 600,
  },
};
