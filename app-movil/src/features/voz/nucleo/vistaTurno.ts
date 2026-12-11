import type { TurnoVista } from '../types';
import type { ControlTurno } from './ControlTurno';

export const TURNO_LIBRE: TurnoVista = { fase: 'libre', error: null, desde: null };

export function vistaTurno(c: ControlTurno | null | undefined): TurnoVista {
  return c ? { fase: c.fase, error: c.error, desde: c.desde } : TURNO_LIBRE;
}
