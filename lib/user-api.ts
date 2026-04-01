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
    throw new Error((body as any)?.message || 'Lỗi kết nối User API');
  }
  return body as T;
}

export type ProfileResponse = {
  id: string;
  email: string;
  phone: string | null;
  fullName: string | null;
  avatarBase64: string | null;
};

export type ProfileRequest = {
  email: string;
  phone?: string | null;
  fullName?: string | null;
  avatarBase64?: string | null;
};

export function getProfile(userId: string, token: string): Promise<ProfileResponse> {
  const init: RequestInit = {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  };
  return request<ProfileResponse>(`${API_BASE_URL}/api/users/${userId}`, init);
}

export function updateProfile(userId: string, payload: ProfileRequest, token: string): Promise<ProfileResponse> {
  const init: RequestInit = {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  };
  return request<ProfileResponse>(`${API_BASE_URL}/api/users/${userId}`, init);
}
