import type { ReactNode } from 'react';
import { View, Text, Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORES } from '@/shared/theme';
import { s } from './styles';

interface Props {
  titulo: string;
  subtitulo?: string | null;
  onVolver: () => void;
  derecha?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export default function BarraSuperior({ titulo, subtitulo, onVolver, derecha, style }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.barra, { paddingTop: insets.top + 8 }, style]}>
      <Pressable onPress={onVolver} hitSlop={10} accessibilityLabel="Volver">
        <Feather name="arrow-left" size={24} color={COLORES.blanco} />
      </Pressable>
      <View style={s.textos}>
        <Text style={s.titulo} numberOfLines={1}>{titulo}</Text>
        {subtitulo ? <Text style={s.subtitulo}>{subtitulo}</Text> : null}
      </View>
      {derecha}
    </View>
  );
}
