import { Avatar } from 'antd'
import estilos from './PersonaConAvatar.module.css'

interface Props {
  nombres: string
  apellidos?: string
  detalle?: string
}

function iniciales(nombres: string, apellidos: string): string {
  return `${nombres.trim().charAt(0)}${apellidos.trim().charAt(0)}`.toUpperCase()
}

export default function PersonaConAvatar({ nombres, apellidos = '', detalle }: Props) {
  return (
    <div className={estilos.persona}>
      <Avatar className={estilos.avatar}>
        {iniciales(nombres, apellidos)}
      </Avatar>
      <div className={estilos.datos}>
        <div className={estilos.nombre}>{nombres} {apellidos}</div>
        {detalle && <div className={estilos.detalle}>{detalle}</div>}
      </div>
    </div>
  )
}
