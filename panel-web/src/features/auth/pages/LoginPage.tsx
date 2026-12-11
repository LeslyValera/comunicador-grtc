import { Button, Form, Input } from 'antd'
import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import AlertaFormulario from '../../../shared/components/AlertaFormulario'
import { mensajeDeError } from '../../../shared/api/httpClient'
import TarjetaAcceso from '../components/TarjetaAcceso'
import { useAuth } from '../context/AuthContext'

interface CamposLogin {
  username: string
  password: string
}

export default function LoginPage() {
  const { sesion, iniciarSesion } = useAuth()
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (sesion) {
    return <Navigate to={sesion.debeCambiarPassword ? '/cambiar-password' : '/resumen'} replace />
  }

  async function ingresar({ username, password }: CamposLogin) {
    setEnviando(true)
    setError(null)
    try {
      await iniciarSesion(username.trim(), password)
    } catch (e) {
      setError(mensajeDeError(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <TarjetaAcceso
      titulo="GRTC Radio"
      subtitulo="Panel de administración"
      aviso="Acceso solo para cuentas con rol Administrador"
    >
      <AlertaFormulario mensaje={error} />

      <Form<CamposLogin> layout="vertical" requiredMark={false} onFinish={ingresar} disabled={enviando}>
        <Form.Item
          label="Usuario"
          name="username"
          rules={[{ required: true, whitespace: true, message: 'Ingresa tu usuario' }]}
        >
          <Input placeholder="Ingresa tu usuario" size="large" autoComplete="username" autoFocus />
        </Form.Item>
        <Form.Item
          label="Contraseña"
          name="password"
          rules={[{ required: true, message: 'Ingresa tu contraseña' }]}
        >
          <Input.Password placeholder="Ingresa tu contraseña" size="large" autoComplete="current-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" size="large" block loading={enviando}>
          Ingresar
        </Button>
      </Form>
    </TarjetaAcceso>
  )
}
