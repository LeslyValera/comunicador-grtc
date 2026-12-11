import { StyleSheet } from 'react-native';
import { ESPACIO } from '@/shared/theme';

export const s = StyleSheet.create({
  contenedor: { position: 'relative', marginBottom: ESPACIO[5] },
  campo: { paddingRight: ESPACIO[12] },
  ojito: { position: 'absolute', right: ESPACIO[3], top: 0, bottom: 0, justifyContent: 'center' },
});
