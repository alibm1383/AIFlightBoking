import { request, jsonBody } from './http'
import type { Profile } from '@/types/domain'
export const accountApi = {
  login: (mobile: string, password: string) =>
    request<{ access_token: string }>('account', '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ username: mobile, password, grant_type: 'password' }),
    }),
  register: (role: 'customer' | 'airline', body: Record<string, unknown>) =>
    request('account', `/auth/register/${role}`, { method: 'POST', ...jsonBody(body) }),
  profile: () => request<Profile>('account', '/profile/me'),
  update: (role: 'customer' | 'airline' | 'admin', body: Record<string, unknown>) =>
    request('account', `/profile/update/${role}`, { method: 'PUT', ...jsonBody(body) }),
  uploadAvatar: (file: File) => {
    const body = new FormData()
    body.append('file', file)
    return request('account', '/profile/upload-avatar', { method: 'POST', body })
  },
  changePassword: (body: {
    CurrentPassword: string
    NewPassword: string
    ConfirmNewPassword: string
  }) => request('account', '/profile/change-password', { method: 'PUT', ...jsonBody(body) }),
}
