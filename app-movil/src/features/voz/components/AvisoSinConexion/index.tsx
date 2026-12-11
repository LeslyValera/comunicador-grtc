import { View, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useVoz } from '@/features/voz/hooks/useVoz';
import { COLORES } from '@/shared/theme';
import { s } from './styles';

export default function AvisoSinConexion({ oscuro = false }: { oscuro?: boolean }) {
  const { hayRed } = useVoz();
  if (hayRed) return null;
  const color = oscuro ? COLORES.blanco : COLORES.ambarTexto;
  return (
    <View style={[s.banner, { backgroundColor: oscuro ? COLORES.superficie : COLORES.ambarFondo }]}>
      <Feather name="wifi-off" size={16} color={color} />
      <Text style={[s.texto, { color }]}>Sin conexión a internet</Text>
    </View>
  );
}
