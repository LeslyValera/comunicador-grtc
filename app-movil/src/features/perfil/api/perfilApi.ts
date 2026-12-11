import { http } from '@/shared/api/httpClient';
import type { Perfil } from '../types';

export const perfilApi = {
  obtener: () => http<Perfil>('/api/app/perfil'),
};
