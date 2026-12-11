import { App, Button, Popconfirm, Space, Table, Tag, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { avisarError } from '../../../shared/api/httpClient'
import { IconoBloquear, IconoDesbloquear, IconoEditar, IconoLlave } from '../../../shared/components/Iconos'
import PersonaConAvatar from '../../../shared/components/PersonaConAvatar'
import { bloquearUsuario, desbloquearUsuario } from '../api/usuariosApi'
import { ETIQUETA_ESTADO, ETIQUETA_ROL, type UsuarioResponse } from '../types/usuario.types'

interface Props {
  usuarios: UsuarioResponse[]
  cargando: boolean
  total: number
  paginaActual: number
  tamanioPagina: number
  onEditar: (usuario: UsuarioResponse) => void
  onRestablecerPassword: (usuario: UsuarioResponse) => void
  onCambiarPagina: (pagina: number) => void
  onRecargar: () => void
}

export default function UsuariosTable({
  usuarios,
  cargando,
  total,
  paginaActual,
  tamanioPagina,
  onEditar,
  onRestablecerPassword,
  onCambiarPagina,
  onRecargar,
}: Props) {
  const { message } = App.useApp()

  async function bloquear(usuario: UsuarioResponse) {
    try {
      await bloquearUsuario(usuario.id)
      message.success(`Cuenta de ${usuario.nombres} bloqueada`)
      onRecargar()
    } catch (e) {
      avisarError(message, e)
    }
  }

  async function desbloquear(usuario: UsuarioResponse) {
    try {
      await desbloquearUsuario(usuario.id)
      message.success(`Cuenta de ${usuario.nombres} desbloqueada`)
      onRecargar()
    } catch (e) {
      avisarError(message, e)
    }
  }

  const columnas: ColumnsType<UsuarioResponse> = [
    {
      title: 'Nombre',
      key: 'nombre',
      render: (_, u) => (
        <PersonaConAvatar nombres={u.nombres} apellidos={u.apellidos} detalle={`@${u.username}`} />
      ),
    },
    { title: 'Área', key: 'area', render: (_, u) => u.area.nombre },
    {
      title: 'Rol',
      dataIndex: 'rol',
      render: (_, u) => <Tag variant="filled">{ETIQUETA_ROL[u.rol]}</Tag>,
    },
    {
      title: 'Estado',
      dataIndex: 'estado',
      render: (_, u) => (
        <Tag variant="filled" color={u.estado === 'ACTIVO' ? 'success' : 'error'}>
          ● {ETIQUETA_ESTADO[u.estado]}
        </Tag>
      ),
    },
    {
      title: 'Acciones',
      key: 'acciones',
      width: 160,
      render: (_, u) => (
        <Space size={4}>
          <Tooltip title="Editar">
            <Button
              size="small"
              aria-label={`Editar ${u.nombres}`}
              icon={<IconoEditar tamano={15} />}
              onClick={() => onEditar(u)}
            />
          </Tooltip>
          <Tooltip title="Restablecer contraseña">
            <Button
              size="small"
              aria-label={`Restablecer contraseña de ${u.nombres}`}
              icon={<IconoLlave tamano={15} />}
              onClick={() => onRestablecerPassword(u)}
            />
          </Tooltip>
          {u.estado === 'ACTIVO' ? (
            <Popconfirm
              title={`¿Bloquear la cuenta de ${u.nombres} ${u.apellidos}?`}
              description="El usuario no podrá iniciar sesión."
              okText="Bloquear"
              cancelText="Cancelar"
              okButtonProps={{ danger: true }}
              onConfirm={() => bloquear(u)}
            >
              <Tooltip title="Bloquear cuenta">
                <Button
                  size="small"
                  danger
                  aria-label={`Bloquear ${u.nombres}`}
                  icon={<IconoBloquear tamano={15} />}
                />
              </Tooltip>
            </Popconfirm>
          ) : (
            <Popconfirm
              title={`¿Desbloquear la cuenta de ${u.nombres} ${u.apellidos}?`}
              okText="Desbloquear"
              cancelText="Cancelar"
              onConfirm={() => desbloquear(u)}
            >
              <Tooltip title="Desbloquear cuenta">
                <Button
                  size="small"
                  aria-label={`Desbloquear ${u.nombres}`}
                  icon={<IconoDesbloquear tamano={15} />}
                />
              </Tooltip>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ]

  return (
    <Table<UsuarioResponse>
      rowKey="id"
      columns={columnas}
      dataSource={usuarios}
      loading={cargando}
      onChange={(pag) => onCambiarPagina(pag.current ?? 1)}
      pagination={{
        current: paginaActual,
        pageSize: tamanioPagina,
        total,
        showSizeChanger: false,
        showTotal: (t, [desde, hasta]) => `Mostrando ${desde}–${hasta} de ${t} cuentas`,
      }}
      locale={{ emptyText: 'No hay cuentas que coincidan con los filtros' }}
    />
  )
}
