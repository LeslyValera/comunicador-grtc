import { StyleSheet } from 'react-native';
import { COLORES, ESPACIO, PESO, RADIO, TAMANO_LETRA } from '@/shared/theme';

export const s = StyleSheet.create({
  boton: {
    backgroundColor: COLORES.marcaNaranja,
    borderRadius: RADIO.sm,
    padding: ESPACIO[3.5],
    alignItems: 'center',
    marginTop: ESPACIO[2],
  },
  desactivado: { opacity: 0.6 },
  texto: { color: COLORES.blanco, fontWeight: PESO.negrita, fontSize: TAMANO_LETRA.lg },
});
