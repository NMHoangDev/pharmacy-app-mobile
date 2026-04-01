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
    throw new Error((body as any)?.message || 'Lỗi kết nối Appointment API');
  }
  return body as T;
}

export function getAppointments(userId: string, token: string, page = 0, size = 20): Promise<any> {
  return request<any>(`${API_BASE_URL}/api/appointments/user/${userId}?page=${page}&size=${size}`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` }
  });
}
