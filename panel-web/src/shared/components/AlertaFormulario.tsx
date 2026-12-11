import { Alert } from 'antd'

interface Props {
  mensaje: string | null
}

export default function AlertaFormulario({ mensaje }: Props) {
  if (!mensaje) return null
  return <Alert type="error" showIcon title={mensaje} styles={{ root: { marginBottom: 16 } }} />
}
