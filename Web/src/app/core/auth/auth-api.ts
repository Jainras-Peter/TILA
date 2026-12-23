import type { LoginRequest, RegisterRequest, User } from '../models/user.model';
import { ApiError, apiRequest } from '../services/api';

interface ApiUser extends Pick<User, 'id' | 'name' | 'email' | 'username'> {
  is_active: boolean;
  is_superuser: boolean;
  is_verified: boolean;
}

async function getUser(signal?: AbortSignal): Promise<User> {
  const response = await apiRequest('/users/me', { signal });
  const { is_active, is_superuser, is_verified, ...profile }: ApiUser = await response.json();
  return { ...profile, isActive: is_active, isSuperuser: is_superuser, isVerified: is_verified };
}

export async function restoreSession(signal?: AbortSignal): Promise<User> {
  try {
    await apiRequest('/auth/csrf', { signal });
  } catch (error) {
    if (signal?.aborted) {
      throw error;
    }
    // An existing session can still be valid if CSRF initialization failed.
  }
  return getUser(signal);
}

export async function login({ username, password }: LoginRequest): Promise<User> {
  await apiRequest('/auth/cookie/login', {
    method: 'POST',
    body: new URLSearchParams({ username, password }),
  });
  return getUser();
}

export async function register(details: RegisterRequest): Promise<User> {
  await apiRequest('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(details),
  });
  return login(details);
}

export async function logout(): Promise<void> {
  try {
    await apiRequest('/auth/cookie/logout', { method: 'POST' });
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 401)) {
      throw error;
    }
  }
}
