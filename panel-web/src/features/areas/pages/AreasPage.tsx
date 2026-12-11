import { App, Button } from 'antd'
import { useCallback, useEffect, useState } from 'react'
import { avisarError } from '../../../shared/api/httpClient'
import EncabezadoPagina from '../../../shared/components/EncabezadoPagina'
import { IconoMas } from '../../../shared/components/Iconos'
import TarjetaTabla from '../../../shared/components/TarjetaTabla'
import { listarAreas } from '../api/areasApi'
import AreaFormModal from '../components/AreaFormModal'
import AreasTable from '../components/AreasTable'
import type { AreaResponse } from '../types/area.types'
import estilos from './AreasPage.module.css'

export default function AreasPage() {
  const { message } = App.useApp()
  const [areas, setAreas] = useState<AreaResponse[]>([])
  const [cargando, setCargando] = useState(true)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [areaEditada, setAreaEditada] = useState<AreaResponse | null>(null)

  const cargar = useCallback(
    () =>
      listarAreas()
        .then(setAreas)
        .catch((e) => avisarError(message, e))
        .finally(() => setCargando(false)),
    [message],
  )

  useEffect(() => {
    cargar()
  }, [cargar])

  function recargar() {
    setCargando(true)
    cargar()
  }

  function abrirModal(area: AreaResponse | null) {
    setAreaEditada(area)
    setModalAbierto(true)
  }

  function alGuardar(mensaje: string) {
    setModalAbierto(false)
    message.success(mensaje)
    recargar()
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Áreas"
        subtitulo="Áreas de la institución a las que pertenece cada cuenta"
        accion={
          <Button type="primary" size="large" icon={<IconoMas />} onClick={() => abrirModal(null)}>
            Nueva área
          </Button>
        }
      />

      <TarjetaTabla className={estilos.tarjeta}>
        <AreasTable areas={areas} cargando={cargando} onEditar={abrirModal} />
      </TarjetaTabla>

      <AreaFormModal
        abierto={modalAbierto}
        area={areaEditada}
        onCerrar={() => setModalAbierto(false)}
        onGuardado={alGuardar}
      />
    </>
  )
}
