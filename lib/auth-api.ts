import { API_BASE_URL } from '@/lib/api-config';

export type LoginPayload = {
  identifier: string;
  password: string;
};

export type RegisterPayload = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
};

export type AuthResponse = {
  accessToken?: string;
  token?: string;
  refreshToken?: string;
  user?: {
    id?: string;
    fullName?: string;
    email?: string;
    phone?: string;
    role?: string;
  };
  [key: string]: unknown;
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
      'Yeu cau that bai. Vui long thu lai.';
    console.log('[mobile-auth]', init?.method ?? 'GET', url, response.status, body);
    throw new Error(detail);
  }

  return body as T;
}

export function login(payload: LoginPayload) {
  return request<AuthResponse>(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function register(payload: RegisterPayload) {
  return request<AuthResponse>(`${API_BASE_URL}/api/auth/register`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
