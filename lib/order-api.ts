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
    throw new Error((body as any)?.message || 'Lỗi kết nối Order API');
  }
  return body as T;
}

export type CheckoutItem = {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
};

export type ShippingAddressRequest = {
  fullName: string;
  phone: string;
  addressLine: string;
  provinceName: string;
  provinceCode: string;
  districtName: string;
  districtCode: string;
  wardName: string;
  wardCode: string;
};

export type OrderCheckoutRequest = {
  userId: string;
  items: CheckoutItem[];
  branchId?: string;
  shippingAddress?: ShippingAddressRequest;
  shippingMethod: string;
  paymentMethod: string;
  promoCode?: string;
  note?: string;
};

export type CheckoutQuoteResponse = {
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  grandTotal: number;
};

export type CheckoutResponse = {
  orderId: string;
  status: string;
};

export function computeQuote(payload: OrderCheckoutRequest, token?: string | null): Promise<CheckoutQuoteResponse> {
  const init: RequestInit = {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };
  return request<CheckoutQuoteResponse>(`${API_BASE_URL}/api/checkout/quote`, init);
}

export function placeOrder(payload: OrderCheckoutRequest, token?: string | null): Promise<CheckoutResponse> {
  const init: RequestInit = {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };
  return request<CheckoutResponse>(`${API_BASE_URL}/api/orders`, init);
}

export function listOrders(userId: string, token: string): Promise<any[]> {
  return request<any[]>(`${API_BASE_URL}/api/orders/user/${userId}`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` }
  });
}
