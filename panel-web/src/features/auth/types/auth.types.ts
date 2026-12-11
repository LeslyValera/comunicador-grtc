import type { Rol } from '../../usuarios/types/usuario.types'

export type Origen = 'PANEL' | 'APP'

export interface LoginRequest {
  username: string
  password: string
  origen: Origen
  dispositivo?: string
}

export interface LoginResponse {
  token: string
  rol: Rol
  nombres: string
  debeCambiarPassword: boolean
}
