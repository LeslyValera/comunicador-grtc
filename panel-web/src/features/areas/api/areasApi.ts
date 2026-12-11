import { httpClient } from '../../../shared/api/httpClient'
import type { AreaRequest, AreaResponse } from '../types/area.types'

const RUTA = '/api/admin/areas'

export async function listarAreas(): Promise<AreaResponse[]> {
  const { data } = await httpClient.get<AreaResponse[]>(RUTA)
  return data
}

export async function registrarArea(request: AreaRequest): Promise<AreaResponse> {
  const { data } = await httpClient.post<AreaResponse>(RUTA, request)
  return data
}

export async function editarArea(id: number, request: AreaRequest): Promise<AreaResponse> {
  const { data } = await httpClient.put<AreaResponse>(`${RUTA}/${id}`, request)
  return data
}
