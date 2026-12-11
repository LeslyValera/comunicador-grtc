import { useMemo } from 'react';
import { View, Text, FlatList } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEstadosMiembros } from '@/features/canales/hooks/useEstadosMiembros';
import { ESTADOS } from '@/features/presencia/constants/estados';
import { useVoz } from '@/features/voz/hooks/useVoz';
import Avatar from '@/shared/ui/Avatar';
import BarraSuperior from '@/shared/ui/BarraSuperior';
import { s } from './styles';

export default function MiembrosScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const canalId = Number(id);
  const voz = useVoz();
  const miembros = useEstadosMiembros(canalId);
  const canal = voz.canales.find(c => c.id === canalId);
  const enSala = useMemo(() => new Set(canal?.conectados.map(p => p.usuarioId) ?? []), [canal]);

  const ordenados = useMemo(
    () => [...miembros].sort((a, b) => Number(enSala.has(b.usuarioId)) - Number(enSala.has(a.usuarioId))),
    [miembros, enSala],
  );

  return (
    <View style={s.contenedor}>
      <StatusBar style="light" />
      <BarraSuperior
        titulo="Miembros"
        subtitulo={`${canal?.nombre ?? ''} · ${enSala.size} ${enSala.size === 1 ? 'conectado' : 'conectados'} al canal`}
        onVolver={() => router.back()}
        style={s.barra}
      />

      <FlatList
        data={ordenados}
        keyExtractor={m => String(m.usuarioId)}
        contentContainerStyle={[s.lista, { paddingBottom: insets.bottom + 24 }]}
        ListEmptyComponent={<Text style={s.vacio}>Cargando miembros...</Text>}
        renderItem={({ item }) => {
          const nombre = `${item.nombres} ${item.apellidos}`;
          const estado = ESTADOS[item.estado];
          return (
            <View style={s.fila}>
              <Avatar nombre={nombre} tamano={40} oscuro punto={estado.punto} />
              <View style={s.info}>
                <Text style={s.nombre}>{nombre}</Text>
                <Text style={s.area}>{item.area.nombre}</Text>
              </View>
              <View style={s.derecha}>
                <Text style={[s.estado, { color: estado.punto }]}>{estado.texto}</Text>
                {enSala.has(item.usuarioId) ? <Text style={s.enCanal}>En el canal</Text> : null}
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}
