import { View, Text } from 'react-native';
import { COLORES } from '@/shared/theme';
import { iniciales } from '@/shared/utils/texto';
import { s } from './styles';

interface Props {
  nombre: string;
  tamano?: number;
  oscuro?: boolean;
  punto?: string;
  anillo?: boolean;
}

export default function Avatar({ nombre, tamano = 40, oscuro = false, punto, anillo = false }: Props) {
  const tamanoPunto = Math.max(10, Math.round(tamano * 0.26));
  return (
    <View style={{ width: tamano, height: tamano }}>
      <View
        style={[
          s.circulo,
          {
            width: tamano,
            height: tamano,
            borderRadius: tamano / 2,
            backgroundColor: oscuro ? COLORES.avatar : COLORES.superficieClara,
          },
          anillo && { borderWidth: Math.max(3, tamano * 0.04), borderColor: COLORES.verde },
        ]}
      >
        <Text style={[s.texto, { fontSize: tamano * 0.36, color: oscuro ? COLORES.blanco : COLORES.textoOscuro }]}>
          {iniciales(nombre)}
        </Text>
      </View>
      {punto ? (
        <View
          style={[
            s.punto,
            {
              width: tamanoPunto,
              height: tamanoPunto,
              borderRadius: tamanoPunto / 2,
              backgroundColor: punto,
              borderColor: oscuro ? COLORES.fondo : COLORES.tarjeta,
            },
          ]}
        />
      ) : null}
    </View>
  );
}
