import { App } from 'antd'
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { CLAVE_SESION, configurarSesionExpirada } from '../../../shared/api/httpClient'
import type { Rol } from '../../usuarios/types/usuario.types'
import { login } from '../api/authApi'

export interface Sesion {
  token: string
  nombres: string
  rol: Rol
  debeCambiarPassword: boolean
}

interface AuthContextValue {
  sesion: Sesion | null
  iniciarSesion: (username: string, password: string) => Promise<void>
  marcarPasswordCambiado: () => void
  cerrarSesion: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function leerSesionGuardada(): Sesion | null {
  try {
    const guardada = sessionStorage.getItem(CLAVE_SESION)
    return guardada ? (JSON.parse(guardada) as Sesion) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { message } = App.useApp()
  const navigate = useNavigate()
  const [sesion, setSesion] = useState<Sesion | null>(leerSesionGuardada)

  const iniciarSesion = useCallback(
    async (username: string, password: string) => {
      const respuesta = await login({
        username,
        password,
        origen: 'PANEL',
        dispositivo: navigator.userAgent,
      })
      const nueva: Sesion = {
        token: respuesta.token,
        nombres: respuesta.nombres,
        rol: respuesta.rol,
        debeCambiarPassword: respuesta.debeCambiarPassword ?? false,
      }
      sessionStorage.setItem(CLAVE_SESION, JSON.stringify(nueva))
      setSesion(nueva)
      if (nueva.debeCambiarPassword) {
        navigate('/cambiar-password', { replace: true })
      } else {
        navigate('/resumen', { replace: true })
      }
    },
    [navigate],
  )

  const marcarPasswordCambiado = useCallback(() => {
    setSesion((anterior) => {
      if (!anterior) {
        return anterior
      }
      const actualizada = { ...anterior, debeCambiarPassword: false }
      sessionStorage.setItem(CLAVE_SESION, JSON.stringify(actualizada))
      return actualizada
    })
  }, [])

  const cerrarSesion = useCallback(() => {
    sessionStorage.removeItem(CLAVE_SESION)
    setSesion(null)
    navigate('/login', { replace: true })
  }, [navigate])

  useEffect(() => {
    configurarSesionExpirada(() => {
      setSesion(null)
      message.warning({
        content: 'Su sesión ha expirado. Inicie sesión nuevamente.',
        key: 'sesion-expirada',
      })
      navigate('/login', { replace: true })
    })
  }, [message, navigate])

  const valor = useMemo(
    () => ({ sesion, iniciarSesion, marcarPasswordCambiado, cerrarSesion }),
    [sesion, iniciarSesion, marcarPasswordCambiado, cerrarSesion],
  )

  return <AuthContext value={valor}>{children}</AuthContext>
}

export function useAuth(): AuthContextValue {
  const contexto = use(AuthContext)
  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de AuthProvider')
  }
  return contexto
}
