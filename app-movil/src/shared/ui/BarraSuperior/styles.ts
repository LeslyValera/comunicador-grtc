import { StyleSheet } from 'react-native';
import { COLORES, ESPACIO, PESO, TAMANO_LETRA } from '@/shared/theme';

export const s = StyleSheet.create({
  barra: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ESPACIO[4.5],
    paddingBottom: ESPACIO[3],
    gap: ESPACIO[4],
  },
  textos: { flex: 1 },
  titulo: { fontSize: TAMANO_LETRA.titulo3, fontWeight: PESO.medio, color: COLORES.blanco },
  subtitulo: { fontSize: TAMANO_LETRA.xs, color: COLORES.textoSecundario, marginTop: 1 },
});
