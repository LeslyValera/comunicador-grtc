import { Modal, View, Text, Pressable, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useVoz } from '@/features/voz/hooks/useVoz';
import { gestorVoz } from '@/features/voz/nucleo/GestorVoz';
import { mensajeDeError } from '@/shared/api/httpClient';
import { COLORES } from '@/shared/theme';
import { s } from './styles';

export default function ModalAlerta() {
  const { alerta } = useVoz();
  if (!alerta) return null;

  const llamar = async () => {
    gestorVoz.cerrarAlerta();
    try {
      await gestorVoz.llamar({
        id: alerta.remitenteId,
        nombreCompleto: alerta.remitente,
        area: alerta.area,
        estado: 'DISPONIBLE',
      });
    } catch (err) {
      Alert.alert('No se pudo llamar', mensajeDeError(err));
    }
  };

  return (
    <Modal transparent animationType="fade" visible onRequestClose={() => gestorVoz.cerrarAlerta()}>
      <View style={s.fondo}>
        <View style={s.tarjeta}>
          <View style={s.icono}>
            <Feather name="bell" size={22} color={COLORES.ambarTexto} />
          </View>
          <Text style={s.titulo}>{alerta.remitente} solicita tu atención</Text>
          <Text style={s.detalle}>Alerta de llamada · {alerta.area}</Text>
          <View style={s.acciones}>
            <Pressable onPress={() => gestorVoz.cerrarAlerta()} hitSlop={8} style={s.botonTexto}>
              <Text style={s.cerrar}>Cerrar</Text>
            </Pressable>
            <Pressable onPress={llamar} style={s.botonLlamar}>
              <Text style={s.llamar}>Llamar</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
