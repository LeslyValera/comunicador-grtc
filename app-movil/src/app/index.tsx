import { useEffect } from 'react';
import { router, SplashScreen } from 'expo-router';
import { useSesionContext } from '@/features/auth/hooks/useSesion';
import Spinner from '@/shared/ui/Spinner';

export default function Inicio() {
  const { sesion, cargando } = useSesionContext();

  useEffect(() => {
    if (cargando) return;
    SplashScreen.hideAsync();
    if (!sesion) {
      router.replace('/(auth)/login');
    } else if (sesion.debeCambiarPassword) {
      router.replace('/(auth)/cambiar-password');
    } else {
      router.replace('/(tabs)');
    }
  }, [sesion, cargando]);

  return <Spinner />;
}
