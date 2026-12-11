import { useEffect, useRef } from 'react';
import { presenciaApi } from '../api/presenciaApi';

const INTERVALO_MS = 20_000;

export function useLatido(activo: boolean): void {
  const timeoutRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!activo) {
      if (timeoutRef.current) clearInterval(timeoutRef.current);
      return;
    }
    presenciaApi.latido().catch(() => {});
    timeoutRef.current = setInterval(() => {
      presenciaApi.latido().catch(() => {});
    }, INTERVALO_MS);

    return () => {
      if (timeoutRef.current) clearInterval(timeoutRef.current);
    };
  }, [activo]);
}
