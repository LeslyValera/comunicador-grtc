import { StyleSheet } from 'react-native';
import { COLORES, ESPACIO, RADIO, TAMANO_LETRA } from '@/shared/theme';

export const s = StyleSheet.create({
  campo: {
    borderWidth: 1,
    borderColor: COLORES.bordeCampo,
    borderRadius: RADIO.sm,
    padding: ESPACIO[3],
    fontSize: TAMANO_LETRA.lg,
    color: COLORES.textoCampo,
    backgroundColor: COLORES.fondoCampo,
  },
});
