import { StyleSheet } from 'react-native';
import { COLORES, ESPACIO, PESO, RADIO, TAMANO_LETRA } from '@/shared/theme';

export const s = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: COLORES.velo, justifyContent: 'center', padding: ESPACIO[6] },
  tarjeta: { backgroundColor: COLORES.tarjeta, borderRadius: RADIO.xxl, padding: ESPACIO[5.5] },
  icono: {
    width: 44,
    height: 44,
    borderRadius: RADIO.completo,
    backgroundColor: COLORES.ambarFondo,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: ESPACIO[3.5],
  },
  titulo: { fontSize: TAMANO_LETRA.titulo3, color: COLORES.textoOscuro, fontWeight: PESO.medio, lineHeight: 26 },
  detalle: { fontSize: TAMANO_LETRA.sm, color: COLORES.textoGris, marginTop: ESPACIO[2] },
  acciones: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: ESPACIO[4], marginTop: ESPACIO[5] },
  botonTexto: { paddingHorizontal: ESPACIO[1.5], paddingVertical: ESPACIO[2] },
  cerrar: { fontSize: TAMANO_LETRA.base, color: COLORES.textoOscuro, fontWeight: PESO.medio },
  botonLlamar: {
    backgroundColor: COLORES.naranjaOscuro,
    borderRadius: RADIO.completo,
    paddingHorizontal: ESPACIO[5.5],
    paddingVertical: 9,
  },
  llamar: { fontSize: TAMANO_LETRA.base, color: COLORES.blanco, fontWeight: PESO.seminegrita },
});
