import type { EstadoPresencia } from '@/features/presencia/constants/estados';

export interface Persona {
  id: number;
  nombreCompleto: string;
  area: string;
  estado: EstadoPresencia;
}
