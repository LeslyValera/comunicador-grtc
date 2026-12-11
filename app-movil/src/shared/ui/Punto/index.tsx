import { View } from 'react-native';
import { s } from './styles';

export default function Punto({ color, tamano = 8 }: { color: string; tamano?: number }) {
  return <View style={[s.punto, { width: tamano, height: tamano, backgroundColor: color }]} />;
}
