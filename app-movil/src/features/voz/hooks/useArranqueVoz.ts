import { useEffect } from 'react';
import { Alert } from 'react-native';
import { router, usePathname } from 'expo-router';
import { useSesionContext } from '@/features/auth/hooks/useSesion';
import { perfilApi } from '@/features/perfil/api/perfilApi';
import { useLatido } from '@/features/presencia/hooks/useLatido';
import { gestorVoz } from '../nucleo/GestorVoz';
import { pedirPermisoMicrofono } from '../services/notificacionServicio';
import { useVoz } from './useVoz';

const REINTENTO_PERFIL_MS = 5000;

export function useArranqueVoz(): void {
  const { sesion, cerrarSesion } = useSesionContext();
  const voz = useVoz();
  const ruta = usePathname();

  useEffect(() => {
    if (!sesion) return;
    let cancelado = false;
    let reintento: ReturnType<typeof setTimeout> | null = null;

    const arrancar = async () => {
      try {
        const perfil = await perfilApi.obtener();
        await pedirPermisoMicrofono().catch(() => false);
        if (!cancelado) await gestorVoz.iniciar(perfil);
      } catch {
        if (!cancelado) reintento = setTimeout(arrancar, REINTENTO_PERFIL_MS);
      }
    };
    arrancar();
    return () => {
      cancelado = true;
      if (reintento) clearTimeout(reintento);
    };
  }, [sesion]);

  useEffect(() => {
    gestorVoz.alCuentaBloqueada = () => {
      cerrarSesion().finally(() => {
        Alert.alert('Cuenta bloqueada', 'Su cuenta ha sido bloqueada. Contacte al administrador.');
        router.replace('/(auth)/login');
      });
    };
    return () => {
      gestorVoz.alCuentaBloqueada = null;
    };
  }, [cerrarSesion]);

  useLatido(!!sesion);

  const fase = voz.llamada?.fase ?? null;
  useEffect(() => {
    if (fase === 'entrante' && ruta !== '/llamada/entrante') router.push('/llamada/entrante');
    else if (fase === 'llamando' && ruta !== '/llamada') router.push('/llamada');
    else if (fase === 'en_curso' && ruta !== '/llamada' && ruta !== '/llamada/entrante') router.push('/llamada');
  }, [fase, ruta]);

  useEffect(() => {
    if (!voz.aviso) return;
    Alert.alert('Aviso', voz.aviso);
    gestorVoz.limpiarAviso();
  }, [voz.aviso]);
}
