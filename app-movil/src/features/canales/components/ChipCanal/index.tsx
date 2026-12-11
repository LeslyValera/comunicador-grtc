import { Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { gestorVoz } from '@/features/voz/nucleo/GestorVoz';
import type { CanalVoz } from '@/features/voz/types';
import { COLORES } from '@/shared/theme';
import Punto from '@/shared/ui/Punto';
import { s } from './styles';

export default function ChipCanal({ canal, activo }: { canal: CanalVoz; activo: boolean }) {
  const elegir = () => {
    if (activo) return;
    gestorVoz.seleccionarCanal(canal.id);
    router.setParams({ id: String(canal.id) });
  };
  return (
    <Pressable onPress={elegir} style={[s.chip, activo ? s.chipActivo : s.chipInactivo]}>
      {canal.hablante && !activo ? <Punto color={COLORES.verde} /> : null}
      <Text style={[s.texto, activo && s.textoActivo]}>{canal.nombre}</Text>
      {canal.silenciado ? (
        <Feather name="volume-x" size={12} color={activo ? COLORES.textoOscuro : COLORES.textoSecundario} />
      ) : null}
    </Pressable>
  );
}
