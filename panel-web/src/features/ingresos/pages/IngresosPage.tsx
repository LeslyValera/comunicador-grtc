import { App, Button, Col, DatePicker, Input, Space, Table, Tag } from 'antd'
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table'
import dayjs from 'dayjs'
import { useCallback, useEffect, useState } from 'react'
import { avisarError } from '../../../shared/api/httpClient'
import EncabezadoPagina from '../../../shared/components/EncabezadoPagina'
import PersonaConAvatar from '../../../shared/components/PersonaConAvatar'
import TarjetaFiltros from '../../../shared/components/TarjetaFiltros'
import TarjetaTabla from '../../../shared/components/TarjetaTabla'
import { listarIngresos } from '../api/ingresosApi'
import type { FiltrosIngresos, RegistroIngresoResponse } from '../types/ingreso.types'
import { ETIQUETA_RESULTADO } from '../types/ingreso.types'
import estilos from './IngresosPage.module.css'

const TAMANIO_PAGINA = 20

const FECHA_ISO = (d: dayjs.Dayjs) => d.format('YYYY-MM-DD')

const formatoFecha = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit', month: '2-digit', year: 'numeric',
})

const formatoHora = new Intl.DateTimeFormat('es-PE', {
  hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
})

function parsearFecha(iso: string) {
  try {
    const d = new Date(iso)
    return { fecha: formatoFecha.format(d), hora: formatoHora.format(d) }
  } catch {
    return { fecha: iso, hora: '' }
  }
}

export default function IngresosPage() {
  const { message } = App.useApp()
  const [registros, setRegistros] = useState<RegistroIngresoResponse[]>([])
  const [cargando, setCargando] = useState(true)
  const [total, setTotal] = useState(0)
  const [paginaActual, setPaginaActual] = useState(1)
  const [desde, setDesde] = useState<dayjs.Dayjs>(() => dayjs().subtract(6, 'day'))
  const [hasta, setHasta] = useState<dayjs.Dayjs>(() => dayjs())
  const [usuario, setUsuario] = useState('')
  const [filtros, setFiltros] = useState<FiltrosIngresos>(() => ({
    desde: FECHA_ISO(dayjs().subtract(6, 'day')),
    hasta: FECHA_ISO(dayjs()),
  }))

  const cargar = useCallback(
    (params: FiltrosIngresos, pagina: number) =>
      listarIngresos({ ...params, page: pagina - 1, size: TAMANIO_PAGINA })
        .then((respuesta) => {
          setRegistros(respuesta.contenido)
          setTotal(respuesta.total)
        })
        .catch((e) => avisarError(message, e))
        .finally(() => setCargando(false)),
    [message],
  )

  useEffect(() => {
    cargar(filtros, paginaActual)
  }, [cargar, filtros, paginaActual])

  function buscar() {
    const nuevos: FiltrosIngresos = {
      desde: FECHA_ISO(desde),
      hasta: FECHA_ISO(hasta),
    }
    if (usuario.trim()) nuevos.usuario = usuario.trim()
    setCargando(true)
    setPaginaActual(1)
    setFiltros(nuevos)
  }

  function limpiar() {
    const d = dayjs().subtract(6, 'day')
    const h = dayjs()
    setDesde(d)
    setHasta(h)
    setUsuario('')
    setCargando(true)
    setPaginaActual(1)
    setFiltros({ desde: FECHA_ISO(d), hasta: FECHA_ISO(h) })
  }

  function alCambiarPagina(config: TablePaginationConfig) {
    setCargando(true)
    setPaginaActual(config.current ?? 1)
  }

  const columnas: ColumnsType<RegistroIngresoResponse> = [
    {
      title: 'Fecha',
      key: 'fecha',
      render: (_, r) => parsearFecha(r.fechaHora).fecha,
      width: 110,
    },
    {
      title: 'Hora',
      key: 'hora',
      render: (_, r) => (
        <span className={estilos.hora}>{parsearFecha(r.fechaHora).hora}</span>
      ),
      width: 100,
    },
    {
      title: 'Usuario',
      key: 'usuario',
      render: (_, r) => <PersonaConAvatar nombres={r.usernameTentado} />,
    },
    {
      title: 'Origen',
      dataIndex: 'origen',
      render: (_, r) =>
        r.origen === 'PANEL' ? 'Panel web' : r.origen === 'APP' ? 'Aplicación' :
          <span className={estilos.sinDato}>—</span>,
      width: 110,
    },
    {
      title: 'Resultado',
      dataIndex: 'resultado',
      render: (_, r) => (
        <Tag color={r.resultado === 'EXITOSO' ? 'success' : 'error'}>
          {ETIQUETA_RESULTADO[r.resultado] ?? r.resultado}
        </Tag>
      ),
      width: 180,
    },
  ]

  return (
    <>
      <EncabezadoPagina
        titulo="Registro de ingresos"
        subtitulo="Historial de intentos de acceso al sistema"
      />

      <TarjetaFiltros>
        <Col xs={24} md={4}>
          <DatePicker
            placeholder="Desde"
            format="DD/MM/YYYY"
            value={desde}
            onChange={(d) => d && setDesde(d)}
            disabledDate={(d) => d.isAfter(hasta)}
            style={{ width: '100%' }}
            allowClear={false}
          />
        </Col>
        <Col xs={24} md={4}>
          <DatePicker
            placeholder="Hasta"
            format="DD/MM/YYYY"
            value={hasta}
            onChange={(d) => d && setHasta(d)}
            disabledDate={(d) => d.isBefore(desde) || d.isAfter(dayjs())}
            style={{ width: '100%' }}
            allowClear={false}
          />
        </Col>
        <Col xs={24} md={6}>
          <Input
            placeholder="Buscar usuario"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            onPressEnter={buscar}
            allowClear
          />
        </Col>
        <Col xs={24} md={6}>
          <Space>
            <Button type="primary" onClick={buscar}>
              Buscar
            </Button>
            <Button onClick={limpiar}>Limpiar</Button>
          </Space>
        </Col>
      </TarjetaFiltros>

      <TarjetaTabla>
        <Table<RegistroIngresoResponse>
          rowKey="id"
          columns={columnas}
          dataSource={registros}
          loading={cargando}
          onChange={alCambiarPagina}
          pagination={{
            current: paginaActual,
            pageSize: TAMANIO_PAGINA,
            total,
            showSizeChanger: false,
            showTotal: (t, [d, h]) => `Mostrando ${d}–${h} de ${t} registros`,
          }}
          locale={{ emptyText: 'No hay registros para los filtros seleccionados' }}
        />
      </TarjetaTabla>
    </>
  )
}
