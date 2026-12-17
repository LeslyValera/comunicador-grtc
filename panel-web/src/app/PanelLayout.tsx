import { Avatar, Button, Layout, Menu, Tooltip, Typography } from 'antd'
import type { ComponentType, CSSProperties } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  IconoAreas,
  IconoConectados,
  IconoCuentas,
  IconoIngresos,
  IconoRadio,
  IconoResumen,
  IconoSalir,
} from '../shared/components/Iconos'
import { useAuth } from '../features/auth/context/AuthContext'
import PiePagina from '../shared/components/PiePagina'
import estilos from './PanelLayout.module.css'

interface Opcion {
  key: string
  Icono: ComponentType<{ style?: CSSProperties }>
  label: string
}

const ICONO_SELECCIONADO: CSSProperties = { color: 'var(--color-ambar)' }

const opciones: Opcion[] = [
  { key: '/resumen', Icono: IconoResumen, label: 'Resumen' },
  { key: '/cuentas', Icono: IconoCuentas, label: 'Cuentas' },
  { key: '/areas', Icono: IconoAreas, label: 'Áreas' },
  { key: '/canales', Icono: IconoRadio, label: 'Canales' },
  { key: '/conectados', Icono: IconoConectados, label: 'Conectados' },
  { key: '/ingresos', Icono: IconoIngresos, label: 'Registro de ingresos' },
]

function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('')
}

export default function PanelLayout() {
  const { sesion, cerrarSesion } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const seleccionada = opciones.find((opcion) => pathname.startsWith(opcion.key))?.key

  const items = opciones.map(({ key, Icono, label }) => ({
    key,
    label,
    icon: <Icono style={key === seleccionada ? ICONO_SELECCIONADO : undefined} />,
  }))

  return (
    <Layout className={estilos.layout}>
      <Layout.Sider width={248} className={estilos.sider}>
        <div className={estilos.siderContenido}>
          <div className={estilos.marca}>
            <div className={estilos.marcaIcono}>
              <IconoRadio tamano={22} />
            </div>
            <div className={estilos.marcaTexto}>
              <div className={estilos.marcaNombre}>GRTC Radio</div>
              <div className={estilos.marcaDetalle}>Panel de administración</div>
            </div>
          </div>

          <Menu
            theme="dark"
            mode="inline"
            items={items}
            selectedKeys={seleccionada ? [seleccionada] : []}
            onClick={({ key }) => navigate(key)}
            className={estilos.menu}
          />

          <div className={estilos.usuario}>
            <Avatar className={estilos.usuarioAvatar}>
              {iniciales(sesion?.nombres ?? '')}
            </Avatar>
            <div className={estilos.usuarioDatos}>
              <Typography.Text ellipsis className={estilos.usuarioNombre}>
                {sesion?.nombres}
              </Typography.Text>
              <span className={estilos.usuarioRol}>Administrador</span>
            </div>
            <Tooltip title="Cerrar sesión">
              <Button
                type="text"
                aria-label="Cerrar sesión"
                icon={<IconoSalir />}
                onClick={cerrarSesion}
                styles={{ root: { color: 'var(--color-blanco-boton)' } }}
              />
            </Tooltip>
          </div>
        </div>
      </Layout.Sider>

      <Layout className={estilos.principal}>
        <Layout.Content className={estilos.contenido}>
          <Outlet />
        </Layout.Content>
        <PiePagina />
      </Layout>
    </Layout>
  )
}
