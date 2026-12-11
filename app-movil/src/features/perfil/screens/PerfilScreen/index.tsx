import { useState } from 'react';
import { View, Text, Pressable, Alert, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSesionContext } from '@/features/auth/hooks/useSesion';
import { ESTADOS } from '@/features/presencia/constants/estados';
import { useVoz } from '@/features/voz/hooks/useVoz';
import { gestorVoz } from '@/features/voz/nucleo/GestorVoz';
import type { EstadoVoz } from '@/features/voz/types';
import { COLORES } from '@/shared/theme';
import Avatar from '@/shared/ui/Avatar';
import Punto from '@/shared/ui/Punto';
import Tarjeta from '@/shared/ui/Tarjeta';
import TituloPantalla from '@/shared/ui/TituloPantalla';
import { s } from './styles';

const ESTADOS_ELEGIBLES: EstadoVoz[] = ['DISPONIBLE', 'OCUPADO'];

export default function PerfilScreen() {
  const insets = useSafeAreaInsets();
  const { sesion, cerrarSesion } = useSesionContext();
  const voz = useVoz();
  const [saliendo, setSaliendo] = useState(false);
  const perfil = voz.perfil;
  const nombre = perfil ? `${perfil.nombres} ${perfil.apellidos}` : sesion?.nombres ?? '';
  const rol = (perfil?.rol ?? sesion?.rol) === 'ADMINISTRADOR' ? 'Administrador' : 'Usuario';

  const salir = () => {
    Alert.alert('Cerrar sesión', '¿Seguro que deseas salir? Dejarás de recibir el audio de tus canales.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar sesión',
        style: 'destructive',
        onPress: async () => {
          setSaliendo(true);
          await cerrarSesion();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <ScrollView style={s.contenedor} contentContainerStyle={[s.contenido, { paddingTop: insets.top + 16 }]}>
      <TituloPantalla style={s.titulo}>Perfil</TituloPantalla>

      <Tarjeta>
        <View style={s.filaUsuario}>
          <Avatar nombre={nombre} tamano={56} punto={ESTADOS[voz.estadoVoz].punto} />
          <View style={s.datos}>
            <Text style={s.nombre}>{nombre}</Text>
            {perfil ? <Text style={s.detalle}>@{perfil.username}</Text> : null}
          </View>
        </View>
        <View style={s.separador} />
        {perfil ? (
          <View style={s.filaDato}>
            <MaterialCommunityIcons name="office-building-outline" size={18} color={COLORES.textoGris} />
            <Text style={s.etiquetaDato}>Área</Text>
            <Text style={s.valorDato} numberOfLines={2}>{perfil.area}</Text>
          </View>
        ) : null}
        <View style={s.filaDato}>
          <MaterialCommunityIcons name="shield-account-outline" size={18} color={COLORES.textoGris} />
          <Text style={s.etiquetaDato}>Rol</Text>
          <Text style={s.valorDato}>{rol}</Text>
        </View>
      </Tarjeta>

      <Text style={s.seccion}>Mi estado</Text>
      <Tarjeta>
        <View style={s.segmentado}>
          {ESTADOS_ELEGIBLES.map(e => {
            const activo = voz.estadoVoz === e;
            return (
              <Pressable
                key={e}
                style={[s.opcion, activo && s.opcionActiva]}
                onPress={() => gestorVoz.cambiarEstadoVoz(e)}
                accessibilityState={{ selected: activo }}
              >
                {activo ? <Feather name="check" size={15} color={COLORES.textoOscuro} /> : null}
                <Punto color={ESTADOS[e].punto} />
                <Text style={[s.textoOpcion, activo && s.textoOpcionActiva]}>{ESTADOS[e].texto}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={s.aclaracion}>
          En Ocupado no se reproduce el audio de los canales, pero sí recibes alertas y llamadas privadas.
        </Text>
      </Tarjeta>

      <Tarjeta style={s.salir} onPress={salir} desactivada={saliendo}>
        <Feather name="log-out" size={18} color={COLORES.rojoTexto} />
        <Text style={s.textoSalir}>{saliendo ? 'Cerrando sesión...' : 'Cerrar sesión'}</Text>
      </Tarjeta>
    </ScrollView>
  );
}
