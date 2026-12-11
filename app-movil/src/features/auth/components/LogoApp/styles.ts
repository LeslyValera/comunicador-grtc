import { StyleSheet } from 'react-native';
import { COLORES, ESPACIO, PESO, RADIO, TAMANO_LETRA } from '@/shared/theme';

export const TAMANO_ICONO_LOGO = 40;

export const s = StyleSheet.create({
  contenedor: { alignItems: 'center', marginBottom: ESPACIO[10] },
  circulo: {
    width: 80,
    height: 80,
    borderRadius: RADIO.completo,
    backgroundColor: COLORES.marcaAzul,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: ESPACIO[3],
  },
  nombre: { fontSize: TAMANO_LETRA.titulo3, fontWeight: PESO.negrita, color: COLORES.marcaAzul, textAlign: 'center' },
  subtitulo: {
    fontSize: TAMANO_LETRA.xs,
    color: COLORES.textoGris,
    textAlign: 'center',
    marginTop: ESPACIO[1],
    lineHeight: 18,
  },
});
