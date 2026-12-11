import { StyleSheet } from 'react-native';
import { COLORES, ESPACIO, PESO, RADIO, TAMANO_LETRA } from '@/shared/theme';

export const s = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: COLORES.fondo },
  titulo: {
    fontSize: TAMANO_LETRA.titulo2,
    fontWeight: PESO.medio,
    color: COLORES.blanco,
    paddingHorizontal: ESPACIO[4.5],
    marginBottom: ESPACIO[3],
  },
  persona: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: ESPACIO[2], paddingHorizontal: ESPACIO[6] },
  nombre: {
    fontSize: TAMANO_LETRA.titulo1,
    fontWeight: PESO.negrita,
    color: COLORES.blanco,
    marginTop: ESPACIO[3.5],
    textAlign: 'center',
  },
  area: { fontSize: TAMANO_LETRA.md, color: COLORES.textoSecundario },
  estado: { fontSize: TAMANO_LETRA.md, color: COLORES.textoSecundario, marginTop: ESPACIO[2] },
  privada: { flexDirection: 'row', alignItems: 'center', gap: ESPACIO[1.5], marginTop: ESPACIO[2.5] },
  textoPrivada: { fontSize: TAMANO_LETRA.sm, color: COLORES.textoSecundario },
  zonaBoton: { alignItems: 'center', gap: ESPACIO[2.5], paddingBottom: ESPACIO[5] },
  terminar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: ESPACIO[2.5],
    marginHorizontal: ESPACIO[5],
    borderWidth: 1.5,
    borderColor: COLORES.blanco,
    borderRadius: RADIO.completo,
    paddingVertical: ESPACIO[3.5],
  },
  textoTerminar: { fontSize: TAMANO_LETRA.lg, color: COLORES.blanco, fontWeight: PESO.seminegrita },
});
