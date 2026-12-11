import { http } from '@/shared/api/httpClient';

interface LlamadaRespuesta {
  id: number;
  estado: 'PENDIENTE' | 'ACTIVA';
}

export const llamadasApi = {
  iniciar: (destinatarioId: number) =>
    http<LlamadaRespuesta>('/api/app/llamadas', { method: 'POST', body: JSON.stringify({ destinatarioId }) }),
  aceptar: (id: number) => http<LlamadaRespuesta>(`/api/app/llamadas/${id}/aceptar`, { method: 'POST' }),
  rechazar: (id: number) => http<void>(`/api/app/llamadas/${id}/rechazar`, { method: 'POST' }),
  finalizar: (id: number) => http<void>(`/api/app/llamadas/${id}`, { method: 'DELETE' }),
  tomarTurno: (id: number) => http<void>(`/api/app/llamadas/${id}/turno`, { method: 'POST' }),
  renovarTurno: (id: number) => http<void>(`/api/app/llamadas/${id}/turno`, { method: 'PUT' }),
  liberarTurno: (id: number) => http<void>(`/api/app/llamadas/${id}/turno`, { method: 'DELETE' }),
};
