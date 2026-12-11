import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ModalAlerta from '@/features/alertas/components/ModalAlerta';
import { useArranqueVoz } from '@/features/voz/hooks/useArranqueVoz';
import { COLORES, PESO, TAMANO_LETRA } from '@/shared/theme';
import IconoPestana from '@/shared/ui/IconoPestana';
import { ESTILO_CAJA_ICONO } from '@/shared/ui/IconoPestana/styles';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  useArranqueVoz();

  return (
    <>
      <StatusBar style="dark" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: COLORES.tarjeta,
            borderTopColor: COLORES.bordeClaro,
            height: 64 + insets.bottom,
            paddingTop: 4,
            paddingBottom: 4 + insets.bottom,
          },
          tabBarIconStyle: ESTILO_CAJA_ICONO,
          tabBarActiveTintColor: COLORES.textoOscuro,
          tabBarInactiveTintColor: COLORES.textoGris,
          tabBarLabelStyle: { fontSize: TAMANO_LETRA.xs, fontWeight: PESO.seminegrita },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{ title: 'Canales', tabBarIcon: ({ focused, color }) => <IconoPestana nombre="canales" activo={focused} color={String(color)} /> }}
        />
        <Tabs.Screen
          name="usuarios"
          options={{ title: 'Personas', tabBarIcon: ({ focused, color }) => <IconoPestana nombre="personas" activo={focused} color={String(color)} /> }}
        />
        <Tabs.Screen
          name="perfil"
          options={{ title: 'Perfil', tabBarIcon: ({ focused, color }) => <IconoPestana nombre="perfil" activo={focused} color={String(color)} /> }}
        />
      </Tabs>
      <ModalAlerta />
    </>
  );
}
