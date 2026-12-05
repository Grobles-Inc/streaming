import { Cross2Icon } from '@radix-ui/react-icons'
import type { Table } from '@tanstack/react-table'
import { IconRefresh } from '@tabler/icons-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DataTableBulkActions } from './data-table-bulk-actions'
import { DataTableViewOptions } from './data-table-view-options'

/**
 * Filtro de búsqueda del toolbar. El toolbar no conoce las columnas: recibe la
 * configuración y el filtro se ancla por `columnId` (o al `globalFilter`).
 */
export type DataTableSearch =
  | { global: true; placeholder: string }
  | { columnId: string; placeholder: string }

type Slot<TData> = React.ReactNode | ((table: Table<TData>) => React.ReactNode)

interface DataTableToolbarProps<TData> {
  table: Table<TData>
  search?: DataTableSearch
  /** Filtros facetados u otros controles. Se anclan por column id. */
  filters?: Slot<TData>
  /** Acciones propias de la feature (diálogos, exportar, notificaciones…). */
  actions?: React.ReactNode
  /** Barra de acciones masivas; solo se muestra con filas seleccionadas. */
  bulkActions?: (selectedRows: TData[], table: Table<TData>) => React.ReactNode
  onRefresh?: () => void
  isRefreshing?: boolean
  viewOptions?: boolean
}

export function DataTableToolbar<TData>({
  table,
  search,
  filters,
  actions,
  bulkActions,
  onRefresh,
  isRefreshing = false,
  viewOptions = true,
}: DataTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0
  const selectedRows = table
    .getRowModel()
    .rows.filter((row) => row.getIsSelected())
    .map((row) => row.original)

  const searchValue = search
    ? 'global' in search
      ? ((table.getState().globalFilter as string) ?? '')
      : ((table.getColumn(search.columnId)?.getFilterValue() as string) ?? '')
    : ''

  const handleSearchChange = (value: string) => {
    if (!search) return
    if ('global' in search) {
      table.setGlobalFilter(value)
      return
    }
    table.getColumn(search.columnId)?.setFilterValue(value || undefined)
  }

  const content = typeof filters === 'function' ? filters(table) : filters

  return (
    <div className='space-y-2'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <div className='flex flex-1 flex-col-reverse items-start gap-y-2 sm:flex-row sm:items-center sm:space-x-2'>
          {search && (
            <Input
              placeholder={search.placeholder}
              value={searchValue}
              onChange={(event) => handleSearchChange(event.target.value)}
              className='h-8 w-full lg:w-[250px]'
            />
          )}
          {content && (
            <div className='flex flex-wrap items-center gap-2'>{content}</div>
          )}
          {isFiltered && (
            <Button
              variant='ghost'
              onClick={() => table.resetColumnFilters()}
              className='h-8 px-2 lg:px-3'
            >
              Resetear
              <Cross2Icon className='ml-2 h-4 w-4' />
            </Button>
          )}
        </div>

        <div className='flex items-center gap-2'>
          {actions}
          {onRefresh && (
            <Button
              variant='ghost'
              size='icon'
              title='Recargar datos'
              onClick={onRefresh}
              disabled={isRefreshing}
            >
              <IconRefresh
                className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
              />
              <span className='sr-only'>Recargar datos</span>
            </Button>
          )}
          {viewOptions && <DataTableViewOptions table={table} />}
        </div>
      </div>

      {bulkActions && selectedRows.length > 0 && (
        <DataTableBulkActions
          count={selectedRows.length}
          onClear={() => table.resetRowSelection()}
        >
          {bulkActions(selectedRows, table)}
        </DataTableBulkActions>
      )}
    </div>
  )
}
