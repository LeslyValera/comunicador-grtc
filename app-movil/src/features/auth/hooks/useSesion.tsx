import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import * as SecureStore from 'expo-secure-store';
import { registrarCierreSesion, borrarTokens, obtenerJwt } from '@/shared/api/httpClient';
import { logout as logoutApi } from '../api/authApi';
import { gestorVoz } from '@/features/voz/nucleo/GestorVoz';
import type { SesionUsuario } from '../types';

const CLAVE_NOMBRES = 'sesion_nombres';
const CLAVE_ROL = 'sesion_rol';
const CLAVE_DEBE_CAMBIAR = 'sesion_debeCambiar';

interface ContextoSesion {
  sesion: SesionUsuario | null;
  cargando: boolean;
  passwordActual: string | null;
  guardarSesion: (s: SesionUsuario, pwdActual: string) => void;
  marcarPasswordCambiada: () => void;
  cerrarSesion: () => Promise<void>;
}

const Ctx = createContext<ContextoSesion | null>(null);

export function SesionProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<SesionUsuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [passwordActual, setPasswordActual] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const jwt = await obtenerJwt();
      if (jwt) {
        const nombres = await SecureStore.getItemAsync(CLAVE_NOMBRES);
        const rol = await SecureStore.getItemAsync(CLAVE_ROL);
        const debeCambiar = await SecureStore.getItemAsync(CLAVE_DEBE_CAMBIAR);
        if (nombres && (rol === 'ADMINISTRADOR' || rol === 'USUARIO')) {
          setSesion({
            nombres,
            rol,
            debeCambiarPassword: debeCambiar === 'true',
          });
        }
      }
      setCargando(false);
    })();
  }, []);

  const cerrarSesion = useCallback(async () => {
    await gestorVoz.detener();
    await logoutApi();
    await SecureStore.deleteItemAsync(CLAVE_NOMBRES);
    await SecureStore.deleteItemAsync(CLAVE_ROL);
    await SecureStore.deleteItemAsync(CLAVE_DEBE_CAMBIAR);
    setPasswordActual(null);
    setSesion(null);
  }, []);

  useEffect(() => {
    registrarCierreSesion(cerrarSesion);
  }, [cerrarSesion]);

  const guardarSesion = useCallback((s: SesionUsuario, pwdActual: string) => {
    SecureStore.setItemAsync(CLAVE_NOMBRES, s.nombres);
    SecureStore.setItemAsync(CLAVE_ROL, s.rol);
    SecureStore.setItemAsync(CLAVE_DEBE_CAMBIAR, String(s.debeCambiarPassword));
    setPasswordActual(pwdActual);
    setSesion(s);
  }, []);

  const marcarPasswordCambiada = useCallback(() => {
    SecureStore.setItemAsync(CLAVE_DEBE_CAMBIAR, 'false');
    setPasswordActual(null);
    setSesion(prev => prev ? { ...prev, debeCambiarPassword: false } : null);
  }, []);

  return (
    <Ctx.Provider value={{ sesion, cargando, passwordActual, guardarSesion, marcarPasswordCambiada, cerrarSesion }}>
      {children}
    </Ctx.Provider>
  );
}

export function useSesionContext(): ContextoSesion {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useSesionContext fuera de SesionProvider');
  return ctx;
}
