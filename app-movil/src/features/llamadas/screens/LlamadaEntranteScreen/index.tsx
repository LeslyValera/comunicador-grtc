import { useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVoz } from '@/features/voz/hooks/useVoz';
import { gestorVoz } from '@/features/voz/nucleo/GestorVoz';
import { COLORES } from '@/shared/theme';
import Avatar from '@/shared/ui/Avatar';
import { s } from './styles';

export default function LlamadaEntranteScreen() {
  const insets = useSafeAreaInsets();
  const { llamada } = useVoz();

  useEffect(() => {
    if (!llamada) router.back();
    else if (llamada.fase !== 'entrante') router.replace('/llamada');
  }, [llamada]);

  if (!llamada) return <View style={s.contenedor} />;

  return (
    <View style={[s.contenedor, { paddingTop: insets.top + 80, paddingBottom: insets.bottom + 48 }]}>
      <StatusBar style="light" />
      <Text style={s.etiqueta}>Llamada privada</Text>
      <View style={s.persona}>
        <Avatar nombre={llamada.otro.nombre} tamano={112} oscuro />
        <Text style={s.nombre}>{llamada.otro.nombre}</Text>
        <Text style={s.area}>{llamada.otro.area}</Text>
      </View>
      <View style={s.acciones}>
        <View style={s.accion}>
          <Pressable
            style={[s.boton, s.botonRechazar]}
            onPress={() => gestorVoz.rechazarLlamada()}
            accessibilityLabel="Rechazar la llamada"
          >
            <Feather name="phone-off" size={28} color={COLORES.blanco} />
          </Pressable>
          <Text style={s.textoAccion}>Rechazar</Text>
        </View>
        <View style={s.accion}>
          <Pressable
            style={[s.boton, s.botonAceptar]}
            onPress={() => gestorVoz.aceptarLlamada()}
            accessibilityLabel="Aceptar la llamada"
          >
            <Feather name="phone" size={28} color={COLORES.fondo} />
          </Pressable>
          <Text style={s.textoAccion}>Aceptar</Text>
        </View>
      </View>
    </View>
  );
}
