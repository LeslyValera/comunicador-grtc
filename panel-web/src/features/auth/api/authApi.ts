import { httpClient } from '../../../shared/api/httpClient'
import type { LoginRequest, LoginResponse } from '../types/auth.types'

export async function login(request: LoginRequest): Promise<LoginResponse> {
  const { data } = await httpClient.post<LoginResponse>('/api/auth/login', request)
  return data
}

export async function cambiarPasswordPropio(passwordActual: string, passwordNueva: string): Promise<void> {
  await httpClient.put('/api/auth/password', { passwordActual, passwordNueva })
}
