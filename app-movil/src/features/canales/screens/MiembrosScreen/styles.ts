import { StyleSheet } from 'react-native';
import { COLORES, ESPACIO, PESO, RADIO, TAMANO_LETRA } from '@/shared/theme';

export const s = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: COLORES.fondo },
  barra: { paddingBottom: ESPACIO[4] },
  lista: { paddingHorizontal: ESPACIO[4] },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ESPACIO[3],
    backgroundColor: COLORES.superficie,
    borderRadius: RADIO.lg,
    padding: ESPACIO[3],
    marginBottom: ESPACIO[2],
  },
  info: { flex: 1 },
  nombre: { fontSize: TAMANO_LETRA.base, color: COLORES.blanco, fontWeight: PESO.medio },
  area: { fontSize: TAMANO_LETRA.xs, color: COLORES.textoSecundario, marginTop: ESPACIO[0.5] },
  derecha: { alignItems: 'flex-end', gap: ESPACIO[0.5] },
  estado: { fontSize: TAMANO_LETRA.xs, fontWeight: PESO.seminegrita },
  enCanal: { fontSize: TAMANO_LETRA.xxs, color: COLORES.textoSecundario },
  vacio: { color: COLORES.textoSecundario, textAlign: 'center', marginTop: ESPACIO[6] },
});
