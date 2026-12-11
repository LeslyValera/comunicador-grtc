import { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, SectionList, Pressable, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { alertasApi } from '@/features/alertas/api/alertasApi';
import { personasApi } from '@/features/personas/api/personasApi';
import type { Persona } from '@/features/personas/types';
import { ESTADOS } from '@/features/presencia/constants/estados';
import { useVoz } from '@/features/voz/hooks/useVoz';
import { gestorVoz } from '@/features/voz/nucleo/GestorVoz';
import { mensajeDeError } from '@/shared/api/httpClient';
import { COLORES } from '@/shared/theme';
import Avatar from '@/shared/ui/Avatar';
import TituloPantalla from '@/shared/ui/TituloPantalla';
import { s } from './styles';

const MIN_LETRAS = 3;
const ACTUALIZACION_MS = 5000;
const ESPERA_ESCRITURA_MS = 300;

export default function PersonasScreen() {
  const insets = useSafeAreaInsets();
  const voz = useVoz();
  const [texto, setTexto] = useState('');
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const busqueda = texto.trim();
  const filtra = busqueda.length >= MIN_LETRAS;
  const consulta = filtra ? busqueda : '';

  useEffect(() => {
    let cancelado = false;
    const cargar = () => {
      personasApi
        .buscar(consulta || undefined)
        .then(lista => {
          if (cancelado) return;
          setPersonas(lista);
          setError(null);
        })
        .catch(err => {
          if (!cancelado) setError(mensajeDeError(err));
        })
        .finally(() => {
          if (!cancelado) setCargando(false);
        });
    };
    const espera = setTimeout(cargar, ESPERA_ESCRITURA_MS);
    const intervalo = setInterval(cargar, ACTUALIZACION_MS);
    return () => {
      cancelado = true;
      clearTimeout(espera);
      clearInterval(intervalo);
    };
  }, [consulta]);

  const secciones = useMemo(() => {
    const porArea = new Map<string, Persona[]>();
    for (const p of personas) porArea.set(p.area, [...(porArea.get(p.area) ?? []), p]);
    return [...porArea.entries()]
      .sort(([a], [b]) => a.localeCompare(b, 'es'))
      .map(([area, data]) => ({ title: area, data }));
  }, [personas]);

  const alertar = async (p: Persona) => {
    try {
      await alertasApi.enviar(p.id);
      Alert.alert('Alerta enviada', `${p.nombreCompleto} recibirá tu alerta de llamada.`);
    } catch (err) {
      Alert.alert('No se pudo enviar la alerta', mensajeDeError(err));
    }
  };

  const llamar = async (p: Persona) => {
    try {
      await gestorVoz.llamar(p);
    } catch (err) {
      Alert.alert('No se pudo llamar', mensajeDeError(err));
    }
  };

  return (
    <View style={s.contenedor}>
      <View style={[s.encabezado, { paddingTop: insets.top + 16 }]}>
        <TituloPantalla style={s.titulo}>Personas</TituloPantalla>
        <View style={s.buscador}>
          <Feather name="search" size={18} color={COLORES.textoGris} />
          <TextInput
            style={s.input}
            value={texto}
            onChangeText={setTexto}
            placeholder="Buscar por nombre o área"
            placeholderTextColor={COLORES.textoGris}
            autoCorrect={false}
            returnKeyType="search"
          />
          {texto ? (
            <Pressable onPress={() => setTexto('')} hitSlop={8} accessibilityLabel="Borrar búsqueda">
              <Feather name="x" size={18} color={COLORES.textoGris} />
            </Pressable>
          ) : null}
        </View>
        {busqueda.length > 0 && !filtra ? (
          <Text style={s.ayuda}>Escribe al menos {MIN_LETRAS} letras para buscar</Text>
        ) : null}
      </View>

      <SectionList
        sections={secciones}
        keyExtractor={p => String(p.id)}
        contentContainerStyle={s.lista}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => <Text style={s.area}>{section.title}</Text>}
        renderItem={({ item, index, section }) => {
          const estado = ESTADOS[item.estado];
          const desconectado = item.estado === 'DESCONECTADO';
          const primero = index === 0;
          const ultimo = index === section.data.length - 1;
          return (
            <View style={[s.fila, primero && s.filaPrimera, ultimo && s.filaUltima, !ultimo && s.separador]}>
              <Avatar nombre={item.nombreCompleto} tamano={38} punto={estado.punto} />
              <View style={s.info}>
                <Text style={s.nombre}>{item.nombreCompleto}</Text>
                <Text style={[s.estado, { color: estado.textoColor }]}>{estado.texto}</Text>
              </View>
              <Pressable
                style={s.accion}
                onPress={() => alertar(item)}
                accessibilityLabel={`Alertar a ${item.nombreCompleto}`}
              >
                <Feather name="bell" size={18} color={COLORES.textoOscuro} />
              </Pressable>
              <Pressable
                style={[s.accion, (desconectado || voz.llamada) && s.accionDesactivada]}
                onPress={() => llamar(item)}
                disabled={desconectado || voz.llamada !== null}
                accessibilityLabel={`Llamar a ${item.nombreCompleto}`}
              >
                <Feather name="phone" size={18} color={desconectado ? COLORES.grisClaro : COLORES.textoOscuro} />
              </Pressable>
            </View>
          );
        }}
        ListEmptyComponent={
          <Text style={s.vacio}>
            {cargando ? 'Cargando...' : error ?? (filtra ? 'No se encontraron personas' : 'No hay otras personas registradas')}
          </Text>
        }
      />
    </View>
  );
}
