import { Form, Input, Modal } from 'antd'
import { useState } from 'react'
import AlertaFormulario from '../../../shared/components/AlertaFormulario'
import { mensajeDeError } from '../../../shared/api/httpClient'
import { cambiarPasswordAdmin } from '../api/usuariosApi'
import type { UsuarioResponse } from '../types/usuario.types'

interface Props {
  abierto: boolean
  usuario: UsuarioResponse | null
  onCerrar: () => void
  onGuardado: () => void
}

interface Campos {
  password: string
}

export default function RestablecerPasswordModal({ abierto, usuario, onCerrar, onGuardado }: Props) {
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function guardar({ password }: Campos) {
    if (!usuario) {
      return
    }
    setGuardando(true)
    setError(null)
    try {
      await cambiarPasswordAdmin(usuario.id, password)
      onGuardado()
    } catch (e) {
      setError(mensajeDeError(e))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Modal
      open={abierto}
      title={`Restablecer contraseña — ${usuario?.nombres ?? ''} ${usuario?.apellidos ?? ''}`}
      okText="Guardar contraseña"
      cancelText="Cancelar"
      onCancel={onCerrar}
      afterClose={() => setError(null)}
      okButtonProps={{ htmlType: 'submit', loading: guardando }}
      destroyOnHidden
      modalRender={(contenido) => (
        <Form<Campos>
          layout="vertical"
          requiredMark={false}
          onFinish={guardar}
        >
          {contenido}
        </Form>
      )}
    >
      <AlertaFormulario mensaje={error} />
      <Form.Item
        label="Contraseña temporal"
        name="password"
        rules={[
          { required: true, message: 'La contraseña temporal es obligatoria' },
          { min: 8, max: 72, message: 'La contraseña debe tener entre 8 y 72 caracteres' },
        ]}
      >
        <Input.Password
          placeholder="Mínimo 8 caracteres"
          autoFocus
          autoComplete="new-password"
        />
      </Form.Item>
    </Modal>
  )
}
