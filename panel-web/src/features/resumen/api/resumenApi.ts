import { httpClient } from '../../../shared/api/httpClient'
import type { ResumenResponse } from '../types/resumen.types'

export async function obtenerResumen(): Promise<ResumenResponse> {
  const { data } = await httpClient.get<ResumenResponse>('/api/admin/resumen')
  return data
}
