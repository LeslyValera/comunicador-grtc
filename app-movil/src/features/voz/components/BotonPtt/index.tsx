import { View, Text, Pressable, Dimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORES } from '@/shared/theme';
import { s } from './styles';

export const TAMANIO_BOTON = Math.round(Math.min(Dimensions.get('window').width * 0.45, 200));

export type VarianteBoton = 'hablar' | 'hablando' | 'recibiendo' | 'espera';

const VARIANTES: Record<VarianteBoton, { fondo: string; halo: string; icono: 'mic' | 'volume-2' | 'wifi-off'; colorIcono: string }> = {
  hablar: { fondo: COLORES.naranja, halo: COLORES.haloHablar, icono: 'mic', colorIcono: COLORES.fondo },
  hablando: { fondo: COLORES.rojo, halo: COLORES.haloHablando, icono: 'mic', colorIcono: COLORES.blanco },
  recibiendo: { fondo: COLORES.verde, halo: COLORES.haloRecibiendo, icono: 'volume-2', colorIcono: COLORES.fondo },
  espera: { fondo: COLORES.gris, halo: COLORES.haloEspera, icono: 'wifi-off', colorIcono: COLORES.blanco },
};

interface Props {
  variante: VarianteBoton;
  desactivado: boolean;
  instruccion: string;
  onPressIn: () => void;
  onPressOut: () => void;
}

export default function BotonPtt({ variante, desactivado, instruccion, onPressIn, onPressOut }: Props) {
  const v = VARIANTES[variante];
  const halo = TAMANIO_BOTON + 44;
  return (
    <View style={s.contenedor}>
      <View style={[s.halo, { width: halo, height: halo, borderRadius: halo / 2, backgroundColor: v.halo }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={instruccion}
          style={[
            s.boton,
            { width: TAMANIO_BOTON, height: TAMANIO_BOTON, borderRadius: TAMANIO_BOTON / 2, backgroundColor: v.fondo },
          ]}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          disabled={desactivado}
        >
          <Feather name={v.icono} size={TAMANIO_BOTON * 0.26} color={v.colorIcono} />
        </Pressable>
      </View>
      <Text style={s.instruccion}>{instruccion}</Text>
    </View>
  );
}
