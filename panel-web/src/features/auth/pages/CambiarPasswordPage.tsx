import { Button, Form, Input } from 'antd'
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import AlertaFormulario from '../../../shared/components/AlertaFormulario'
import { mensajeDeError } from '../../../shared/api/httpClient'
import { cambiarPasswordPropio } from '../api/authApi'
import TarjetaAcceso from '../components/TarjetaAcceso'
import { useAuth } from '../context/AuthContext'

interface Campos {
  passwordActual: string
  passwordNueva: string
  confirmar: string
}

export default function CambiarPasswordPage() {
  const { sesion, marcarPasswordCambiado } = useAuth()
  const navigate = useNavigate()
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!sesion) {
    return <Navigate to="/login" replace />
  }
  if (!sesion.debeCambiarPassword) {
    return <Navigate to="/resumen" replace />
  }

  async function guardar({ passwordActual, passwordNueva }: Campos) {
    setGuardando(true)
    setError(null)
    try {
      await cambiarPasswordPropio(passwordActual, passwordNueva)
      marcarPasswordCambiado()
      navigate('/resumen', { replace: true })
    } catch (e) {
      setError(mensajeDeError(e))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <TarjetaAcceso
      titulo="Cambiar contraseña"
      subtitulo="Es tu primer ingreso. Debes establecer una nueva contraseña antes de continuar."
    >
      <AlertaFormulario mensaje={error} />

      <Form<Campos> layout="vertical" requiredMark={false} onFinish={guardar} disabled={guardando}>
        <Form.Item
          label="Contraseña actual"
          name="passwordActual"
          rules={[{ required: true, message: 'Ingresa tu contraseña actual' }]}
        >
          <Input.Password placeholder="Contraseña actual" size="large" autoComplete="current-password" autoFocus />
        </Form.Item>
        <Form.Item
          label="Contraseña nueva"
          name="passwordNueva"
          rules={[
            { required: true, message: 'Ingresa la nueva contraseña' },
            { min: 8, max: 72, message: 'La contraseña debe tener entre 8 y 72 caracteres' },
          ]}
        >
          <Input.Password placeholder="Mínimo 8 caracteres" size="large" autoComplete="new-password" />
        </Form.Item>
        <Form.Item
          label="Confirmar contraseña nueva"
          name="confirmar"
          dependencies={['passwordNueva']}
          rules={[
            { required: true, message: 'Confirma la nueva contraseña' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('passwordNueva') === value) {
                  return Promise.resolve()
                }
                return Promise.reject(new Error('Las contraseñas no coinciden'))
              },
            }),
          ]}
        >
          <Input.Password placeholder="Repite la contraseña nueva" size="large" autoComplete="new-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" size="large" block loading={guardando}>
          Guardar contraseña y continuar
        </Button>
      </Form>
    </TarjetaAcceso>
  )
}
