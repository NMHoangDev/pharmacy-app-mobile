import { API_BASE_URL } from './api-config';

async function parseJsonSafe(response: Response) {
  const text = await response.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch { return { message: text }; }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
  const body = await parseJsonSafe(response);
  if (!response.ok) {
    throw new Error((body as any)?.message || 'Lỗi kết nối Discount API');
  }
  return body as T;
}

export type DiscountResponse = {
  id: number;
  name: string;
  code: string;
  type: 'PERCENTAGE' | 'FIXED_AMOUNT';
  value: number;
  maxDiscount?: number;
  minOrderValue?: number;
  endDate: string;
};

export function getAvailableDiscounts(token?: string | null): Promise<DiscountResponse[]> {
  const init: RequestInit = {
    method: 'GET',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };
  // Gateway mapping: /user/discounts/** passes to discount-service
  return request<DiscountResponse[]>(`${API_BASE_URL}/user/discounts/available`, init);
}
