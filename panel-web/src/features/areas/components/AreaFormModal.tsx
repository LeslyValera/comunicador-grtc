import { Form, Input, Modal } from 'antd'
import { useState } from 'react'
import AlertaFormulario from '../../../shared/components/AlertaFormulario'
import { mensajeDeError } from '../../../shared/api/httpClient'
import { editarArea, registrarArea } from '../api/areasApi'
import type { AreaRequest, AreaResponse } from '../types/area.types'

interface Props {
  abierto: boolean
  area: AreaResponse | null
  onCerrar: () => void
  onGuardado: (mensaje: string) => void
}

export default function AreaFormModal({ abierto, area, onCerrar, onGuardado }: Props) {
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const editando = area !== null

  async function guardar(valores: AreaRequest) {
    setGuardando(true)
    setError(null)
    try {
      if (editando) {
        await editarArea(area.id, valores)
        onGuardado('Área actualizada')
      } else {
        await registrarArea(valores)
        onGuardado('Área registrada')
      }
    } catch (e) {
      setError(mensajeDeError(e))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Modal
      open={abierto}
      title={editando ? 'Editar área' : 'Nueva área'}
      okText={editando ? 'Guardar cambios' : 'Registrar área'}
      cancelText="Cancelar"
      onCancel={onCerrar}
      afterClose={() => setError(null)}
      okButtonProps={{ htmlType: 'submit', loading: guardando }}
      destroyOnHidden
      modalRender={(contenido) => (
        <Form<AreaRequest>
          layout="vertical"
          requiredMark={false}
          initialValues={{ nombre: area?.nombre ?? '' }}
          onFinish={guardar}
        >
          {contenido}
        </Form>
      )}
    >
      <AlertaFormulario mensaje={error} />
      <Form.Item
        label="Nombre del área"
        name="nombre"
        rules={[
          { required: true, whitespace: true, message: 'El nombre es obligatorio' },
          { max: 100, message: 'El nombre no puede tener más de 100 caracteres' },
        ]}
      >
        <Input placeholder="Ej.: Fiscalización" autoFocus />
      </Form.Item>
    </Modal>
  )
}
