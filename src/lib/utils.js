// Standard pagination helper.
export function paginate(page = 1, limit = 20, total = 0) {
  page = Math.max(1, Number(page) || 1);
  limit = Math.min(100, Math.max(1, Number(limit) || 20));
  const totalPages = Math.ceil(total / limit) || 0;
  return { page, limit, total: Number(total), totalPages };
}

export function slugify(str) {
  return String(str)
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || Math.random().toString(36).slice(2, 10);
}

export function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}
