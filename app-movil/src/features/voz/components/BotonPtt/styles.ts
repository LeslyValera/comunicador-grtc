import { StyleSheet } from 'react-native';
import { COLORES, ESPACIO, PESO, SOMBRA, TAMANO_LETRA } from '@/shared/theme';

export const s = StyleSheet.create({
  contenedor: { alignItems: 'center', gap: ESPACIO[3.5] },
  halo: { justifyContent: 'center', alignItems: 'center' },
  boton: { justifyContent: 'center', alignItems: 'center', ...SOMBRA.elevada },
  instruccion: {
    fontSize: TAMANO_LETRA.base,
    fontWeight: PESO.seminegrita,
    color: COLORES.blanco,
    textAlign: 'center',
    paddingHorizontal: ESPACIO[6],
  },
});
