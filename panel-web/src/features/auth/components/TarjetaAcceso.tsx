import { Card, Typography } from 'antd'
import type { ReactNode } from 'react'
import { IconoRadio } from '../../../shared/components/Iconos'
import PiePagina from '../../../shared/components/PiePagina'
import estilos from './TarjetaAcceso.module.css'

interface Props {
  titulo: string
  subtitulo: string
  aviso?: string
  children: ReactNode
}

export default function TarjetaAcceso({ titulo, subtitulo, aviso, children }: Props) {
  return (
    <div className={estilos.pagina}>
      <Card className={estilos.tarjeta} styles={{ body: { padding: 40 } }}>
        <div className={estilos.cabecera}>
          <div className={estilos.logo}>
            <IconoRadio tamano={26} />
          </div>
          <h1 className={estilos.titulo}>{titulo}</h1>
          <Typography.Text type="secondary">{subtitulo}</Typography.Text>
        </div>

        {children}

        {aviso && (
          <p className={estilos.aviso}>
            <Typography.Text type="secondary" className={estilos.avisoTexto}>
              {aviso}
            </Typography.Text>
          </p>
        )}
      </Card>
      <PiePagina />
    </div>
  )
}
