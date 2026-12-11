import type { PaginaResponse } from '../../usuarios/types/usuario.types'

export type ResultadoIngreso =
  | 'EXITOSO'
  | 'CREDENCIALES_INVALIDAS'
  | 'CUENTA_BLOQUEADA'
  | 'BLOQUEO_TEMPORAL'
  | 'ACCESO_DENEGADO'
  | 'FALLIDO'

export type OrigenIngreso = 'PANEL' | 'APP'

export interface RegistroIngresoResponse {
  id: number
  fechaHora: string
  usernameTentado: string
  origen: OrigenIngreso | null
  dispositivo: string | null
  resultado: ResultadoIngreso
}

export interface FiltrosIngresos {
  desde?: string
  hasta?: string
  usuario?: string
  resultado?: string
  origen?: string
  page?: number
  size?: number
}

export type PaginaIngresos = PaginaResponse<RegistroIngresoResponse>

export const ETIQUETA_RESULTADO: Record<string, string> = {
  EXITOSO: 'Exitoso',
  CREDENCIALES_INVALIDAS: 'Credenciales inválidas',
  CUENTA_BLOQUEADA: 'Cuenta bloqueada',
  BLOQUEO_TEMPORAL: 'Bloqueo temporal',
  ACCESO_DENEGADO: 'Acceso denegado',
  FALLIDO: 'Fallido',
}

export const ETIQUETA_ORIGEN: Record<string, string> = {
  PANEL: 'Panel web',
  APP: 'Aplicación',
}
