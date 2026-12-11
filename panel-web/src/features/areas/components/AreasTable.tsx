import { Button, Table, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { IconoEditar } from '../../../shared/components/Iconos'
import type { AreaResponse } from '../types/area.types'

interface Props {
  areas: AreaResponse[]
  cargando: boolean
  onEditar: (area: AreaResponse) => void
}

export default function AreasTable({ areas, cargando, onEditar }: Props) {
  const columnas: ColumnsType<AreaResponse> = [
    { title: 'Nombre del área', dataIndex: 'nombre' },
    {
      title: 'Acciones',
      key: 'acciones',
      align: 'right',
      width: 120,
      render: (_, area) => (
        <Tooltip title="Editar">
          <Button aria-label={`Editar ${area.nombre}`} icon={<IconoEditar tamano={16} />} onClick={() => onEditar(area)} />
        </Tooltip>
      ),
    },
  ]

  return (
    <Table<AreaResponse>
      rowKey="id"
      columns={columnas}
      dataSource={areas}
      loading={cargando}
      pagination={{ pageSize: 10, hideOnSinglePage: true }}
      locale={{ emptyText: 'Todavía no hay áreas registradas' }}
    />
  )
}
