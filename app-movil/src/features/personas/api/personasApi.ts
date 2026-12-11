import { http } from '@/shared/api/httpClient';
import type { Persona } from '../types';

export const personasApi = {
  buscar: (texto?: string) =>
    http<Persona[]>(texto ? `/api/app/usuarios?texto=${encodeURIComponent(texto)}` : '/api/app/usuarios'),
};
