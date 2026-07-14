import sequelize from '../db/index.js';
import User from './User.js';
import Category from './Category.js';
import Brand from './Brand.js';
import Product from './Product.js';
import ProductImage from './ProductImage.js';
import ProductVariant from './ProductVariant.js';
import ProductAttribute from './ProductAttribute.js';
import ShippingAddress from './ShippingAddress.js';
import CartItem from './CartItem.js';
import Order from './Order.js';
import OrderItem from './OrderItem.js';
import Coupon from './Coupon.js';
import Review from './Review.js';
import Wishlist from './Wishlist.js';
import Banner from './Banner.js';
import NewsletterSubscriber from './NewsletterSubscriber.js';
import AuditLog from './AuditLog.js';
import Snapshot from './Snapshot.js';
import UserAuth from './UserAuth.js';

const models = {
  User,
  Category,
  Brand,
  Product,
  ProductImage,
  ProductVariant,
  ProductAttribute,
  ShippingAddress,
  CartItem,
  Order,
  OrderItem,
  Coupon,
  Review,
  Wishlist,
  Banner,
  NewsletterSubscriber,
  AuditLog,
  Snapshot,
  UserAuth,
};

// 1. Initialize models
Object.values(models).forEach((model) => {
  if (typeof model.initModel === 'function') {
    model.initModel(sequelize);
  }
});

// 2. Setup associations
Object.values(models).forEach((model) => {
  if (typeof model.associate === 'function') {
    model.associate(models);
  }
});

export {
  sequelize,
  User,
  Category,
  Brand,
  Product,
  ProductImage,
  ProductVariant,
  ProductAttribute,
  ShippingAddress,
  CartItem,
  Order,
  OrderItem,
  Coupon,
  Review,
  Wishlist,
  Banner,
  NewsletterSubscriber,
  AuditLog,
  Snapshot,
  UserAuth,
};
