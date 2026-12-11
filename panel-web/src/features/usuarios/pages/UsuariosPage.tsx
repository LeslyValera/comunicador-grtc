import { App, Button, Col, Input, Select } from 'antd'
import { useCallback, useEffect, useRef, useState } from 'react'
import { avisarError } from '../../../shared/api/httpClient'
import EncabezadoPagina from '../../../shared/components/EncabezadoPagina'
import { IconoMas } from '../../../shared/components/Iconos'
import TarjetaFiltros from '../../../shared/components/TarjetaFiltros'
import TarjetaTabla from '../../../shared/components/TarjetaTabla'
import { listarAreas } from '../../areas/api/areasApi'
import type { AreaResponse } from '../../areas/types/area.types'
import { buscarUsuarios } from '../api/usuariosApi'
import RestablecerPasswordModal from '../components/RestablecerPasswordModal'
import UsuarioFormModal from '../components/UsuarioFormModal'
import UsuariosTable from '../components/UsuariosTable'
import { ETIQUETA_ESTADO, ETIQUETA_ROL, type EstadoUsuario, type Rol, type UsuarioResponse } from '../types/usuario.types'

const TAMANIO_PAGINA = 20

interface Filtros {
  texto?: string
  areaId?: number
  rol?: Rol
  estado?: EstadoUsuario
}

export default function UsuariosPage() {
  const { message } = App.useApp()
  const [usuarios, setUsuarios] = useState<UsuarioResponse[]>([])
  const [areas, setAreas] = useState<AreaResponse[]>([])
  const [cargando, setCargando] = useState(true)
  const [total, setTotal] = useState(0)
  const [paginaActual, setPaginaActual] = useState(1)
  const [filtros, setFiltros] = useState<Filtros>({})
  const [modalFormAbierto, setModalFormAbierto] = useState(false)
  const [usuarioEditado, setUsuarioEditado] = useState<UsuarioResponse | null>(null)
  const [modalPasswordAbierto, setModalPasswordAbierto] = useState(false)
  const [usuarioPassword, setUsuarioPassword] = useState<UsuarioResponse | null>(null)
  const textoRef = useRef<string>('')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const cargar = useCallback(
    (params: Filtros, pagina: number) =>
      buscarUsuarios({
        texto: params.texto?.trim() || undefined,
        areaId: params.areaId,
        rol: params.rol,
        estado: params.estado,
        page: pagina - 1,
        size: TAMANIO_PAGINA,
      })
        .then((respuesta) => {
          setUsuarios(respuesta.contenido)
          setTotal(respuesta.total)
        })
        .catch((e) => avisarError(message, e))
        .finally(() => setCargando(false)),
    [message],
  )

  useEffect(() => {
    listarAreas()
      .then(setAreas)
      .catch((e) => avisarError(message, e))
  }, [message])

  useEffect(() => {
    cargar(filtros, paginaActual)
  }, [cargar, filtros, paginaActual])

  function alCambiarTexto(e: React.ChangeEvent<HTMLInputElement>) {
    textoRef.current = e.target.value
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      aplicarFiltros((prev) => ({ ...prev, texto: textoRef.current || undefined }))
    }, 350)
  }

  function aplicarFiltros(actualizar: (prev: Filtros) => Filtros) {
    setCargando(true)
    setPaginaActual(1)
    setFiltros(actualizar)
  }

  function cambiarPagina(pagina: number) {
    setCargando(true)
    setPaginaActual(pagina)
  }

  function recargar() {
    setCargando(true)
    cargar(filtros, paginaActual)
  }

  function alCambiarArea(valor: number | undefined) {
    aplicarFiltros((prev) => ({ ...prev, areaId: valor }))
  }

  function alCambiarRol(valor: Rol | undefined) {
    aplicarFiltros((prev) => ({ ...prev, rol: valor }))
  }

  function alCambiarEstado(valor: EstadoUsuario | undefined) {
    aplicarFiltros((prev) => ({ ...prev, estado: valor }))
  }

  function limpiarFiltros() {
    textoRef.current = ''
    aplicarFiltros(() => ({}))
  }

  function abrirEditar(usuario: UsuarioResponse | null) {
    setUsuarioEditado(usuario)
    setModalFormAbierto(true)
  }

  function abrirRestablecerPassword(usuario: UsuarioResponse) {
    setUsuarioPassword(usuario)
    setModalPasswordAbierto(true)
  }

  function alGuardarForm(msg: string) {
    setModalFormAbierto(false)
    message.success(msg)
    recargar()
  }

  function alGuardarPassword() {
    setModalPasswordAbierto(false)
    message.success('Contraseña restablecida')
    recargar()
  }

  const opcionesRol = (['USUARIO', 'ADMINISTRADOR'] as Rol[]).map((r) => ({
    value: r,
    label: ETIQUETA_ROL[r],
  }))

  const opcionesEstado = (['ACTIVO', 'BLOQUEADO'] as EstadoUsuario[]).map((e) => ({
    value: e,
    label: ETIQUETA_ESTADO[e],
  }))

  return (
    <>
      <EncabezadoPagina
        titulo="Cuentas"
        subtitulo="Cuentas del personal autorizado para usar el sistema"
        accion={
          <Button type="primary" size="large" icon={<IconoMas />} onClick={() => abrirEditar(null)}>
            Nueva cuenta
          </Button>
        }
      />

      <TarjetaFiltros>
        <Col xs={24} md={7}>
          <Input
            placeholder="Buscar por nombre o usuario"
            defaultValue={filtros.texto ?? ''}
            onChange={alCambiarTexto}
            allowClear
          />
        </Col>
        <Col xs={24} md={6}>
          <Select
            placeholder="Todas las áreas"
            options={areas.map((a) => ({ value: a.id, label: a.nombre }))}
            showSearch={{ optionFilterProp: 'label' }}
            allowClear
            style={{ width: '100%' }}
            value={filtros.areaId}
            onChange={alCambiarArea}
          />
        </Col>
        <Col xs={24} md={4}>
          <Select
            placeholder="Rol"
            options={opcionesRol}
            allowClear
            style={{ width: '100%' }}
            value={filtros.rol}
            onChange={alCambiarRol}
          />
        </Col>
        <Col xs={24} md={4}>
          <Select
            placeholder="Estado"
            options={opcionesEstado}
            allowClear
            style={{ width: '100%' }}
            value={filtros.estado}
            onChange={alCambiarEstado}
          />
        </Col>
        <Col xs={24} md={3}>
          <Button onClick={limpiarFiltros} block>
            Limpiar
          </Button>
        </Col>
      </TarjetaFiltros>

      <TarjetaTabla>
        <UsuariosTable
          usuarios={usuarios}
          cargando={cargando}
          total={total}
          paginaActual={paginaActual}
          tamanioPagina={TAMANIO_PAGINA}
          onEditar={abrirEditar}
          onRestablecerPassword={abrirRestablecerPassword}
          onCambiarPagina={cambiarPagina}
          onRecargar={recargar}
        />
      </TarjetaTabla>

      <UsuarioFormModal
        abierto={modalFormAbierto}
        usuario={usuarioEditado}
        areas={areas}
        onCerrar={() => setModalFormAbierto(false)}
        onGuardado={alGuardarForm}
      />

      <RestablecerPasswordModal
        abierto={modalPasswordAbierto}
        usuario={usuarioPassword}
        onCerrar={() => setModalPasswordAbierto(false)}
        onGuardado={alGuardarPassword}
      />
    </>
  )
}
