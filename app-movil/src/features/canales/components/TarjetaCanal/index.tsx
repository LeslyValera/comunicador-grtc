import { View, Text, Pressable, Alert } from 'react-native';
import { router } from 'expo-router';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { gestorVoz } from '@/features/voz/nucleo/GestorVoz';
import type { CanalVoz } from '@/features/voz/types';
import { COLORES } from '@/shared/theme';
import { s } from './styles';

type IconoEstado = 'microphone' | 'account-multiple-outline' | 'volume-off' | 'sync' | 'headphones-off';

function subtitulo(c: CanalVoz): { texto: string; hablando: boolean; icono: IconoEstado } {
  if (c.hablante) return { texto: `${c.hablante.nombre} está hablando`, hablando: true, icono: 'microphone' };
  if (!c.enEscucha) return { texto: 'Sin escuchar', hablando: false, icono: 'headphones-off' };
  if (c.conexion === 'reconectando' || c.conexion === 'conectando') return { texto: 'Conectando...', hablando: false, icono: 'sync' };
  const conectados = `${c.conectados.length} ${c.conectados.length === 1 ? 'conectado' : 'conectados'}`;
  if (c.silenciado) return { texto: `${conectados} · Silenciado`, hablando: false, icono: 'volume-off' };
  return { texto: conectados, hablando: false, icono: 'account-multiple-outline' };
}

export default function TarjetaCanal({ canal }: { canal: CanalVoz }) {
  const sub = subtitulo(canal);

  const abrir = () => {
    const error = gestorVoz.seleccionarCanal(canal.id);
    if (error) {
      Alert.alert('Canales en escucha', error);
      return;
    }
    router.push(`/canal/${canal.id}`);
  };

  const alternarEscucha = () => {
    const error = gestorVoz.alternarEscucha(canal.id);
    if (error) Alert.alert('Canales en escucha', error);
  };

  return (
    <Pressable style={({ pressed }) => [s.tarjeta, pressed && s.presionada]} onPress={abrir}>
      <View style={[s.icono, sub.hablando ? s.iconoHablando : !canal.enEscucha && s.iconoInactivo]}>
        <MaterialCommunityIcons
          name="radio-handheld"
          size={20}
          color={sub.hablando ? COLORES.verdeTexto : canal.enEscucha ? COLORES.textoOscuro : COLORES.textoGris}
        />
      </View>
      <View style={s.info}>
        <View style={s.filaNombre}>
          <Text style={s.nombre} numberOfLines={1}>{canal.nombre}</Text>
        </View>
        <View style={s.filaSub}>
          <MaterialCommunityIcons name={sub.icono} size={14} color={sub.hablando ? COLORES.verdeTexto : COLORES.textoGris} />
          <Text style={[s.sub, sub.hablando && s.subHablando]} numberOfLines={2}>{sub.texto}</Text>
        </View>
      </View>
      <Pressable
        onPress={alternarEscucha}
        hitSlop={6}
        style={[s.pildora, canal.enEscucha ? s.pildoraActiva : s.pildoraInactiva]}
        accessibilityLabel={canal.enEscucha ? `Dejar de escuchar ${canal.nombre}` : `Escuchar ${canal.nombre}`}
      >
        <Feather name="headphones" size={13} color={COLORES.textoOscuro} />
        <Text style={s.textoPildora}>{canal.enEscucha ? 'En escucha' : 'Escuchar'}</Text>
      </Pressable>
      <Feather name="chevron-right" size={18} color={COLORES.grisClaro} />
    </Pressable>
  );
}
