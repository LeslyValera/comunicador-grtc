import {
  http,
  guardarTokens,
  borrarTokens,
  obtenerRefreshToken,
  fetchConTiempo,
  leerMensaje,
  ErrorHttp,
} from '@/shared/api/httpClient';
import { API_URL } from '@/shared/config';
import type { LoginRequest, LoginResponse } from '../types';

export async function login(datos: LoginRequest): Promise<LoginResponse> {
  const res = await fetchConTiempo(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });
  if (!res.ok) {
    const porDefecto = res.status === 401 ? 'Usuario o contraseña incorrectos' : 'Error del servidor';
    throw new ErrorHttp(await leerMensaje(res, porDefecto), res.status);
  }
  const data: LoginResponse = await res.json();
  await guardarTokens(data.token, data.refreshToken);
  return data;
}

export async function cambiarPassword(passwordActual: string, passwordNueva: string): Promise<void> {
  await http<void>('/api/auth/password', {
    method: 'PUT',
    body: JSON.stringify({ passwordActual, passwordNueva }),
  });
}

export async function logout(): Promise<void> {
  const refreshToken = await obtenerRefreshToken();
  if (refreshToken) {
    await http<void>('/api/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    }).catch(() => {  });
  }
  await borrarTokens();
}
