import * as SecureStore from 'expo-secure-store';
import { API_URL } from '../config';

const JWT_KEY = 'jwt';
const REFRESH_KEY = 'refreshToken';
const TIEMPO_ESPERA_MS = 10_000;

export const MENSAJE_SIN_CONEXION = 'No se pudo conectar con el servidor';

export class ErrorHttp extends Error {
  readonly status: number;
  constructor(mensaje: string, status: number) {
    super(mensaje);
    this.status = status;
  }
}

export function mensajeDeError(err: unknown, porDefecto = 'Ocurrió un error inesperado'): string {
  return err instanceof Error && err.message ? err.message : porDefecto;
}

export async function fetchConTiempo(url: string, options: RequestInit = {}): Promise<Response> {
  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), TIEMPO_ESPERA_MS);
  try {
    return await fetch(url, { ...options, signal: control.signal });
  } catch {
    throw new ErrorHttp(MENSAJE_SIN_CONEXION, 0);
  } finally {
    clearTimeout(temporizador);
  }
}

export async function leerMensaje(res: Response, porDefecto: string): Promise<string> {
  try {
    const cuerpo: unknown = await res.json();
    if (cuerpo && typeof cuerpo === 'object' && 'mensaje' in cuerpo && typeof cuerpo.mensaje === 'string') {
      return cuerpo.mensaje;
    }
  } catch {  }
  return porDefecto;
}

export async function guardarTokens(jwt: string, refreshToken: string): Promise<void> {
  await SecureStore.setItemAsync(JWT_KEY, jwt);
  await SecureStore.setItemAsync(REFRESH_KEY, refreshToken);
}

export async function borrarTokens(): Promise<void> {
  await SecureStore.deleteItemAsync(JWT_KEY);
  await SecureStore.deleteItemAsync(REFRESH_KEY);
}

export async function obtenerJwt(): Promise<string | null> {
  return SecureStore.getItemAsync(JWT_KEY);
}

export async function obtenerRefreshToken(): Promise<string | null> {
  return SecureStore.getItemAsync(REFRESH_KEY);
}

let cierreCallback: (() => void) | null = null;

export function registrarCierreSesion(cb: () => void): void {
  cierreCallback = cb;
}

interface RespuestaRefresh {
  token: string;
  refreshToken: string;
}

async function renovarToken(): Promise<string | null> {
  const refreshToken = await obtenerRefreshToken();
  if (!refreshToken) return null;
  try {
    const res = await fetchConTiempo(`${API_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return null;
    const data: RespuestaRefresh = await res.json();
    await guardarTokens(data.token, data.refreshToken);
    return data.token;
  } catch {
    return null;
  }
}

export async function http<T>(path: string, options: Omit<RequestInit, 'headers'> = {}): Promise<T> {
  const jwt = await obtenerJwt();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (jwt) headers['Authorization'] = `Bearer ${jwt}`;

  let res = await fetchConTiempo(`${API_URL}${path}`, { ...options, headers });

  if (res.status === 401) {
    const nuevoJwt = await renovarToken();
    if (!nuevoJwt) {
      await borrarTokens();
      cierreCallback?.();
      throw new ErrorHttp('Sesión expirada', 401);
    }
    headers['Authorization'] = `Bearer ${nuevoJwt}`;
    res = await fetchConTiempo(`${API_URL}${path}`, { ...options, headers });
  }

  if (!res.ok) {
    throw new ErrorHttp(await leerMensaje(res, 'Error del servidor'), res.status);
  }

  const texto = await res.text();
  return JSON.parse(texto || 'null');
}
