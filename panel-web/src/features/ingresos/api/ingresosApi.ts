import { httpClient } from '../../../shared/api/httpClient'
import type { FiltrosIngresos, PaginaIngresos } from '../types/ingreso.types'

export async function listarIngresos(filtros: FiltrosIngresos = {}): Promise<PaginaIngresos> {
  const { data } = await httpClient.get<PaginaIngresos>('/api/admin/ingresos', { params: filtros })
  return data
}
