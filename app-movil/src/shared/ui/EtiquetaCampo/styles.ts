import { StyleSheet } from 'react-native';
import { COLORES, PESO, TAMANO_LETRA } from '@/shared/theme';

export const s = StyleSheet.create({
  etiqueta: { fontSize: TAMANO_LETRA.md, fontWeight: PESO.seminegrita, color: COLORES.textoEtiqueta },
});
