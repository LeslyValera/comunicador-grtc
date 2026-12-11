import axios from 'axios'

export const CLAVE_SESION = 'comunicador.sesion'

const RUTA_LOGIN = '/api/auth/login'

export const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080',
})

function leerToken(): string | null {
  try {
    const sesion = sessionStorage.getItem(CLAVE_SESION)
    return sesion ? (JSON.parse(sesion) as { token: string }).token : null
  } catch {
    return null
  }
}

httpClient.interceptors.request.use((config) => {
  const token = leerToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let alSesionExpirada: (() => void) | null = null

export function configurarSesionExpirada(accion: () => void) {
  alSesionExpirada = accion
}

httpClient.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && error.config?.url !== RUTA_LOGIN) {
      sessionStorage.removeItem(CLAVE_SESION)
      alSesionExpirada?.()
    }
    return Promise.reject(error)
  },
)

export function mensajeDeError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const mensaje = (error.response?.data as { mensaje?: string } | undefined)?.mensaje
    if (mensaje) {
      return mensaje
    }
    if (!error.response) {
      return 'No se pudo conectar con el servidor'
    }
  }
  return 'Ocurrió un error inesperado'
}

export function avisarError(aviso: { error: (texto: string) => unknown }, error: unknown) {
  if (axios.isAxiosError(error) && error.response?.status === 401) {
    return
  }
  aviso.error(mensajeDeError(error))
}
