import { useMemo, useState } from 'react'
import type {
  ColumnFiltersState,
  PaginationState,
  Updater,
} from '@tanstack/react-table'
import { useDebounce } from 'use-debounce'
import { DEFAULT_PAGE_SIZE, SEARCH_DEBOUNCE_MS } from '@/components/data-table'
import { COMPRAS_COLUMNS } from '../data/data'
import type { EstadoCompra, GetComprasAdminParams } from '../data/types'
import { useComprasAdmin } from '../queries'

const resolveUpdater = <T>(updater: Updater<T>, current: T): T =>
  typeof updater === 'function' ? (updater as (prev: T) => T)(current) : updater

const getFilterValue = (
  columnFilters: ColumnFiltersState,
  columnId: string
): unknown => columnFilters.find((filter) => filter.id === columnId)?.value

const getEstado = (columnFilters: ColumnFiltersState): EstadoCompra | null => {
  const value = getFilterValue(columnFilters, COMPRAS_COLUMNS.estado)
  return typeof value === 'string' ? (value as EstadoCompra) : null
}

/**
 * Dueño del estado de la tabla de compras (paginación, búsqueda y filtro por
 * estado) y del mapeo de ese estado a los parámetros del RPC
 * `get_compras_admin`. La página solo compone `DataTable` con este estado.
 */
export function useComprasTabla() {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: DEFAULT_PAGE_SIZE,
  })
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')

  // Retrasa la búsqueda para no disparar una request por cada tecla
  const [search] = useDebounce(globalFilter, SEARCH_DEBOUNCE_MS)
  const estado = getEstado(columnFilters)

  const params = useMemo<GetComprasAdminParams>(
    () => ({
      search,
      estado,
      page: pagination.pageIndex + 1,
      pageSize: pagination.pageSize,
    }),
    [search, estado, pagination.pageIndex, pagination.pageSize]
  )

  const { data, isPending, error, refetch } = useComprasAdmin(params)

  // TanStack no resetea el índice de página al cambiar filtros, así que lo
  // forzamos para no quedar en una página fuera de rango.
  const resetPageIndex = () =>
    setPagination((prev) =>
      prev.pageIndex === 0 ? prev : { ...prev, pageIndex: 0 }
    )

  const handlePaginationChange = (updater: Updater<PaginationState>) =>
    setPagination((prev) => resolveUpdater(updater, prev))

  const handleColumnFiltersChange = (updater: Updater<ColumnFiltersState>) => {
    setColumnFilters((prev) => resolveUpdater(updater, prev))
    resetPageIndex()
  }

  const handleGlobalFilterChange = (updater: Updater<string>) => {
    setGlobalFilter((prev) => resolveUpdater(updater, prev))
    resetPageIndex()
  }

  return {
    rows: data?.compras ?? [],
    total: data?.total ?? 0,
    totalSoporte: data?.totalSoporte ?? 0,
    isLoading: isPending,
    error,
    refetch,
    pagination,
    columnFilters,
    globalFilter,
    onPaginationChange: handlePaginationChange,
    onColumnFiltersChange: handleColumnFiltersChange,
    onGlobalFilterChange: handleGlobalFilterChange,
  }
}
