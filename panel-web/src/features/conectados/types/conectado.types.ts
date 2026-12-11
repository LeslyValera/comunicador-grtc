export type EstadoVoz = 'DISPONIBLE' | 'OCUPADO' | 'DESCONECTADO'

export interface UsuarioConectadoResponse {
  usuarioId: number
  username: string
  nombres: string
  apellidos: string
  area: string
  estadoVoz: EstadoVoz
  dispositivo: string | null
  conectadoDesde: string | null
}

export const ESTADO_VOZ: Record<EstadoVoz, { texto: string; color: string }> = {
  DISPONIBLE: { texto: 'Disponible', color: 'success' },
  OCUPADO: { texto: 'Ocupado', color: 'warning' },
  DESCONECTADO: { texto: 'Desconectado', color: 'default' },
}
