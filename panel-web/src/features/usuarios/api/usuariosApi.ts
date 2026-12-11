import { httpClient } from '../../../shared/api/httpClient'
import type {
  BuscarUsuariosParams,
  PaginaResponse,
  UsuarioCrearRequest,
  UsuarioEditarRequest,
  UsuarioResponse,
} from '../types/usuario.types'

const RUTA = '/api/admin/usuarios'

export async function buscarUsuarios(
  params: BuscarUsuariosParams = {},
): Promise<PaginaResponse<UsuarioResponse>> {
  const { data } = await httpClient.get<PaginaResponse<UsuarioResponse>>(RUTA, { params })
  return data
}

export async function listarTodosUsuarios(): Promise<UsuarioResponse[]> {
  const respuesta = await buscarUsuarios({ size: 1000 })
  return respuesta.contenido
}

export async function obtenerUsuario(id: number): Promise<UsuarioResponse> {
  const { data } = await httpClient.get<UsuarioResponse>(`${RUTA}/${id}`)
  return data
}

export async function registrarUsuario(request: UsuarioCrearRequest): Promise<UsuarioResponse> {
  const { data } = await httpClient.post<UsuarioResponse>(RUTA, request)
  return data
}

export async function editarUsuario(id: number, request: UsuarioEditarRequest): Promise<UsuarioResponse> {
  const { data } = await httpClient.put<UsuarioResponse>(`${RUTA}/${id}`, request)
  return data
}

export async function cambiarPasswordAdmin(id: number, password: string): Promise<void> {
  await httpClient.put(`${RUTA}/${id}/password`, { password })
}

export async function bloquearUsuario(id: number): Promise<void> {
  await httpClient.put(`${RUTA}/${id}/bloquear`)
}

export async function desbloquearUsuario(id: number): Promise<void> {
  await httpClient.put(`${RUTA}/${id}/desbloquear`)
}
