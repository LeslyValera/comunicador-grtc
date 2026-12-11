import { StyleSheet } from 'react-native';
import { COLORES, ESPACIO, PESO, TAMANO_LETRA } from '@/shared/theme';

export const s = StyleSheet.create({
  flex: { flex: 1 },
  contenedor: { flexGrow: 1, backgroundColor: COLORES.blanco, padding: ESPACIO[6] },
  titulo: { fontSize: TAMANO_LETRA.titulo1, fontWeight: PESO.negrita, color: COLORES.marcaAzul, marginBottom: ESPACIO[2] },
  subtitulo: { fontSize: TAMANO_LETRA.md, color: COLORES.textoGris, marginBottom: ESPACIO[8], lineHeight: 20 },
  etiqueta: { marginBottom: ESPACIO[1] },
});
