import { Col, Form, Input, Modal, Radio, Row, Select } from 'antd'
import { useState } from 'react'
import AlertaFormulario from '../../../shared/components/AlertaFormulario'
import { mensajeDeError } from '../../../shared/api/httpClient'
import type { AreaResponse } from '../../areas/types/area.types'
import { editarUsuario, registrarUsuario } from '../api/usuariosApi'
import { ETIQUETA_ROL, type Rol, type UsuarioCrearRequest, type UsuarioResponse } from '../types/usuario.types'

interface Props {
  abierto: boolean
  usuario: UsuarioResponse | null
  areas: AreaResponse[]
  onCerrar: () => void
  onGuardado: (mensaje: string) => void
}

type Campos = Partial<UsuarioCrearRequest>

const opcionesRol = (['USUARIO', 'ADMINISTRADOR'] as Rol[]).map((rol) => ({ value: rol, label: ETIQUETA_ROL[rol] }))

export default function UsuarioFormModal({ abierto, usuario, areas, onCerrar, onGuardado }: Props) {
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const editando = usuario !== null

  const valoresIniciales: Campos = editando
    ? { nombres: usuario.nombres, apellidos: usuario.apellidos, areaId: usuario.area.id, rol: usuario.rol }
    : { rol: 'USUARIO' }

  async function guardar(valores: Campos) {
    setGuardando(true)
    setError(null)
    try {
      if (editando) {
        const { nombres, apellidos, areaId, rol } = valores as UsuarioCrearRequest
        await editarUsuario(usuario.id, { nombres, apellidos, areaId, rol })
        onGuardado('Cuenta actualizada')
      } else {
        await registrarUsuario(valores as UsuarioCrearRequest)
        onGuardado('Cuenta registrada')
      }
    } catch (e) {
      setError(mensajeDeError(e))
    } finally {
      setGuardando(false)
    }
  }

  const obligatorio = (mensaje: string) => ({ required: true, whitespace: true, message: mensaje })

  return (
    <Modal
      open={abierto}
      width={560}
      title={editando ? 'Editar cuenta' : 'Nueva cuenta'}
      okText={editando ? 'Guardar cambios' : 'Registrar cuenta'}
      cancelText="Cancelar"
      onCancel={onCerrar}
      afterClose={() => setError(null)}
      okButtonProps={{ htmlType: 'submit', loading: guardando }}
      destroyOnHidden
      modalRender={(contenido) => (
        <Form<Campos>
          layout="vertical"
          requiredMark={false}
          initialValues={valoresIniciales}
          onFinish={guardar}
        >
          {contenido}
        </Form>
      )}
    >
      <AlertaFormulario mensaje={error} />
      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            label="Nombres"
            name="nombres"
            rules={[obligatorio('Los nombres son obligatorios'), { max: 100, message: 'Máximo 100 caracteres' }]}
          >
            <Input placeholder="Ej.: Rosa" autoFocus />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            label="Apellidos"
            name="apellidos"
            rules={[obligatorio('Los apellidos son obligatorios'), { max: 100, message: 'Máximo 100 caracteres' }]}
          >
            <Input placeholder="Ej.: Castillo Díaz" />
          </Form.Item>
        </Col>
        <Col xs={24} sm={editando ? 24 : 12}>
          <Form.Item label="Área" name="areaId" rules={[{ required: true, message: 'El área es obligatoria' }]}>
            <Select
              placeholder="Selecciona un área"
              options={areas.map((a) => ({ value: a.id, label: a.nombre }))}
              showSearch={{ optionFilterProp: 'label' }}
              notFoundContent="Sin coincidencias"
            />
          </Form.Item>
        </Col>
        {!editando && (
          <Col xs={24} sm={12}>
            <Form.Item
              label="Nombre de usuario"
              name="username"
              rules={[obligatorio('El nombre de usuario es obligatorio'), { max: 50, message: 'Máximo 50 caracteres' }]}
            >
              <Input placeholder="Ej.: rcastillo" autoComplete="off" />
            </Form.Item>
          </Col>
        )}
      </Row>

      {!editando && (
        <Form.Item
          label="Contraseña inicial"
          name="password"
          rules={[
            { required: true, message: 'La contraseña inicial es obligatoria' },
            { min: 8, max: 72, message: 'La contraseña debe tener entre 8 y 72 caracteres' },
          ]}
        >
          <Input.Password placeholder="Mínimo 8 caracteres" autoComplete="new-password" />
        </Form.Item>
      )}

      <Form.Item label="Rol" name="rol" rules={[{ required: true, message: 'El rol es obligatorio' }]}>
        <Radio.Group options={opcionesRol} />
      </Form.Item>
    </Modal>
  )
}
