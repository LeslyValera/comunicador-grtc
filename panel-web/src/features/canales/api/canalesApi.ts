import { httpClient } from '../../../shared/api/httpClient'
import type { AsignarMiembrosRequest, CanalRequest, CanalResponse, MiembroResponse } from '../types/canal.types'

const RUTA = '/api/admin/canales'

export async function listarCanales(activo?: boolean): Promise<CanalResponse[]> {
  const { data } = await httpClient.get<CanalResponse[]>(RUTA, { params: activo !== undefined ? { activo } : {} })
  return data
}

export async function crearCanal(request: CanalRequest): Promise<CanalResponse> {
  const { data } = await httpClient.post<CanalResponse>(RUTA, request)
  return data
}

export async function editarCanal(id: number, request: CanalRequest): Promise<CanalResponse> {
  const { data } = await httpClient.put<CanalResponse>(`${RUTA}/${id}`, request)
  return data
}

export async function desactivarCanal(id: number): Promise<CanalResponse> {
  const { data } = await httpClient.put<CanalResponse>(`${RUTA}/${id}/desactivar`)
  return data
}

export async function activarCanal(id: number): Promise<CanalResponse> {
  const { data } = await httpClient.put<CanalResponse>(`${RUTA}/${id}/activar`)
  return data
}

export async function listarMiembros(canalId: number): Promise<MiembroResponse[]> {
  const { data } = await httpClient.get<MiembroResponse[]>(`${RUTA}/${canalId}/miembros`)
  return data
}

export async function asignarMiembros(canalId: number, request: AsignarMiembrosRequest): Promise<void> {
  await httpClient.post(`${RUTA}/${canalId}/miembros`, request)
}

export async function retirarMiembro(canalId: number, usuarioId: number): Promise<void> {
  await httpClient.delete(`${RUTA}/${canalId}/miembros/${usuarioId}`)
}
