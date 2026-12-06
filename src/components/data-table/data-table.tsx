import * as React from 'react'
import {
  type ColumnDef,
  type ColumnFiltersState,
  type FilterFn,
  type OnChangeFn,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  type Table,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { IconAlertTriangle, IconInbox, IconLoader2 } from '@tabler/icons-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Table as TablePrimitive,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { CustomEmpty } from '@/components/custom-empty'
import { PAGE_SIZE_OPTIONS } from './constants'
import { DataTablePagination } from './data-table-pagination'
import { DataTableToolbar, type DataTableSearch } from './data-table-toolbar'
import { useColumnVisibilityPersistence } from './use-column-visibility-persistence'
import { useDataTableState } from './use-data-table-state'

export interface DataTableStateCopy {
  title: string
  description: string
  icon?: React.ReactNode
}

type Slot<TData> = React.ReactNode | ((table: Table<TData>) => React.ReactNode)

export interface DataTableProps<TData> {
  columns: ColumnDef<TData>[]
  data: TData[]

  /**
   * Total de filas que devuelve el servidor. Si se pasa, la tabla opera en modo
   * server-side (paginación, filtros y orden los resuelve el RPC) y la feature
   * debe pasar el estado y los handlers desde su hook `use-*-tabla`.
   */
  total?: number
  loading?: boolean
  loadingCopy?: DataTableStateCopy
  emptyCopy?: DataTableStateCopy
  error?: Error | string | null
  onRetry?: () => void

  pagination?: PaginationState
  onPaginationChange?: OnChangeFn<PaginationState>
  sorting?: SortingState
  onSortingChange?: OnChangeFn<SortingState>
  columnFilters?: ColumnFiltersState
  onColumnFiltersChange?: OnChangeFn<ColumnFiltersState>
  globalFilter?: string
  onGlobalFilterChange?: OnChangeFn<string>
  /** Función de búsqueda global cuando el acceso directo por columna no alcanza. */
  globalFilterFn?: FilterFn<TData>

  search?: DataTableSearch
  filters?: Slot<TData>
  actions?: React.ReactNode
  bulkActions?: (selectedRows: TData[], table: Table<TData>) => React.ReactNode
  onRefresh?: () => void
  isRefreshing?: boolean
  viewOptions?: boolean

  enableRowSelection?: boolean
  /** Por defecto el orden se desactiva cuando la tabla es server-side. */
  enableSorting?: boolean
  getRowId?: (row: TData) => string
  initialColumnVisibility?: VisibilityState
  /**
   * Clave de `localStorage` para recordar las columnas visibles entre visitas
   * (el toggle de "Mostrar columnas"). Sin ella no se persiste.
   */
  columnVisibilityStorageKey?: string
  initialPageSize?: number
  pageSizeOptions?: readonly number[]
  /** Cambiar el valor limpia la selección (tras un borrado masivo, p. ej.). */
  selectionResetToken?: unknown
  tableClassName?: string
  className?: string
}

export function DataTable<TData>({
  columns,
  data,
  total,
  loading = false,
  loadingCopy,
  emptyCopy,
  error,
  onRetry,
  pagination: paginationProp,
  onPaginationChange: onPaginationChangeProp,
  sorting: sortingProp,
  onSortingChange: onSortingChangeProp,
  columnFilters: columnFiltersProp,
  onColumnFiltersChange: onColumnFiltersChangeProp,
  globalFilter: globalFilterProp,
  onGlobalFilterChange: onGlobalFilterChangeProp,
  globalFilterFn,
  search,
  filters,
  actions,
  bulkActions,
  onRefresh,
  isRefreshing = false,
  viewOptions = true,
  enableRowSelection = false,
  enableSorting,
  getRowId,
  initialColumnVisibility,
  columnVisibilityStorageKey,
  initialPageSize,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
  selectionResetToken,
  tableClassName,
  className,
}: DataTableProps<TData>) {
  const isServerSide = total !== undefined
  const internal = useDataTableState({ initialPageSize })
  const [columnVisibility, setColumnVisibility] =
    useColumnVisibilityPersistence({
      storageKey: columnVisibilityStorageKey,
      initialColumnVisibility,
    })
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({})

  // Permite a la feature limpiar la selección tras una acción masiva.
  React.useEffect(() => {
    setRowSelection({})
  }, [selectionResetToken])

  const pagination = paginationProp ?? internal.pagination
  const onPaginationChange =
    onPaginationChangeProp ?? internal.onPaginationChange
  const sorting = sortingProp ?? internal.sorting
  const onSortingChange = onSortingChangeProp ?? internal.onSortingChange
  const columnFilters = columnFiltersProp ?? internal.columnFilters
  const onColumnFiltersChange =
    onColumnFiltersChangeProp ?? internal.onColumnFiltersChange
  const globalFilter = globalFilterProp ?? internal.globalFilter
  const onGlobalFilterChange =
    onGlobalFilterChangeProp ?? internal.onGlobalFilterChange

  const table = useReactTable({
    data,
    columns,
    state: {
      pagination,
      sorting,
      columnFilters,
      globalFilter,
      columnVisibility,
      rowSelection,
    },
    rowCount: isServerSide ? total : undefined,
    manualPagination: isServerSide,
    manualFiltering: isServerSide,
    manualSorting: isServerSide,
    enableRowSelection,
    enableSorting: enableSorting ?? !isServerSide,
    enableGlobalFilter: true,
    globalFilterFn,
    getRowId,
    onPaginationChange,
    onSortingChange,
    onColumnFiltersChange,
    onGlobalFilterChange,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    // Con `manual*` activo TanStack devuelve los modelos previos, así que
    // declararlos siempre es seguro y evita ramas condicionales.
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const rows = table.getRowModel().rows

  if (error) {
    return (
      <DataTableError
        message={typeof error === 'string' ? error : error.message}
        onRetry={onRetry}
      />
    )
  }

  return (
    <div className={cn('space-y-4', className)}>
      <DataTableToolbar
        table={table}
        search={search}
        filters={filters}
        actions={actions}
        bulkActions={bulkActions}
        onRefresh={onRefresh}
        isRefreshing={isRefreshing}
        viewOptions={viewOptions}
      />

      <div className='rounded-md border'>
        <div className='overflow-x-auto'>
          <TablePrimitive className={tableClassName}>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className='group/row'>
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      className={header.column.columnDef.meta?.className ?? ''}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {rows.length ? (
                rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && 'selected'}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cell.column.columnDef.meta?.className ?? ''}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow className='hover:bg-transparent'>
                  <TableCell colSpan={columns.length} className='p-0'>
                    <div className='flex flex-col items-center gap-6 py-10'>
                      {loading ? (
                        <CustomEmpty
                          title={loadingCopy?.title ?? 'Cargando datos...'}
                          description={
                            loadingCopy?.description ??
                            'Estamos obteniendo el listado.'
                          }
                          icon={
                            loadingCopy?.icon ?? (
                              <IconLoader2 className='size-10 animate-spin' />
                            )
                          }
                        />
                      ) : (
                        <CustomEmpty
                          title={emptyCopy?.title ?? 'Sin resultados'}
                          description={
                            emptyCopy?.description ??
                            'No se encontraron registros con los filtros actuales.'
                          }
                          icon={
                            emptyCopy?.icon ?? <IconInbox className='size-10' />
                          }
                        />
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </TablePrimitive>
        </div>
      </div>

      <DataTablePagination
        table={table}
        total={total}
        pageSizeOptions={pageSizeOptions}
      />
    </div>
  )
}

interface DataTableErrorProps {
  message: string
  onRetry?: () => void
}

function DataTableError({ message, onRetry }: DataTableErrorProps) {
  return (
    <div className='flex flex-col items-center gap-4 py-10 text-center'>
      <IconAlertTriangle className='text-destructive size-10' />
      <div>
        <p className='font-medium'>No se pudieron cargar los datos</p>
        <p className='text-muted-foreground text-sm'>{message}</p>
      </div>
      {onRetry && (
        <Button variant='outline' onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  )
}
