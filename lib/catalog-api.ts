import { API_BASE_URL } from '@/lib/api-config';

export type CatalogCategory = {
  id: number | string;
  name: string;
  slug?: string;
};

export type CatalogProduct = {
  id: number | string;
  slug?: string;
  name: string;
  description?: string;
  imageUrl?: string;
  image?: string;
  categoryId?: number | string;
  price?: number;
  salePrice?: number;
  baseSalePrice?: number;
  prescriptionRequired?: boolean;
  attributes?: Record<string, unknown> | string | null;
  createdAt?: string;
};

function parseAttributes(value: CatalogProduct['attributes']) {
  if (!value) return {};
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
}

export function formatCurrency(value: number) {
  return `${Number(value || 0).toLocaleString('vi-VN')} d`;
}

async function parseJsonSafe(response: Response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

async function request<T>(url: string) {
  const response = await fetch(url);
  const body = await parseJsonSafe(response);

  if (!response.ok) {
    console.log('[mobile-catalog]', 'GET', url, response.status, body);
    const detail =
      (body && typeof body === 'object' && 'message' in body && String(body.message)) ||
      'Khong the tai du lieu.';
    throw new Error(detail);
  }

  return body as T;
}

function mapProduct(item: CatalogProduct) {
  const attrs = parseAttributes(item.attributes);
  const priceValue = Number(item.price ?? item.salePrice ?? item.baseSalePrice ?? 0);

  return {
    ...item,
    attributes: attrs,
    priceValue,
    priceLabel: formatCurrency(priceValue),
    brand:
      (typeof attrs.brand === 'string' && attrs.brand) ||
      (typeof attrs.manufacturer === 'string' && attrs.manufacturer) ||
      'PharmaCare',
    audience:
      (typeof attrs.audience === 'string' && attrs.audience) ||
      (typeof attrs.target === 'string' && attrs.target) ||
      '',
    imageUrl:
      item.imageUrl ||
      item.image ||
      (typeof attrs.imageUrl === 'string' && attrs.imageUrl) ||
      'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=800&q=80',
    dosageForm:
      (typeof attrs.dosageForm === 'string' && attrs.dosageForm) ||
      (typeof attrs.form === 'string' && attrs.form) ||
      '',
    activeIngredient:
      (typeof attrs.activeIngredient === 'string' && attrs.activeIngredient) ||
      (typeof attrs.ingredient === 'string' && attrs.ingredient) ||
      '',
    usage:
      (typeof attrs.usage === 'string' && attrs.usage) ||
      (typeof attrs.usageDosage === 'string' && attrs.usageDosage) ||
      '',
    warnings:
      (typeof attrs.warning === 'string' && attrs.warning) ||
      (typeof attrs.contraindications === 'string' && attrs.contraindications) ||
      '',
  };
}

export async function fetchCategories() {
  const payload = await request<CatalogCategory[] | { data?: CatalogCategory[] }>(
    `${API_BASE_URL}/api/catalog/public/categories`
  );

  if (Array.isArray(payload)) return payload;
  return Array.isArray(payload?.data) ? payload.data : [];
}

export async function fetchProducts(size = 20) {
  const payload = await request<
    CatalogProduct[] | { content?: CatalogProduct[]; data?: CatalogProduct[] }
  >(`${API_BASE_URL}/api/catalog/public/products?size=${size}&sort=name,asc`);

  const items = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.content)
      ? payload.content
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

  return items.map(mapProduct);
}

export async function fetchProductById(id: string | number) {
  const payload = await request<CatalogProduct>(`${API_BASE_URL}/api/catalog/public/products/${id}`);
  return mapProduct(payload);
}

// ─── Reviews API ─────────────────────────────────────────────────────────────
export async function fetchReviewSummary(productId: string | number) {
  try {
    const payload = await request<any>(`${API_BASE_URL}/api/reviews/product/${productId}/summary`);
    return payload || { averageRating: 0, totalReviews: 0, ratingCounts: {} };
  } catch {
    return { averageRating: 0, totalReviews: 0, ratingCounts: {} };
  }
}

export async function fetchProductReviews(productId: string | number, size = 10) {
  try {
    const payload = await request<any>(`${API_BASE_URL}/api/reviews/product/${productId}?size=${size}&sort=createdAt,desc`);
    return Array.isArray(payload?.content) ? payload.content : [];
  } catch {
    return [];
  }
}
