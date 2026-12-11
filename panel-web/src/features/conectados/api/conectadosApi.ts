import { httpClient } from '../../../shared/api/httpClient'
import type { UsuarioConectadoResponse } from '../types/conectado.types'

export async function listarConectados(): Promise<UsuarioConectadoResponse[]> {
  const { data } = await httpClient.get<UsuarioConectadoResponse[]>('/api/admin/conectados')
  return data
}
