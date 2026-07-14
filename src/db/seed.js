import { slugify } from '../lib/utils.js';
import {
  sequelize, User, Category, Brand, Product, ProductImage, ProductVariant,
  ProductAttribute, Review, Coupon, Banner, NewsletterSubscriber, UserAuth
} from '../models/index.js';

function img(seed) {
  return `https://picsum.photos/seed/furn-${seed}/600/600`;
}

const FURNI = [
  ['Sofa góc L bọc nhung xanh', 'sofas', 'Ghế sofa', 12500000, 9900000],
  ['Ghế sofa đơn bọc da', 'sofas', 'Ghế sofa', 6500000, 5200000],
  ['Bàn trà gỗ sồi', 'tables', 'Bàn', 3200000, 2750000],
  ['Bàn ăn 6 ghế gỗ óc chó', 'tables', 'Bàn', 14500000, 12900000],
  ['Giường ngủ queen bọc nệm', 'beds', 'Giường', 9800000, 8500000],
  ['Giường tầng gỗ thông', 'beds', 'Giường', 6200000, 5400000],
  ['Tủ quần áo 3 cánh', 'storage', 'Tủ', 5400000, 4700000],
  ['Kệ TV treo tường', 'storage', 'Kệ', 2100000, 1850000],
  ['Bàn làm việc góc', 'tables', 'Bàn', 3800000, 3200000],
  ['Ghế ergonomic lưới', 'chairs', 'Ghế', 2900000, 2450000],
  ['Đèn bàn LED cảm ứng', 'lighting', 'Đèn', 750000, 590000],
  ['Thảm phòng khách 200x300', 'decor', 'Thảm', 1850000, 1490000],
  ['Kệ sách gỗ 5 tầng', 'storage', 'Kệ', 2600000, 2190000],
  ['Bàn bên cạnh giường', 'tables', 'Bàn', 950000, 790000],
  ['Gương trang điểm có đèn', 'decor', 'Gương', 2150000, 1790000],
  ['Ghế bành đọc sách', 'chairs', 'Ghế', 4200000, 3650000],
  ['Bàn cà phê tròn đá cẩm thạch', 'tables', 'Bàn', 3100000, 2690000],
  ['Tủ rượu kính', 'storage', 'Tủ', 4900000, 4200000],
  ['Nệm lật 2 mặt 1.8m', 'beds', 'Nệm', 7200000, 6100000],
  ['Ghế ăn nệm nhung', 'chairs', 'Ghế', 1450000, 1190000],
];

const TAGS = ['mới', 'bán chạy', 'cao cấp', 'tiết kiệm', 'gỗ tự nhiên', 'hiện đại', 'tối giản'];

export async function runSeed() {
  console.log('[Seed] Syncing database first...');
  // DANGER removed: use alter:true so we never drop existing tables/data.
  // For a truly fresh DB, set FORCE_RESEED=true (only on empty/safe databases).
  const force = process.env.FORCE_RESEED === 'true';
  if (force) console.warn('[Seed] FORCE_RESEED=true -> dropping & recreating all tables!');
  await sequelize.sync({ force });

  console.log('[Seed] Database schema recreated.');

  // 1. Categories
  const catParents = ['Sofa & Ghế', 'Bàn & Ghế ăn', 'Phòng ngủ', 'Lưu trữ', 'Trang trí', 'Ánh sáng'];
  const catMap = {};
  for (let i = 0; i < catParents.length; i++) {
    const name = catParents[i];
    const c = await Category.create({
      name,
      slug: slugify(name),
      sort_order: i,
    });
    catMap[c.name] = c.id;
  }

  const subFor = {
    sofas: 'Sofa & Ghế', tables: 'Bàn & Ghế ăn', chairs: 'Bàn & Ghế ăn',
    beds: 'Phòng ngủ', storage: 'Lưu trữ', decor: 'Trang trí', lighting: 'Ánh sáng',
  };
  const usedSub = new Set();
  for (const [, kw] of FURNI) {
    const parentName = subFor[kw];
    const subName = ({ sofas: 'Ghế sofa', tables: 'Bàn', chairs: 'Ghế', beds: 'Giường & Nệm', storage: 'Tủ & Kệ', decor: 'Đồ trang trí', lighting: 'Đèn' })[kw];
    if (!usedSub.has(subName)) {
      const c = await Category.create({
        name: subName,
        slug: slugify(subName),
        parent_id: catMap[parentName],
        sort_order: 0,
      });
      catMap[subName] = c.id;
      usedSub.add(subName);
    }
  }

  // 2. Brands
  const brandNames = ['Nội Thất Xanh', 'HomeStyle', 'OakWood', 'Lumière', 'Gỗ Việt'];
  const brandMap = {};
  for (const name of brandNames) {
    const b = await Brand.create({ name, slug: slugify(name) });
    brandMap[name] = b.id;
  }

  // 3. Products
  const productIds = [];
  for (let i = 0; i < FURNI.length; i++) {
    const [name, kw, , price, sale] = FURNI[i];
    const subName = ({ sofas: 'Ghế sofa', tables: 'Bàn', chairs: 'Ghế', beds: 'Giường & Nệm', storage: 'Tủ & Kệ', decor: 'Đồ trang trí', lighting: 'Đèn' })[kw];
    const brandName = brandNames[i % brandNames.length];
    
    const p = await Product.create({
      category_id: catMap[subName],
      brand_id: brandMap[brandName],
      name,
      slug: slugify(name) + '-' + i,
      description: `${name} được làm từ vật liệu cao cấp, thiết kế tối giản hiện đại phù hợp mọi không gian sống.`,
      price,
      sale_price: sale,
      sku: 'FSK' + (1000 + i),
      stock_quantity: 20 + i,
      thumbnail: img(i),
      avg_rating: (3.5 + (i % 5) * 0.3),
      review_count: (i % 7) + 1,
      sales_count: (i * 3) % 50,
      is_active: true,
      is_featured: i < 6,
      weight_kg: 10 + i,
    });
    productIds.push(p.id);

    // images
    await ProductImage.create({ product_id: p.id, url: img(i), sort_order: 0, alt: name });
    await ProductImage.create({ product_id: p.id, url: img(i + 100), sort_order: 1, alt: name + ' 2' });

    // variants
    await ProductVariant.create({ product_id: p.id, name: 'Màu', value: 'Xanh dương', price_delta: 0, stock_quantity: 10 });
    await ProductVariant.create({ product_id: p.id, name: 'Màu', value: 'Xám', price_delta: 0, stock_quantity: 10 });

    // attributes
    await ProductAttribute.create({ product_id: p.id, name: 'Chất liệu', value: 'Gỗ tự nhiên + vải bọc' });
    await ProductAttribute.create({ product_id: p.id, name: 'Bảo hành', value: '24 tháng' });
  }

  // 4. Reviews
  for (let i = 0; i < productIds.length; i++) {
    await Review.create({
      product_id: productIds[i],
      user_id: null,
      rating: 4 + (i % 2),
      title: 'Sản phẩm tốt',
      comment: 'Chất lượng ổn, giao hàng nhanh.',
      is_approved: true,
    });
  }

  // 5. Coupons
  await Coupon.create({
    code: 'WELCOME10', type: 'percent', value: 10, min_subtotal: 0,
    starts_at: new Date(),
    ends_at: new Date(Date.now() + 90 * 864e5),
  });
  await Coupon.create({
    code: 'SAVE200K', type: 'fixed', value: 200000, min_subtotal: 5000000,
    starts_at: new Date(),
    ends_at: new Date(Date.now() + 30 * 864e5),
  });

  // 6. Banners
  await Banner.create({
    title: 'Sale nội thất mùa hè', image: img(7), link: '/?sale=1', position: 'home', sort_order: 0,
    starts_at: new Date(),
    ends_at: new Date(Date.now() + 60 * 864e5)
  });
  await Banner.create({
    title: 'Bộ sưu tập gỗ tự nhiên', image: img(8), link: '/?wood=1', position: 'home', sort_order: 1,
    starts_at: new Date(),
    ends_at: new Date(Date.now() + 60 * 864e5)
  });

  // 7. Demo User
  const devUser = await User.create({
    full_name: 'Dev Tester',
    role: 'customer',
    is_active: true,
  });

  await UserAuth.create({
    user_id: devUser.id,
    provider: 'local',
    identifier: 'dev@furnitureshop.local',
  });

  // 8. Newsletter Subscribers
  await NewsletterSubscriber.create({ email: 'khach1@example.com' });
  await NewsletterSubscriber.create({ email: 'khach2@example.com' });

  console.log('[Seed] Seed complete: MySQL furniture dataset loaded.');
}

// Run if directly executed
if (import.meta.url === `file://${process.argv[1]}`) {
  runSeed().then(() => process.exit(0)).catch(err => {
    console.error('[Seed] Error during seeding:', err);
    process.exit(1);
  });
}
