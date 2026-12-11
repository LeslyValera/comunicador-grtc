import { StyleSheet } from 'react-native';
import { ESPACIO, PESO, RADIO, TAMANO_LETRA } from '@/shared/theme';

export const s = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ESPACIO[2.5],
    marginHorizontal: ESPACIO[4],
    borderRadius: RADIO.sm,
    paddingHorizontal: ESPACIO[3.5],
    paddingVertical: ESPACIO[2.5],
    marginBottom: ESPACIO[2],
  },
  texto: { fontSize: TAMANO_LETRA.sm, fontWeight: PESO.medio },
});
