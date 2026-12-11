import { App as AntApp, ConfigProvider } from 'antd'
import esES from 'antd/locale/es_ES'
import { BrowserRouter } from 'react-router-dom'
import { configTabla, tema } from '../estilos/tema'
import { AuthProvider } from '../features/auth/context/AuthContext'
import AppRouter from './AppRouter'

export default function App() {
  return (
    <ConfigProvider locale={esES} theme={tema} table={configTabla}>
      <AntApp>
        <BrowserRouter>
          <AuthProvider>
            <AppRouter />
          </AuthProvider>
        </BrowserRouter>
      </AntApp>
    </ConfigProvider>
  )
}
