import { http } from '@/shared/api/httpClient';

export const alertasApi = {
  enviar: (destinatarioId: number) =>
    http<void>('/api/app/alertas', { method: 'POST', body: JSON.stringify({ destinatarioId }) }),
};
