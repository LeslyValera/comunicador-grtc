import { StyleSheet } from 'react-native';
import { COLORES, PESO, TAMANO_LETRA } from '@/shared/theme';

export const s = StyleSheet.create({
  titulo: { fontSize: TAMANO_LETRA.titulo1, fontWeight: PESO.medio, color: COLORES.textoOscuro },
});
