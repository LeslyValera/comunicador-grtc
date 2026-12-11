import type { EstadoPresencia } from '@/features/presencia/constants/estados';

export interface Canal {
  id: number;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
}

export interface MiembroConEstado {
  usuarioId: number;
  nombres: string;
  apellidos: string;
  area: { id: number; nombre: string };
  estado: EstadoPresencia;
  asignadoEn: string;
}

export interface TurnoActual {
  usuarioId: number;
  nombre: string;
}
