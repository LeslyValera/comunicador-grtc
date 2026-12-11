import { Typography } from 'antd'
import type { ReactNode } from 'react'
import estilos from './EncabezadoPagina.module.css'

interface Props {
  titulo: string
  subtitulo: string
  accion?: ReactNode
}

export default function EncabezadoPagina({ titulo, subtitulo, accion }: Props) {
  return (
    <div className={estilos.encabezado}>
      <div>
        <h1 className={estilos.titulo}>{titulo}</h1>
        <Typography.Text type="secondary">{subtitulo}</Typography.Text>
      </div>
      {accion}
    </div>
  )
}
