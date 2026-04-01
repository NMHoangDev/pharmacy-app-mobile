import { API_BASE_URL } from '@/lib/api-config';

export type CartResponseItem = {
  productId: string;
  quantity: number;
};

export type CartResponse = {
  branchId: string | null;
  items: CartResponseItem[];
};

export type CartItemRequest = {
  productId: string;
  quantity: number;
  branchId?: string;
};

export type CheckoutItem = {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
};

export type CheckoutRequest = {
  userId: string;
  items: CheckoutItem[];
  branchId?: string;
};

export type CheckoutResponse = {
  orderId: string;
  status: string;
  reservationId: string;
};

async function parseJsonSafe(response: Response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  const body = await parseJsonSafe(response);

  if (!response.ok) {
    const detail =
      (body && typeof body === 'object' && 'message' in body && String(body.message)) ||
      'Lỗi khi kết nối Cart API.';
    throw new Error(detail);
  }

  return body as T;
}

export function getCart(userId: string, token?: string | null): Promise<CartResponse> {
  const init: RequestInit = {
    method: 'GET',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };
  return request<CartResponse>(`${API_BASE_URL}/api/orders/cart/${userId}`, init);
}

export function upsertCartItem(
  userId: string,
  payload: CartItemRequest,
  token?: string | null
): Promise<CartResponse> {
  const init: RequestInit = {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };
  return request<CartResponse>(`${API_BASE_URL}/api/orders/cart/${userId}/items`, init);
}

export function removeCartItem(userId: string, productId: string, token?: string | null): Promise<CartResponse> {
  const init: RequestInit = {
    method: 'DELETE',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };
  return request<CartResponse>(`${API_BASE_URL}/api/orders/cart/${userId}/items/${productId}`, init);
}

export function checkout(payload: CheckoutRequest, token?: string | null): Promise<CheckoutResponse> {
  const init: RequestInit = {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };
  return request<CheckoutResponse>(`${API_BASE_URL}/api/orders`, init);
}
