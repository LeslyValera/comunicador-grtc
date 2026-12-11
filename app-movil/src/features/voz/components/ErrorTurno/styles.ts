import { StyleSheet } from 'react-native';
import { COLORES, ESPACIO, PESO, TAMANO_LETRA } from '@/shared/theme';

export const s = StyleSheet.create({
  error: {
    color: COLORES.naranja,
    fontSize: TAMANO_LETRA.md,
    fontWeight: PESO.seminegrita,
    textAlign: 'center',
    paddingHorizontal: ESPACIO[6],
  },
});
