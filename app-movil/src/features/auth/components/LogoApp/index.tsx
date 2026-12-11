import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORES } from '@/shared/theme';
import { s, TAMANO_ICONO_LOGO } from './styles';

export default function LogoApp() {
  return (
    <View style={s.contenedor}>
      <View style={s.circulo}>
        <MaterialCommunityIcons name="radio-handheld" size={TAMANO_ICONO_LOGO} color={COLORES.blanco} />
      </View>
      <Text style={s.nombre}>Comunicador GRTC-LL</Text>
      <Text style={s.subtitulo}>Gerencia Regional de Transportes y Comunicaciones La Libertad</Text>
    </View>
  );
}
