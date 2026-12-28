import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('chatapp_access_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getApiError(error: unknown, fallback = 'درخواست انجام نشد. دوباره تلاش کنید.') {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data;
    if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string')
      return data.message;
    if (error.code === 'ERR_NETWORK')
      return 'ارتباط با سرور برقرار نشد. وضعیت سرویس‌ها را بررسی کنید.';
  }
  return fallback;
}

export type SessionUser = { id: string; email: string; displayName: string; createdAt?: string };
export type Conversation = {
  id: string;
  title: string | null;
  participantIds: string[];
  createdAt: string;
  updatedAt: string;
  lastMessageAt: string | null;
  lastMessagePreview: string | null;
};
export type ChatMessage = {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
};

export function readSessionUser(): SessionUser | null {
  if (typeof window === 'undefined') return null;
  const token = localStorage.getItem('chatapp_access_token');
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))) as {
      sub: string;
      email?: string;
    };
    return {
      id: payload.sub,
      email: payload.email ?? '',
      displayName:
        localStorage.getItem('chatapp_display_name') || payload.email?.split('@')[0] || 'دوست شما',
    };
  } catch {
    return null;
  }
}

export function saveSession(accessToken: string, refreshToken: string, user?: SessionUser) {
  localStorage.setItem('chatapp_access_token', accessToken);
  localStorage.setItem('chatapp_refresh_token', refreshToken);
  if (user?.displayName) localStorage.setItem('chatapp_display_name', user.displayName);
  if (user?.email) localStorage.setItem('chatapp_email', user.email);
}

export function clearSession() {
  localStorage.removeItem('chatapp_access_token');
  localStorage.removeItem('chatapp_refresh_token');
  localStorage.removeItem('chatapp_display_name');
  localStorage.removeItem('chatapp_email');
}
