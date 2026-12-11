import { ActivityIndicator, View } from 'react-native';
import { COLORES } from '@/shared/theme';
import { s } from './styles';

export default function Spinner({ claro = true }: { claro?: boolean }) {
  return (
    <View style={[s.contenedor, { backgroundColor: claro ? COLORES.fondoClaro : COLORES.fondo }]}>
      <ActivityIndicator size="large" color={COLORES.naranja} />
    </View>
  );
}
