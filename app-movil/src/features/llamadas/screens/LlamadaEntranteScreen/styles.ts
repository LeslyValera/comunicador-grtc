import { StyleSheet } from 'react-native';
import { COLORES, ESPACIO, PESO, RADIO, TAMANO_LETRA } from '@/shared/theme';

export const s = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: COLORES.fondo, alignItems: 'center' },
  etiqueta: { fontSize: TAMANO_LETRA.md, color: COLORES.textoSecundario },
  persona: { flex: 1, alignItems: 'center', marginTop: ESPACIO[9], gap: ESPACIO[2.5] },
  nombre: {
    fontSize: TAMANO_LETRA.display,
    fontWeight: PESO.negrita,
    color: COLORES.blanco,
    marginTop: ESPACIO[4.5],
    textAlign: 'center',
  },
  area: { fontSize: TAMANO_LETRA.base, color: COLORES.textoSecundario },
  acciones: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', paddingHorizontal: ESPACIO[14] },
  accion: { alignItems: 'center', gap: ESPACIO[2.5] },
  boton: { width: 72, height: 72, borderRadius: RADIO.completo, justifyContent: 'center', alignItems: 'center' },
  botonRechazar: { backgroundColor: COLORES.rojo },
  botonAceptar: { backgroundColor: COLORES.verde },
  textoAccion: { fontSize: TAMANO_LETRA.md, color: COLORES.blanco, fontWeight: PESO.medio },
});
