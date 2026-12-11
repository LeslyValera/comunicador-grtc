import { useState } from 'react';
import { View, Text, SectionList, RefreshControl } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TarjetaCanal from '@/features/canales/components/TarjetaCanal';
import AvisoSinConexion from '@/features/voz/components/AvisoSinConexion';
import { useVoz } from '@/features/voz/hooks/useVoz';
import { gestorVoz, MAX_ESCUCHA } from '@/features/voz/nucleo/GestorVoz';
import { COLORES } from '@/shared/theme';
import Spinner from '@/shared/ui/Spinner';
import TituloPantalla from '@/shared/ui/TituloPantalla';
import { s } from './styles';

export default function CanalesScreen() {
  const insets = useSafeAreaInsets();
  const voz = useVoz();
  const [refrescando, setRefrescando] = useState(false);
  const enEscucha = voz.canales.filter(c => c.enEscucha).length;
  const secciones = [
    { titulo: 'En escucha', data: voz.canales.filter(c => c.enEscucha) },
    { titulo: 'Otros canales', data: voz.canales.filter(c => !c.enEscucha) },
  ].filter(seccion => seccion.data.length > 0);

  const refrescar = async () => {
    setRefrescando(true);
    await gestorVoz.recargarCanales();
    setRefrescando(false);
  };

  if (!voz.activo) return <Spinner />;

  return (
    <View style={s.contenedor}>
      <View style={[s.encabezado, { paddingTop: insets.top + 16 }]}>
        <TituloPantalla>Canales</TituloPantalla>
        {voz.canales.length > 0 ? (
          <View style={s.filaEscucha}>
            <Feather name="headphones" size={14} color={COLORES.textoGris} />
            <Text style={s.subtitulo}>
              Escuchas {enEscucha} de {Math.min(MAX_ESCUCHA, voz.canales.length)} canales a la vez
            </Text>
          </View>
        ) : null}
      </View>

      <AvisoSinConexion />

      <SectionList
        sections={secciones}
        keyExtractor={item => String(item.id)}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={voz.canales.length === 0 ? s.vacio : s.lista}
        refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={COLORES.naranja} />}
        ListEmptyComponent={
          <View style={s.vacioContenido}>
            <MaterialCommunityIcons name="radio-handheld" size={40} color={COLORES.grisClaro} />
            <Text style={s.textoVacio}>No tienes canales asignados</Text>
            <Text style={s.textoVacioDetalle}>El administrador debe asignarte a un canal</Text>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <Text style={s.seccion}>
            {section.titulo} · {section.data.length}
          </Text>
        )}
        renderItem={({ item }) => <TarjetaCanal canal={item} />}
      />
    </View>
  );
}
