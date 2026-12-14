import { request } from '../../lib/api-client';
import type {
  AuthUser,
  LoginRequest,
  ProfileOptions,
  ProfileRequest,
  RegisterRequest,
} from './types';

export const register = (payload: RegisterRequest) =>
  request<AuthUser>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const login = (payload: LoginRequest) =>
  request<AuthUser>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const logout = () =>
  request<{ success: boolean }>('/api/auth/logout', { method: 'POST' });

export const getCurrentUser = () => request<AuthUser>('/api/auth/me');

export const getProfileOptions = () =>
  request<ProfileOptions>('/api/auth/profile-options');

export const updateProfile = (payload: ProfileRequest) =>
  request<AuthUser>('/api/auth/me', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
