import { StyleSheet } from 'react-native';
import { COLORES, ESPACIO, PESO, TAMANO_LETRA } from '@/shared/theme';

export const s = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: COLORES.fondoClaro },
  encabezado: { paddingHorizontal: ESPACIO[5], paddingBottom: ESPACIO[3.5] },
  filaEscucha: { flexDirection: 'row', alignItems: 'center', gap: ESPACIO[1.5], marginTop: ESPACIO[3.5] },
  subtitulo: { fontSize: TAMANO_LETRA.sm, color: COLORES.textoGris },
  lista: { paddingBottom: ESPACIO[6] },
  seccion: {
    fontSize: TAMANO_LETRA.xs,
    fontWeight: PESO.seminegrita,
    color: COLORES.textoGris,
    marginHorizontal: ESPACIO[5],
    marginTop: ESPACIO[2.5],
    marginBottom: ESPACIO[1],
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  vacio: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  vacioContenido: { alignItems: 'center', gap: ESPACIO[2] },
  textoVacio: { color: COLORES.textoOscuro, fontSize: TAMANO_LETRA.base, fontWeight: PESO.medio },
  textoVacioDetalle: { color: COLORES.textoGris, fontSize: TAMANO_LETRA.sm },
});
