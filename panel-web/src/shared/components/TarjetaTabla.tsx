import { Card, type CardProps } from 'antd'

export default function TarjetaTabla(props: CardProps) {
  return <Card {...props} styles={{ body: { padding: 0 } }} />
}
