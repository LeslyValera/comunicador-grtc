import { StyleSheet } from 'react-native';
import { PESO } from '@/shared/theme';

export const s = StyleSheet.create({
  circulo: { justifyContent: 'center', alignItems: 'center' },
  texto: { fontWeight: PESO.negrita },
  punto: { position: 'absolute', right: -1, bottom: -1, borderWidth: 2 },
});
