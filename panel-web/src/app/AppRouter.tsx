import { Navigate, Route, Routes } from 'react-router-dom'
import CambiarPasswordPage from '../features/auth/pages/CambiarPasswordPage'
import LoginPage from '../features/auth/pages/LoginPage'
import AreasPage from '../features/areas/pages/AreasPage'
import CanalesPage from '../features/canales/pages/CanalesPage'
import ConectadosPage from '../features/conectados/pages/ConectadosPage'
import IngresosPage from '../features/ingresos/pages/IngresosPage'
import ResumenPage from '../features/resumen/pages/ResumenPage'
import UsuariosPage from '../features/usuarios/pages/UsuariosPage'
import PanelLayout from './PanelLayout'
import RutaProtegida from './RutaProtegida'

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<RutaProtegida />}>
        <Route path="/cambiar-password" element={<CambiarPasswordPage />} />
      </Route>

      <Route element={<RutaProtegida />}>
        <Route element={<PanelLayout />}>
          <Route index element={<Navigate to="/resumen" replace />} />
          <Route path="resumen"    element={<ResumenPage />} />
          <Route path="areas"      element={<AreasPage />} />
          <Route path="cuentas"    element={<UsuariosPage />} />
          <Route path="canales"    element={<CanalesPage />} />
          <Route path="conectados" element={<ConectadosPage />} />
          <Route path="ingresos"   element={<IngresosPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
