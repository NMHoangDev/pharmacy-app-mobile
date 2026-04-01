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
    throw new Error((body as any)?.message || 'Lỗi kết nối Payment API');
  }
  return body as T;
}

export type PaymentInitiateRequest = {
  orderId: string;
  amount: number;
  provider: string; // VNPAY, ZALOPAY
  orderInfo?: string;
  returnUrl?: string;
};

export type PaymentInitiateResponse = {
  paymentUrl: string;
  message: string;
};

export function initiatePayment(payload: PaymentInitiateRequest, token?: string | null): Promise<PaymentInitiateResponse> {
  const init: RequestInit = {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };
  return request<PaymentInitiateResponse>(`${API_BASE_URL}/api/payments/initiate`, init);
}
