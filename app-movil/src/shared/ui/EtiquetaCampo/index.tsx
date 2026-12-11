import type { ReactNode } from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';
import { s } from './styles';

export default function EtiquetaCampo({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.etiqueta, style]}>{children}</Text>;
}
