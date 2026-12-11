import { COLORES } from '@/shared/theme';

export type EstadoPresencia = 'DISPONIBLE' | 'OCUPADO' | 'DESCONECTADO';

export const ESTADOS: Record<EstadoPresencia, { texto: string; punto: string; textoColor: string }> = {
  DISPONIBLE: { texto: 'Disponible', punto: COLORES.verde, textoColor: COLORES.verdeTexto },
  OCUPADO: { texto: 'Ocupado', punto: COLORES.naranja, textoColor: COLORES.ambarTexto },
  DESCONECTADO: { texto: 'Desconectado', punto: COLORES.grisClaro, textoColor: COLORES.textoGris },
};
