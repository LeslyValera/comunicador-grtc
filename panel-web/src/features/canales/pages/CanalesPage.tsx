import { App, Button, Flex, Popconfirm, Select, Table, Tag, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { useCallback, useEffect, useState } from 'react'
import { avisarError } from '../../../shared/api/httpClient'
import EncabezadoPagina from '../../../shared/components/EncabezadoPagina'
import {
  IconoEditar,
  IconoMas,
  IconoPausa,
  IconoPlay,
  IconoQuitar,
  IconoRadio,
} from '../../../shared/components/Iconos'
import PersonaConAvatar from '../../../shared/components/PersonaConAvatar'
import { listarTodosUsuarios } from '../../usuarios/api/usuariosApi'
import type { UsuarioResponse } from '../../usuarios/types/usuario.types'
import {
  activarCanal,
  asignarMiembros,
  desactivarCanal,
  listarCanales,
  listarMiembros,
  retirarMiembro,
} from '../api/canalesApi'
import CanalFormModal from '../components/CanalFormModal'
import type { CanalResponse, MiembroResponse } from '../types/canal.types'
import estilos from './CanalesPage.module.css'

const formatoFecha = new Intl.DateTimeFormat('es-PE', { dateStyle: 'short', timeStyle: 'short' })

export default function CanalesPage() {
  const { message } = App.useApp()
  const [canales, setCanales] = useState<CanalResponse[]>([])
  const [cargandoCanales, setCargandoCanales] = useState(true)
  const [canalSeleccionado, setCanalSeleccionado] = useState<CanalResponse | null>(null)
  const [miembros, setMiembros] = useState<MiembroResponse[]>([])
  const [cargandoMiembros, setCargandoMiembros] = useState(false)
  const [usuarios, setUsuarios] = useState<UsuarioResponse[]>([])
  const [seleccionados, setSeleccionados] = useState<number[]>([])
  const [asignando, setAsignando] = useState(false)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [canalEditado, setCanalEditado] = useState<CanalResponse | null>(null)

  const cargarCanales = useCallback(
    () =>
      listarCanales()
        .then(setCanales)
        .catch((e) => avisarError(message, e))
        .finally(() => setCargandoCanales(false)),
    [message],
  )

  const cargarMiembros = useCallback(
    async (canalId: number) => {
      setCargandoMiembros(true)
      try {
        setMiembros(await listarMiembros(canalId))
      } catch (e) {
        avisarError(message, e)
      } finally {
        setCargandoMiembros(false)
      }
    },
    [message],
  )

  useEffect(() => {
    cargarCanales()
    listarTodosUsuarios()
      .then((lista) => setUsuarios(lista.filter((u) => u.estado === 'ACTIVO')))
      .catch((e) => avisarError(message, e))
  }, [cargarCanales, message])

  function seleccionarCanal(canal: CanalResponse) {
    setCanalSeleccionado(canal)
    setSeleccionados([])
    cargarMiembros(canal.id)
  }

  async function desactivar(canal: CanalResponse) {
    try {
      await desactivarCanal(canal.id)
      message.success(`Canal "${canal.nombre}" desactivado`)
      const actualizado = { ...canal, activo: false }
      setCanales((prev) => prev.map((c) => (c.id === canal.id ? actualizado : c)))
      if (canalSeleccionado?.id === canal.id) setCanalSeleccionado(actualizado)
    } catch (e) {
      avisarError(message, e)
    }
  }

  async function activar(canal: CanalResponse) {
    try {
      await activarCanal(canal.id)
      message.success(`Canal "${canal.nombre}" activado`)
      const actualizado = { ...canal, activo: true }
      setCanales((prev) => prev.map((c) => (c.id === canal.id ? actualizado : c)))
      if (canalSeleccionado?.id === canal.id) setCanalSeleccionado(actualizado)
    } catch (e) {
      avisarError(message, e)
    }
  }

  async function asignar() {
    if (!canalSeleccionado) return
    setAsignando(true)
    try {
      await asignarMiembros(canalSeleccionado.id, { usuarioIds: seleccionados })
      message.success(seleccionados.length === 1 ? 'Persona asignada' : 'Personas asignadas')
      setSeleccionados([])
      await cargarMiembros(canalSeleccionado.id)
    } catch (e) {
      avisarError(message, e)
    } finally {
      setAsignando(false)
    }
  }

  async function retirar(miembro: MiembroResponse) {
    if (!canalSeleccionado) return
    try {
      await retirarMiembro(canalSeleccionado.id, miembro.usuarioId)
      message.success('Persona retirada del canal')
      await cargarMiembros(canalSeleccionado.id)
    } catch (e) {
      avisarError(message, e)
    }
  }

  function abrirModal(canal: CanalResponse | null) {
    setCanalEditado(canal)
    setModalAbierto(true)
  }

  function alGuardar(msg: string) {
    setModalAbierto(false)
    message.success(msg)
    setCargandoCanales(true)
    cargarCanales()
  }

  const idsMiembros = new Set(miembros.map((m) => m.usuarioId))
  const opciones = usuarios
    .filter((u) => !idsMiembros.has(u.id))
    .map((u) => ({ value: u.id, label: `${u.nombres} ${u.apellidos} · ${u.area.nombre}` }))

  const columnasMiembros: ColumnsType<MiembroResponse> = [
    {
      title: 'Persona',
      key: 'persona',
      render: (_, m) => <PersonaConAvatar nombres={m.nombres} apellidos={m.apellidos} />,
    },
    { title: 'Área', key: 'area', render: (_, m) => m.area.nombre },
    {
      title: 'Asignado',
      dataIndex: 'asignadoEn',
      render: (_, m) => formatoFecha.format(new Date(m.asignadoEn)),
      width: 160,
    },
    {
      title: '',
      key: 'quitar',
      width: 60,
      align: 'center',
      render: (_, m) => (
        <Popconfirm
          title={`¿Retirar a ${m.nombres} ${m.apellidos}?`}
          okText="Retirar"
          cancelText="Cancelar"
          okButtonProps={{ danger: true }}
          onConfirm={() => retirar(m)}
        >
          <Tooltip title="Retirar del canal">
            <Button
              danger
              size="small"
              aria-label={`Retirar a ${m.nombres} ${m.apellidos}`}
              icon={<IconoQuitar tamano={15} />}
            />
          </Tooltip>
        </Popconfirm>
      ),
    },
  ]

  return (
    <>
      <EncabezadoPagina
        titulo="Canales"
        subtitulo="Canales de voz y personas asignadas a cada uno"
        accion={
          <Button type="primary" size="large" icon={<IconoMas />} onClick={() => abrirModal(null)}>
            Nuevo canal
          </Button>
        }
      />

      <div className={estilos.split}>
        <div className={estilos.lista}>
          {cargandoCanales ? (
            <div className={estilos.listaMensaje}>Cargando canales...</div>
          ) : canales.length === 0 ? (
            <div className={estilos.listaMensaje}>No hay canales registrados</div>
          ) : (
            canales.map((canal) => (
              <button
                key={canal.id}
                type="button"
                className={canalSeleccionado?.id === canal.id ? `${estilos.tarjeta} ${estilos.tarjetaActiva}` : estilos.tarjeta}
                onClick={() => seleccionarCanal(canal)}
              >
                <div className={estilos.tarjetaIcono}>
                  <IconoRadio tamano={18} />
                </div>
                <div className={estilos.tarjetaContenido}>
                  <div className={estilos.tarjetaNombre}>{canal.nombre}</div>
                  {canal.descripcion && (
                    <div className={estilos.tarjetaDescripcion}>{canal.descripcion}</div>
                  )}
                </div>
                <Tag color={canal.activo ? 'success' : 'default'} className={estilos.tagEstado}>
                  {canal.activo ? 'Activo' : 'Inactivo'}
                </Tag>
              </button>
            ))
          )}
        </div>

        <div className={estilos.detalle}>
          {canalSeleccionado === null ? (
            <div className={estilos.vacio}>
              <div className={estilos.vacioIcono}>
                <IconoRadio tamano={36} />
              </div>
              <span>Selecciona un canal para ver y gestionar sus miembros</span>
            </div>
          ) : (
            <div className={estilos.detalleContenido}>
              <div className={estilos.cabecera}>
                <div className={estilos.canal}>
                  <div className={estilos.canalIcono}>
                    <IconoRadio tamano={20} />
                  </div>
                  <div>
                    <div className={estilos.canalNombre}>{canalSeleccionado.nombre}</div>
                    {canalSeleccionado.descripcion && (
                      <div className={estilos.canalDescripcion}>
                        {canalSeleccionado.descripcion}
                      </div>
                    )}
                  </div>
                </div>
                <Flex gap={8} align="center">
                  <Tag color={canalSeleccionado.activo ? 'success' : 'default'}>
                    ● {canalSeleccionado.activo ? 'Activo' : 'Inactivo'}
                  </Tag>
                  <Tooltip title="Editar canal">
                    <Button
                      icon={<IconoEditar tamano={15} />}
                      onClick={() => abrirModal(canalSeleccionado)}
                    />
                  </Tooltip>
                  {canalSeleccionado.activo ? (
                    <Popconfirm
                      title={`¿Desactivar "${canalSeleccionado.nombre}"?`}
                      description="Los usuarios no podrán conectarse a este canal."
                      okText="Desactivar"
                      cancelText="Cancelar"
                      okButtonProps={{ danger: true }}
                      onConfirm={() => desactivar(canalSeleccionado)}
                    >
                      <Tooltip title="Desactivar canal">
                        <Button danger icon={<IconoPausa tamano={15} />} />
                      </Tooltip>
                    </Popconfirm>
                  ) : (
                    <Popconfirm
                      title={`¿Activar "${canalSeleccionado.nombre}"?`}
                      okText="Activar"
                      cancelText="Cancelar"
                      onConfirm={() => activar(canalSeleccionado)}
                    >
                      <Tooltip title="Activar canal">
                        <Button icon={<IconoPlay tamano={15} />} />
                      </Tooltip>
                    </Popconfirm>
                  )}
                </Flex>
              </div>

              <section className={estilos.seccion}>
                <h2 className={estilos.subtitulo}>Asignar personas</h2>
                <div className={estilos.asignar}>
                  <Select
                    mode="multiple"
                    className={estilos.selector}
                    placeholder="Busca por nombre o área y selecciona una o más personas"
                    options={opciones}
                    value={seleccionados}
                    onChange={setSeleccionados}
                    showSearch={{ optionFilterProp: 'label' }}
                    notFoundContent="No hay cuentas activas disponibles"
                    maxTagCount="responsive"
                  />
                  <Button
                    type="primary"
                    icon={<IconoMas />}
                    disabled={seleccionados.length === 0}
                    loading={asignando}
                    onClick={asignar}
                  >
                    Asignar{seleccionados.length > 0 ? ` (${seleccionados.length})` : ''}
                  </Button>
                </div>
              </section>

              <section className={estilos.seccion}>
                <h2 className={estilos.subtitulo}>Personas asignadas ({miembros.length})</h2>
                <Table<MiembroResponse>
                  rowKey="usuarioId"
                  columns={columnasMiembros}
                  dataSource={miembros}
                  loading={cargandoMiembros}
                  pagination={{ pageSize: 10, hideOnSinglePage: true }}
                  size="middle"
                  locale={{ emptyText: 'Todavía no hay personas en este canal' }}
                />
              </section>
            </div>
          )}
        </div>
      </div>

      <CanalFormModal
        abierto={modalAbierto}
        canal={canalEditado}
        onCerrar={() => setModalAbierto(false)}
        onGuardado={alGuardar}
      />
    </>
  )
}
