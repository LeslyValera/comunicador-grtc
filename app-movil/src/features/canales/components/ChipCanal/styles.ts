import { StyleSheet } from 'react-native';
import { COLORES, ESPACIO, PESO, RADIO, TAMANO_LETRA } from '@/shared/theme';

export const s = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ESPACIO[1.5],
    borderRadius: RADIO.completo,
    paddingHorizontal: ESPACIO[3],
    paddingVertical: ESPACIO[1.5],
  },
  chipActivo: { backgroundColor: COLORES.blanco },
  chipInactivo: { backgroundColor: COLORES.superficie },
  texto: { fontSize: TAMANO_LETRA.sm, color: COLORES.blanco, fontWeight: PESO.medio },
  textoActivo: { color: COLORES.textoOscuro },
});
