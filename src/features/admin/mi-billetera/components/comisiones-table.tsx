import type { ColumnDef, Table } from '@tanstack/react-table'
import {
  DataTable,
  type DataTableSearch,
  type DataTableStateCopy,
} from '@/components/data-table'

interface ComisionesTableProps<TData> {
  data: TData[]
  columns: ColumnDef<TData>[]
  search: DataTableSearch
  filters?: (table: Table<TData>) => React.ReactNode
  emptyCopy: DataTableStateCopy
}

/**
 * Tabla compartida por las tres pestañas de comisiones: solo cambia el conjunto
 * de columnas, la columna de búsqueda y el filtro.
 */
export function ComisionesTable<TData>({
  data,
  columns,
  search,
  filters,
  emptyCopy,
}: ComisionesTableProps<TData>) {
  return (
    <DataTable
      data={data}
      columns={columns}
      search={search}
      filters={filters}
      emptyCopy={emptyCopy}
    />
  )
}
