import { Form, Input, Modal } from 'antd'
import { useState } from 'react'
import AlertaFormulario from '../../../shared/components/AlertaFormulario'
import { mensajeDeError } from '../../../shared/api/httpClient'
import { crearCanal, editarCanal } from '../api/canalesApi'
import type { CanalRequest, CanalResponse } from '../types/canal.types'

interface Props {
  abierto: boolean
  canal: CanalResponse | null
  onCerrar: () => void
  onGuardado: (mensaje: string) => void
}

export default function CanalFormModal({ abierto, canal, onCerrar, onGuardado }: Props) {
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const editando = canal !== null

  async function guardar(valores: CanalRequest) {
    setGuardando(true)
    setError(null)
    try {
      if (editando) {
        await editarCanal(canal.id, valores)
        onGuardado('Canal actualizado')
      } else {
        await crearCanal(valores)
        onGuardado('Canal creado')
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
      title={editando ? 'Editar canal' : 'Nuevo canal'}
      okText={editando ? 'Guardar cambios' : 'Crear canal'}
      cancelText="Cancelar"
      onCancel={onCerrar}
      afterClose={() => setError(null)}
      okButtonProps={{ htmlType: 'submit', loading: guardando }}
      destroyOnHidden
      modalRender={(contenido) => (
        <Form<CanalRequest>
          layout="vertical"
          requiredMark={false}
          initialValues={{ nombre: canal?.nombre ?? '', descripcion: canal?.descripcion ?? '' }}
          onFinish={guardar}
        >
          {contenido}
        </Form>
      )}
    >
      <AlertaFormulario mensaje={error} />
      <Form.Item
        label="Nombre del canal"
        name="nombre"
        rules={[
          { required: true, whitespace: true, message: 'El nombre es obligatorio' },
          { max: 100, message: 'El nombre no puede tener más de 100 caracteres' },
        ]}
      >
        <Input placeholder="Ej.: Fiscalización" autoFocus />
      </Form.Item>
      <Form.Item
        label="Descripción"
        name="descripcion"
        rules={[{ max: 255, message: 'La descripción no puede tener más de 255 caracteres' }]}
      >
        <Input.TextArea placeholder="Describe para qué se usa el canal" rows={3} />
      </Form.Item>
    </Modal>
  )
}
