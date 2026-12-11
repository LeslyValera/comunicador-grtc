import { App, Badge, Card, Col, Flex, Row, Statistic, Table, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { type ReactNode, useCallback, useEffect, useState } from 'react'
import { avisarError } from '../../../shared/api/httpClient'
import EncabezadoPagina from '../../../shared/components/EncabezadoPagina'
import { IconoConectados, IconoCuentas, IconoRadio } from '../../../shared/components/Iconos'
import PersonaConAvatar from '../../../shared/components/PersonaConAvatar'
import TarjetaTabla from '../../../shared/components/TarjetaTabla'
import { listarConectados } from '../../conectados/api/conectadosApi'
import { ESTADO_VOZ, type UsuarioConectadoResponse } from '../../conectados/types/conectado.types'
import { obtenerResumen } from '../api/resumenApi'
import type { ResumenResponse } from '../types/resumen.types'
import estilos from './ResumenPage.module.css'

const columnasMiembros: ColumnsType<UsuarioConectadoResponse> = [
  {
    title: 'Usuario',
    key: 'usuario',
    render: (_, u) => (
      <PersonaConAvatar nombres={u.nombres} apellidos={u.apellidos} detalle={`@${u.username}`} />
    ),
  },
  { title: 'Área', dataIndex: 'area', key: 'area' },
  {
    title: 'Estado',
    dataIndex: 'estadoVoz',
    key: 'estadoVoz',
    render: (_, u) => (
      <Tag color={ESTADO_VOZ[u.estadoVoz].color}>{ESTADO_VOZ[u.estadoVoz].texto}</Tag>
    ),
    width: 130,
  },
  {
    title: 'Conectado desde',
    dataIndex: 'conectadoDesde',
    key: 'conectadoDesde',
    render: (v: string | null) =>
      v ? new Intl.DateTimeFormat('es-PE', { timeStyle: 'short', dateStyle: 'short' }).format(new Date(v)) : '—',
    width: 160,
  },
]

interface PropsIndicador {
  cargando: boolean
  icono: ReactNode
  claseIcono: string
  titulo: string
  valor: number | undefined
  children: ReactNode
}

function Indicador({ cargando, icono, claseIcono, titulo, valor, children }: PropsIndicador) {
  return (
    <Card loading={cargando} className={estilos.indicador}>
      <div className={estilos.cabecera}>
        <div className={`${estilos.icono} ${claseIcono}`}>{icono}</div>
        <span className={estilos.titulo}>{titulo}</span>
      </div>
      <Statistic value={valor ?? 0} styles={{ content: { fontSize: 36, fontWeight: 700 } }} />
      <div className={estilos.desglose}>{children}</div>
    </Card>
  )
}

export default function ResumenPage() {
  const { message } = App.useApp()
  const [resumen, setResumen] = useState<ResumenResponse | null>(null)
  const [cargandoResumen, setCargandoResumen] = useState(true)
  const [conectados, setConectados] = useState<UsuarioConectadoResponse[]>([])
  const [cargandoConectados, setCargandoConectados] = useState(true)
  const cargarResumen = useCallback(
    () =>
      obtenerResumen()
        .then(setResumen)
        .catch((e) => avisarError(message, e))
        .finally(() => setCargandoResumen(false)),
    [message],
  )

  const cargarConectados = useCallback(
    () =>
      listarConectados()
        .then(setConectados)
        .catch(() => undefined)
        .finally(() => setCargandoConectados(false)),
    [],
  )

  useEffect(() => {
    cargarResumen()
    cargarConectados()
    const intervalo = setInterval(cargarConectados, 5000)
    return () => clearInterval(intervalo)
  }, [cargarResumen, cargarConectados])

  return (
    <>
      <EncabezadoPagina
        titulo="Resumen"
        subtitulo="Estado actual del sistema"
      />

      <Row gutter={[24, 24]}>
        <Col xs={24} md={12} xl={8}>
          <Indicador
            cargando={cargandoResumen}
            icono={<IconoCuentas tamano={22} />}
            claseIcono={estilos.iconoCuentas}
            titulo="Cuentas registradas"
            valor={resumen?.totalCuentas}
          >
            <span className={estilos.activas}>● {resumen?.cuentasActivas ?? 0} activas</span>
            <span className={estilos.bloqueadas}>● {resumen?.cuentasBloqueadas ?? 0} bloqueadas</span>
          </Indicador>
        </Col>

        <Col xs={24} md={12} xl={8}>
          <Indicador
            cargando={cargandoResumen}
            icono={<IconoConectados tamano={22} />}
            claseIcono={estilos.iconoConectados}
            titulo="Usuarios conectados"
            valor={resumen?.usuariosConectados}
          >
            <span className={estilos.info}>En la aplicación ahora mismo</span>
          </Indicador>
        </Col>

        <Col xs={24} md={12} xl={8}>
          <Indicador
            cargando={cargandoResumen}
            icono={<IconoRadio tamano={22} />}
            claseIcono={estilos.iconoCanales}
            titulo="Canales activos"
            valor={resumen?.canalesActivos}
          >
            <span className={estilos.info}>Canales disponibles para uso</span>
          </Indicador>
        </Col>

        <Col xs={24}>
          <TarjetaTabla
            title={
              <Flex align="center" gap={10}>
                <span>Usuarios conectados</span>
                <Badge
                  status="processing"
                  text={<span className={estilos.tiempoReal}>En tiempo real</span>}
                />
              </Flex>
            }
          >
            <Table<UsuarioConectadoResponse>
              rowKey="usuarioId"
              columns={columnasMiembros}
              dataSource={conectados}
              loading={cargandoConectados}
              pagination={false}
              locale={{ emptyText: 'No hay usuarios conectados' }}
              size="middle"
            />
          </TarjetaTabla>
        </Col>
      </Row>
    </>
  )
}
