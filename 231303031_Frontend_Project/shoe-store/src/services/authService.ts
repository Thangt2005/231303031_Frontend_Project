import { api } from './api';
import type { AuthRes, RegisterData, User } from '../types/auth';

const KEY_USER = 'user';
const KEY_TOKEN = 'token';

export async function loginApi(username: string, password: string): Promise<AuthRes> {
  const res = await api.post<AuthRes>('/auth/login', { username, password });
  return res.data;
}

export async function registerApi(data: RegisterData): Promise<AuthRes> {
  const res = await api.post<AuthRes>('/auth/register', data);
  return res.data;
}

export async function resetPassApi(email: string, newPassword: string): Promise<void> {
  await api.post('/auth/reset-password', { email, newPassword });
}

export function getSession(): { user: User | null; token: string | null } {
  if (typeof localStorage === 'undefined') return { user: null, token: null };
  try {
    const rawUser = localStorage.getItem(KEY_USER);
    const token = localStorage.getItem(KEY_TOKEN);
    const user: User | null = rawUser ? JSON.parse(rawUser) : null;
    if (user && !token) return { user: null, token: null };
    return { user, token };
  } catch {
    return { user: null, token: null };
  }
}

export function saveSession(user: User, token: string) {
  localStorage.setItem(KEY_USER, JSON.stringify(user));
  localStorage.setItem(KEY_TOKEN, token);
}

export function clearSession() {
  localStorage.removeItem(KEY_USER);
  localStorage.removeItem(KEY_TOKEN);
}
