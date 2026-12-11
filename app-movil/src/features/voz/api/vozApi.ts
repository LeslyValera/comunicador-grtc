import { http } from '@/shared/api/httpClient';
import type { TokenVoz, TipoSala } from '../types';

export const vozApi = {
  obtenerToken: (tipo: TipoSala, id?: number) =>
    http<TokenVoz>('/api/app/voz/token', {
      method: 'POST',
      body: JSON.stringify({ tipo, id: id ?? null }),
    }),
};
