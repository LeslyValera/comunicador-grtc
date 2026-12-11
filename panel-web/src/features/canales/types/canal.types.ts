import type { AreaResponse } from '../../areas/types/area.types'

export interface CanalRequest {
  nombre: string
  descripcion?: string
}

export interface CanalResponse {
  id: number
  nombre: string
  descripcion: string | null
  activo: boolean
}

export interface AsignarMiembrosRequest {
  usuarioIds: number[]
}

export interface MiembroResponse {
  usuarioId: number
  nombres: string
  apellidos: string
  area: AreaResponse
  asignadoEn: string
}
