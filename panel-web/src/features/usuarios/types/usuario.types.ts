import type { AreaResponse } from '../../areas/types/area.types'

export type Rol = 'ADMINISTRADOR' | 'USUARIO'

export type EstadoUsuario = 'ACTIVO' | 'BLOQUEADO'

export interface UsuarioCrearRequest {
  nombres: string
  apellidos: string
  areaId: number
  username: string
  password: string
  rol: Rol
}

export interface UsuarioEditarRequest {
  nombres: string
  apellidos: string
  areaId: number
  rol: Rol
}

export interface PaginaResponse<T> {
  contenido: T[]
  total: number
  pagina: number
  tamano: number
  totalPaginas: number
}

export interface UsuarioResponse {
  id: number
  nombres: string
  apellidos: string
  area: AreaResponse
  username: string
  rol: Rol
  estado: EstadoUsuario
  debeCambiarPassword: boolean
}

export interface BuscarUsuariosParams {
  texto?: string
  areaId?: number
  rol?: Rol
  estado?: EstadoUsuario
  page?: number
  size?: number
}

export const ETIQUETA_ROL: Record<Rol, string> = {
  ADMINISTRADOR: 'Administrador',
  USUARIO: 'Usuario',
}

export const ETIQUETA_ESTADO: Record<EstadoUsuario, string> = {
  ACTIVO: 'Activa',
  BLOQUEADO: 'Bloqueada',
}
