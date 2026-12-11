import { COLORES } from './colores';

export const SOMBRA = {
  elevada: {
    elevation: 8,
    shadowColor: COLORES.negro,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
} as const;
