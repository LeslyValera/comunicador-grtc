import { TextInput, type TextInputProps } from 'react-native';
import { COLORES } from '@/shared/theme';
import { s } from './styles';

export default function CampoTexto({ style, placeholderTextColor = COLORES.grisClaro, ...props }: TextInputProps) {
  return <TextInput style={[s.campo, style]} placeholderTextColor={placeholderTextColor} {...props} />;
}
