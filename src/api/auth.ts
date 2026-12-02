
import { apiRequest } from './client';

export type ServerUser = {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  language: 'kk' | 'ru' | 'en';
  role: string;
  avatar_url?: string | null;
};

export type RegisterData = {
  full_name: string;
  email: string;
  phone?: string;
  password: string;
  language: 'kk' | 'ru' | 'en';
};

export type LoginData = {
  email: string;
  password: string;
};

export type AuthResponse = {
  success: boolean;
  token: string;
  user: ServerUser;
  message: string;
};

export type ProfileResponse = {
  success: boolean;
  user: ServerUser;
};

export function registerUser(
  data: RegisterData
) {

  return apiRequest<AuthResponse>(
    '/auth/register',
    {
      method: 'POST',
      body: JSON.stringify(data),
    }
  );
}

export function loginUser(
  data: LoginData
) {

  return apiRequest<AuthResponse>(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify(data),
    }
  );
}

export function getProfile(
  token: string
) {

  return apiRequest<ProfileResponse>(
    '/profile',
    {
      method: 'GET',
      token,
    }
  );
}

export function updateServerProfile(
  token: string,
  data: {
    full_name: string;
    phone: string;
    language: 'kk' | 'ru' | 'en';
  }
) {

  return apiRequest<ProfileResponse>(
    '/profile',
    {
      method: 'PUT',
      token,
      body: JSON.stringify(data),
    }
  );
}
