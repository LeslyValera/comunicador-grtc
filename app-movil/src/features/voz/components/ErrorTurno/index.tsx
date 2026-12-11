import { Text } from 'react-native';
import { s } from './styles';

export default function ErrorTurno({ mensaje }: { mensaje: string | null }) {
  return mensaje ? <Text style={s.error}>{mensaje}</Text> : null;
}
