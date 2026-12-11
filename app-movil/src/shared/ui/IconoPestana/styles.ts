import { StyleSheet } from 'react-native';
import { COLORES, RADIO } from '@/shared/theme';

export const TAMANO_ICONO_PESTANA = 22;
const ANCHO_PASTILLA = 56;
const ALTO_PASTILLA = 30;

export const ESTILO_CAJA_ICONO = { width: ANCHO_PASTILLA, height: ALTO_PASTILLA } as const;

export const s = StyleSheet.create({
  pastilla: {
    width: ANCHO_PASTILLA,
    height: ALTO_PASTILLA,
    borderRadius: RADIO.completo,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pastillaActiva: { backgroundColor: COLORES.superficieClara },
});
