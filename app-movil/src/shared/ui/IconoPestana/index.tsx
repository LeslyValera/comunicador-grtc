import { View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { s, TAMANO_ICONO_PESTANA } from './styles';

const ICONOS = {
  canales: { activo: 'radio-handheld', inactivo: 'radio-handheld' },
  personas: { activo: 'account-group', inactivo: 'account-group-outline' },
  perfil: { activo: 'account-circle', inactivo: 'account-circle-outline' },
} as const;

export type NombrePestana = keyof typeof ICONOS;

interface Props {
  nombre: NombrePestana;
  activo: boolean;
  color: string;
}

export default function IconoPestana({ nombre, activo, color }: Props) {
  const icono = ICONOS[nombre];
  return (
    <View style={[s.pastilla, activo && s.pastillaActiva]}>
      <MaterialCommunityIcons name={activo ? icono.activo : icono.inactivo} size={TAMANO_ICONO_PESTANA} color={color} />
    </View>
  );
}
