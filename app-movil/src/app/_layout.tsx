import { useEffect } from 'react';
import { AppRegistry } from 'react-native';
import { useFonts } from 'expo-font';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Stack, SplashScreen } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { registerGlobals } from '@livekit/react-native';
import { SesionProvider } from '@/features/auth/hooks/useSesion';
import { configurarNotificaciones } from '@/features/voz/services/notificacionServicio';
import { COLORES } from '@/shared/theme';
import { NOMBRE_TAREA_SERVICIO_VOZ } from '@modules/servicio-voz';

registerGlobals();
SplashScreen.preventAutoHideAsync();

AppRegistry.registerHeadlessTask(NOMBRE_TAREA_SERVICIO_VOZ, () => () => new Promise<void>(() => {}));

export default function RootLayout() {
  const [fuentesListas, errorFuentes] = useFonts({ ...Feather.font, ...MaterialCommunityIcons.font });

  useEffect(() => {
    configurarNotificaciones();
  }, []);

  if (!fuentesListas && !errorFuentes) return null;

  return (
    <SesionProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORES.fondo } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="canal/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="canal/miembros/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="llamada/entrante" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="llamada/index" options={{ animation: 'fade', gestureEnabled: false }} />
      </Stack>
    </SesionProvider>
  );
}
