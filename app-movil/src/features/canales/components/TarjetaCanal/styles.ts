import { StyleSheet } from 'react-native';
import { COLORES, ESPACIO, PESO, RADIO, TAMANO_LETRA } from '@/shared/theme';

export const s = StyleSheet.create({
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORES.tarjeta,
    marginHorizontal: ESPACIO[4],
    marginVertical: 5,
    borderRadius: RADIO.lg,
    paddingHorizontal: ESPACIO[3.5],
    paddingVertical: ESPACIO[3.5],
    gap: ESPACIO[3],
  },
  presionada: { opacity: 0.8 },
  icono: {
    width: 38,
    height: 38,
    borderRadius: RADIO.md,
    backgroundColor: COLORES.superficieClara,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconoHablando: { backgroundColor: COLORES.verdeFondo },
  iconoInactivo: { backgroundColor: COLORES.fondoClaro },
  info: { flex: 1 },
  filaNombre: { flexDirection: 'row', alignItems: 'center', gap: ESPACIO[1.5] },
  nombre: { fontSize: TAMANO_LETRA.base, fontWeight: PESO.medio, color: COLORES.textoOscuro, flexShrink: 1 },
  filaSub: { flexDirection: 'row', alignItems: 'center', gap: ESPACIO[1.5], marginTop: 3 },
  sub: { fontSize: TAMANO_LETRA.xs, color: COLORES.textoGris, flexShrink: 1 },
  subHablando: { color: COLORES.verdeTexto },
  pildora: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: RADIO.completo,
    paddingHorizontal: ESPACIO[2.5],
    paddingVertical: ESPACIO[1.5],
  },
  pildoraActiva: { backgroundColor: COLORES.superficieClara },
  pildoraInactiva: { borderWidth: 1, borderColor: COLORES.grisClaro },
  textoPildora: { fontSize: TAMANO_LETRA.xs, color: COLORES.textoOscuro, fontWeight: PESO.medio },
});
