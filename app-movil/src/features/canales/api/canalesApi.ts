import { http } from '@/shared/api/httpClient';
import type { Canal, MiembroConEstado, TurnoActual } from '../types';

export const canalesApi = {
  misCanales: () => http<Canal[]>('/api/app/canales'),
  miembros: (canalId: number) => http<MiembroConEstado[]>(`/api/app/canales/${canalId}/miembros`),
  turnoActual: (canalId: number) => http<TurnoActual | null>(`/api/app/canales/${canalId}/turno`),
  tomarTurno: (canalId: number) =>
    http<void>(`/api/app/canales/${canalId}/turno`, { method: 'POST' }),
  renovarTurno: (canalId: number) =>
    http<void>(`/api/app/canales/${canalId}/turno`, { method: 'PUT' }),
  liberarTurno: (canalId: number) =>
    http<void>(`/api/app/canales/${canalId}/turno`, { method: 'DELETE' }),
};
