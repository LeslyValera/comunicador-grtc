import { http } from '@/shared/api/httpClient';

export type EstadoVoz = 'DISPONIBLE' | 'OCUPADO';

export const presenciaApi = {
  latido: () => http<void>('/api/app/presencia/latido', { method: 'POST' }),
  cambiarEstado: (estado: EstadoVoz) =>
    http<void>('/api/app/presencia/estado', {
      method: 'PUT',
      body: JSON.stringify({ estado }),
    }),
};
