import { useEffect } from 'react';
import { View, Text, Pressable, BackHandler } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AvisoSinConexion from '@/features/voz/components/AvisoSinConexion';
import BotonPtt, { type VarianteBoton } from '@/features/voz/components/BotonPtt';
import ErrorTurno from '@/features/voz/components/ErrorTurno';
import { useVoz } from '@/features/voz/hooks/useVoz';
import { gestorVoz } from '@/features/voz/nucleo/GestorVoz';
import { COLORES } from '@/shared/theme';
import Avatar from '@/shared/ui/Avatar';
import { s } from './styles';

export default function LlamadaScreen() {
  const insets = useSafeAreaInsets();
  const { llamada, hayRed } = useVoz();

  useEffect(() => {
    if (!llamada) router.back();
  }, [llamada]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, []);

  if (!llamada) return <View style={s.contenedor} />;

  const llamando = llamada.fase === 'llamando';
  const conectada = hayRed && llamada.conexion === 'conectada';
  const turno = llamada.turno;
  const otroHabla = llamada.hablante !== null;

  let variante: VarianteBoton = 'hablar';
  let instruccion = 'Mantén presionado para hablar';
  let desactivado = false;
  if (!conectada) {
    variante = 'espera';
    instruccion = 'Conectando la llamada...';
    desactivado = true;
  } else if (turno.fase !== 'libre') {
    variante = 'hablando';
    instruccion = 'Suelta para terminar';
  } else if (otroHabla) {
    variante = 'recibiendo';
    instruccion = 'Espera a que termine para hablar';
    desactivado = true;
  }

  return (
    <View style={[s.contenedor, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
      <StatusBar style="light" />
      <Text style={s.titulo}>Llamada privada</Text>
      <AvisoSinConexion oscuro />

      <View style={s.persona}>
        <Avatar nombre={llamada.otro.nombre} tamano={92} oscuro anillo={otroHabla && conectada} />
        <Text style={s.nombre}>{llamada.otro.nombre}</Text>
        <Text style={s.area}>{llamada.otro.area}</Text>
        {llamando ? (
          <Text style={s.estado}>Llamando...</Text>
        ) : otroHabla && conectada ? (
          <Text style={s.estado}>está hablando</Text>
        ) : (
          <View style={s.privada}>
            <Feather name="lock" size={13} color={COLORES.textoSecundario} />
            <Text style={s.textoPrivada}>Solo ustedes dos escuchan esta conversación</Text>
          </View>
        )}
      </View>

      {!llamando ? (
        <View style={s.zonaBoton}>
          <ErrorTurno mensaje={turno.error} />
          <BotonPtt
            variante={variante}
            desactivado={desactivado}
            instruccion={instruccion}
            onPressIn={() => gestorVoz.presionarLlamada()}
            onPressOut={() => gestorVoz.soltarLlamada()}
          />
        </View>
      ) : null}

      <Pressable style={s.terminar} onPress={() => gestorVoz.colgar()} accessibilityLabel="Terminar llamada">
        <Feather name="phone-off" size={18} color={COLORES.blanco} />
        <Text style={s.textoTerminar}>{llamando ? 'Cancelar llamada' : 'Terminar llamada'}</Text>
      </Pressable>
    </View>
  );
}
