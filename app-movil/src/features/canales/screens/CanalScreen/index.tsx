import { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ChipCanal from '@/features/canales/components/ChipCanal';
import { useEstadosMiembros } from '@/features/canales/hooks/useEstadosMiembros';
import { ESTADOS } from '@/features/presencia/constants/estados';
import AvisoSinConexion from '@/features/voz/components/AvisoSinConexion';
import BotonPtt from '@/features/voz/components/BotonPtt';
import ErrorTurno from '@/features/voz/components/ErrorTurno';
import { useVoz } from '@/features/voz/hooks/useVoz';
import { gestorVoz } from '@/features/voz/nucleo/GestorVoz';
import { COLORES } from '@/shared/theme';
import Avatar from '@/shared/ui/Avatar';
import BarraSuperior from '@/shared/ui/BarraSuperior';
import Punto from '@/shared/ui/Punto';
import Spinner from '@/shared/ui/Spinner';
import { estadoCanal } from './estadoCanal';
import { s } from './styles';

const MAX_AVATARES = 5;

export default function CanalScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const canalId = Number(id);
  const voz = useVoz();
  const miembros = useEstadosMiembros(canalId);
  const [ahora, setAhora] = useState(Date.now());

  const canal = voz.canales.find(c => c.id === canalId);
  const enEscucha = voz.canales.filter(c => c.enEscucha);
  const esAdmin = voz.perfil?.rol === 'ADMINISTRADOR';
  const turno = voz.turno;
  const enLlamada = voz.llamada?.fase === 'en_curso';

  useEffect(() => {
    if (voz.activo && voz.canalHablaId !== canalId) gestorVoz.seleccionarCanal(canalId);
  }, [canalId, voz.activo, voz.canalHablaId]);

  const disponible = voz.canales.some(c => c.id === canalId && c.conexion !== 'sin_acceso');
  useEffect(() => {
    if (!voz.activo || voz.canales.length === 0 || disponible) return;
    gestorVoz.soltar();
    Alert.alert('Canal no disponible', 'Ya no tienes acceso a este canal');
    router.back();
  }, [disponible, voz.activo, voz.canales.length]);

  useEffect(() => {
    if (turno.fase !== 'hablando') return;
    const intervalo = setInterval(() => setAhora(Date.now()), 500);
    return () => clearInterval(intervalo);
  }, [turno.fase]);

  const estados = useMemo(() => new Map(miembros.map(m => [m.usuarioId, m.estado])), [miembros]);

  if (!canal) return <Spinner claro={false} />;

  const conectado = voz.hayRed && canal.conexion === 'conectada';
  const otroHabla = canal.hablante !== null;
  const otraTransmision = enEscucha.find(c => c.id !== canalId && c.hablante && !c.silenciado);
  const { titulo, detalle, variante, instruccion, desactivado } = estadoCanal({
    canal,
    turno,
    conectado,
    hayRed: voz.hayRed,
    enLlamada,
    esAdmin,
    ahora,
  });

  const conectados = canal.conectados;
  const visibles = conectados.slice(0, MAX_AVATARES);
  const restantes = conectados.length - visibles.length;

  return (
    <View style={s.contenedor}>
      <StatusBar style="light" />
      <BarraSuperior
        titulo={canal.nombre}
        subtitulo={conectado ? `${conectados.length} ${conectados.length === 1 ? 'conectado' : 'conectados'}` : null}
        onVolver={() => {
          gestorVoz.soltar();
          router.back();
        }}
        derecha={
          <Pressable
            onPress={() => gestorVoz.alternarSilencio(canal.id)}
            hitSlop={10}
            accessibilityLabel={canal.silenciado ? 'Activar el audio del canal' : 'Silenciar el canal'}
          >
            <Feather name={canal.silenciado ? 'volume-x' : 'volume-2'} size={24} color={COLORES.blanco} />
          </Pressable>
        }
      />

      <Text style={s.etiqueta}>Hablas en</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips} style={s.scrollChips}>
        {enEscucha.map(c => (
          <ChipCanal key={c.id} canal={c} activo={c.id === canalId} />
        ))}
      </ScrollView>

      <AvisoSinConexion oscuro />
      {conectado && otraTransmision ? (
        <View style={s.banner}>
          <Punto color={COLORES.verde} />
          <Text style={s.textoBanner}>También hay una transmisión en {otraTransmision.nombre}</Text>
        </View>
      ) : null}

      <View style={s.centro}>
        {conectado && otroHabla && turno.fase === 'libre' && !enLlamada ? (
          <Avatar nombre={canal.hablante?.nombre ?? ''} tamano={84} oscuro anillo />
        ) : null}
        <Text style={s.titulo}>{titulo}</Text>
        {detalle ? <Text style={s.detalle}>{detalle}</Text> : null}
        {canal.silenciado ? <Text style={s.nota}>Canal silenciado: no se reproduce su audio</Text> : null}
        {voz.estadoVoz === 'OCUPADO' ? (
          <Text style={s.nota}>Estás en Ocupado: no se reproduce el audio de los canales</Text>
        ) : null}
      </View>

      <View style={s.zonaBoton}>
        <ErrorTurno mensaje={turno.error} />
        <BotonPtt
          variante={variante}
          desactivado={desactivado}
          instruccion={instruccion}
          onPressIn={() => gestorVoz.presionar()}
          onPressOut={() => gestorVoz.soltar()}
        />
        {esAdmin ? (
          <View style={s.insignia}>
            <Feather name="shield" size={13} color={COLORES.naranja} />
            <Text style={s.textoInsignia}>Prioridad de administrador</Text>
          </View>
        ) : null}
      </View>

      <Pressable
        style={[s.conectados, { paddingBottom: insets.bottom + 16 }]}
        onPress={() => router.push(`/canal/miembros/${canal.id}`)}
      >
        <Text style={s.etiquetaConectados}>Conectados ({conectados.length})</Text>
        <View style={s.filaAvatares}>
          {visibles.map(p => (
            <Avatar
              key={p.usuarioId}
              nombre={p.nombre}
              tamano={34}
              oscuro
              punto={ESTADOS[estados.get(p.usuarioId) ?? 'DISPONIBLE'].punto}
            />
          ))}
          {restantes > 0 ? (
            <View style={s.mas}>
              <Text style={s.textoMas}>+{restantes}</Text>
            </View>
          ) : null}
          <Feather name="chevron-right" size={18} color={COLORES.textoSecundario} style={s.flecha} />
        </View>
      </Pressable>
    </View>
  );
}
