import { StyleSheet } from 'react-native';
import { COLORES, ESPACIO } from '@/shared/theme';

export const s = StyleSheet.create({
  flex: { flex: 1 },
  contenedor: { flexGrow: 1, backgroundColor: COLORES.blanco, justifyContent: 'center', padding: ESPACIO[6] },
  formulario: { gap: ESPACIO[2] },
  etiqueta: { marginBottom: ESPACIO[0.5] },
  campoUsuario: { marginBottom: ESPACIO[4] },
});
