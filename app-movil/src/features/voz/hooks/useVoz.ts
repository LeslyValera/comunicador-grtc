import { useSyncExternalStore } from 'react';
import { gestorVoz } from '../nucleo/GestorVoz';
import type { EstadoVozApp } from '../types';

export function useVoz(): EstadoVozApp {
  return useSyncExternalStore(gestorVoz.suscribir, gestorVoz.obtener);
}
