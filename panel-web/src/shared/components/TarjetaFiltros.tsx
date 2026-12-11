import { Card, Row } from 'antd'
import type { ReactNode } from 'react'
import estilos from './TarjetaFiltros.module.css'

interface Props {
  children: ReactNode
}

export default function TarjetaFiltros({ children }: Props) {
  return (
    <Card className={estilos.tarjeta}>
      <Row gutter={16} align="middle">
        {children}
      </Row>
    </Card>
  )
}
