import { App, Table, Tag, Typography } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { useCallback, useEffect, useState } from 'react'
import { avisarError } from '../../../shared/api/httpClient'
import EncabezadoPagina from '../../../shared/components/EncabezadoPagina'
import PersonaConAvatar from '../../../shared/components/PersonaConAvatar'
import { listarConectados } from '../api/conectadosApi'
import { ESTADO_VOZ, type UsuarioConectadoResponse } from '../types/conectado.types'
import estilos from './ConectadosPage.module.css'

const INTERVALO_MS = 5000

const formatoFechaHora = new Intl.DateTimeFormat('es-PE', {
  dateStyle: 'short',
  timeStyle: 'medium',
})

function formatearFecha(iso: string): string {
  try {
    return formatoFechaHora.format(new Date(iso))
  } catch {
    return iso
  }
}

export default function ConectadosPage() {
  const { message } = App.useApp()
  const [conectados, setConectados] = useState<UsuarioConectadoResponse[]>([])
  const [cargando, setCargando] = useState(true)
  const [ultimaActualizacion, setUltimaActualizacion] = useState<Date | null>(null)
  const cargar = useCallback(
    () =>
      listarConectados()
        .then((lista) => {
          setConectados(lista)
          setUltimaActualizacion(new Date())
        })
        .catch((e) => avisarError(message, e))
        .finally(() => setCargando(false)),
    [message],
  )

  useEffect(() => {
    cargar()
    const intervalo = setInterval(cargar, INTERVALO_MS)
    return () => clearInterval(intervalo)
  }, [cargar])

  const columnas: ColumnsType<UsuarioConectadoResponse> = [
    {
      title: 'Usuario',
      key: 'usuario',
      render: (_, u) => (
        <PersonaConAvatar nombres={u.nombres} apellidos={u.apellidos} detalle={`@${u.username}`} />
      ),
    },
    { title: 'Área', dataIndex: 'area' },
    {
      title: 'Estado',
      dataIndex: 'estadoVoz',
      render: (_, u) => (
        <Tag color={ESTADO_VOZ[u.estadoVoz].color}>● {ESTADO_VOZ[u.estadoVoz].texto}</Tag>
      ),
    },
    {
      title: 'Dispositivo',
      dataIndex: 'dispositivo',
      render: (_, u) => u.dispositivo ?? <span className={estilos.sinDato}>Desconocido</span>,
      ellipsis: true,
    },
    {
      title: 'Conectado desde',
      dataIndex: 'conectadoDesde',
      render: (_, u) => (u.conectadoDesde ? formatearFecha(u.conectadoDesde) : '—'),
    },
  ]

  return (
    <>
      <EncabezadoPagina
        titulo="Usuarios conectados"
        subtitulo={
          ultimaActualizacion
            ? `Actualizado: ${formatoFechaHora.format(ultimaActualizacion)} · se refresca cada 5 s`
            : 'Cargando...'
        }
      />

      <Table<UsuarioConectadoResponse>
        rowKey="usuarioId"
        columns={columnas}
        dataSource={conectados}
        loading={cargando}
        pagination={false}
        locale={{
          emptyText: (
            <div className={estilos.tablaVacia}>
              <Typography.Text type="secondary">No hay usuarios conectados</Typography.Text>
            </div>
          ),
        }}
      />
    </>
  )
}
