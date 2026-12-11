import { useEffect, useState } from 'react';
import { canalesApi } from '../api/canalesApi';
import type { MiembroConEstado } from '../types';

const INTERVALO_MS = 4000;

export function useEstadosMiembros(canalId: number): MiembroConEstado[] {
  const [miembros, setMiembros] = useState<MiembroConEstado[]>([]);

  useEffect(() => {
    let cancelado = false;
    const cargar = () => {
      canalesApi
        .miembros(canalId)
        .then(lista => {
          if (!cancelado) setMiembros(lista);
        })
        .catch(() => {  });
    };
    cargar();
    const intervalo = setInterval(cargar, INTERVALO_MS);
    return () => {
      cancelado = true;
      clearInterval(intervalo);
    };
  }, [canalId]);

  return miembros;
}
