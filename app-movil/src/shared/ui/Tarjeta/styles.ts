import { StyleSheet } from 'react-native';
import { COLORES, ESPACIO, RADIO } from '@/shared/theme';

export const s = StyleSheet.create({
  tarjeta: { backgroundColor: COLORES.tarjeta, borderRadius: RADIO.xl, padding: ESPACIO[4], marginBottom: ESPACIO[3] },
  desactivada: { opacity: 0.6 },
});
