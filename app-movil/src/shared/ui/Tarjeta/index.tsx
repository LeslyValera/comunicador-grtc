import type { ReactNode } from 'react';
import { View, Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { s } from './styles';

interface Props {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  desactivada?: boolean;
}

export default function Tarjeta({ children, style, onPress, desactivada = false }: Props) {
  if (onPress) {
    return (
      <Pressable style={[s.tarjeta, desactivada && s.desactivada, style]} onPress={onPress} disabled={desactivada}>
        {children}
      </Pressable>
    );
  }
  return <View style={[s.tarjeta, style]}>{children}</View>;
}
