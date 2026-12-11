import { Pressable, Text, type StyleProp, type ViewStyle } from 'react-native';
import { s } from './styles';

interface Props {
  texto: string;
  onPress: () => void;
  cargando?: boolean;
  textoCargando?: string;
  style?: StyleProp<ViewStyle>;
}

export default function Boton({ texto, onPress, cargando = false, textoCargando, style }: Props) {
  return (
    <Pressable style={[s.boton, cargando && s.desactivado, style]} onPress={onPress} disabled={cargando}>
      <Text style={s.texto}>{cargando && textoCargando ? textoCargando : texto}</Text>
    </Pressable>
  );
}
