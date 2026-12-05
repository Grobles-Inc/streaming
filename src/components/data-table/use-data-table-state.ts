import { useState } from 'react'
import type {
  ColumnFiltersState,
  PaginationState,
  SortingState,
  Updater,
} from '@tanstack/react-table'
import { DEFAULT_PAGE_SIZE } from './constants'

const resolveUpdater = <T>(updater: Updater<T>, current: T): T =>
  typeof updater === 'function' ? (updater as (prev: T) => T)(current) : updater

interface DataTableStateOptions {
  initialPageSize?: number
  initialSorting?: SortingState
  initialColumnFilters?: ColumnFiltersState
  initialGlobalFilter?: string
}

/**
 * Estado sin control de la tabla: queda dentro de `DataTable` cuando la feature
 * no lo necesita fuera (tablas en cliente). En tablas server-side el dueño del
 * estado es el hook `use-*-tabla` y se pasa por props.
 */
export function useDataTableState({
  initialPageSize = DEFAULT_PAGE_SIZE,
  initialSorting = [],
  initialColumnFilters = [],
  initialGlobalFilter = '',
}: DataTableStateOptions = {}) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: initialPageSize,
  })
  const [sorting, setSorting] = useState<SortingState>(initialSorting)
  const [columnFilters, setColumnFilters] =
    useState<ColumnFiltersState>(initialColumnFilters)
  const [globalFilter, setGlobalFilter] = useState(initialGlobalFilter)

  // TanStack no resetea el índice de página al cambiar filtros u orden, así que
  // lo forzamos para no quedar en una página fuera de rango.
  const resetPageIndex = () =>
    setPagination((prev) =>
      prev.pageIndex === 0 ? prev : { ...prev, pageIndex: 0 }
    )

  const onPaginationChange = (updater: Updater<PaginationState>) =>
    setPagination((prev) => resolveUpdater(updater, prev))

  const onSortingChange = (updater: Updater<SortingState>) => {
    setSorting((prev) => resolveUpdater(updater, prev))
    resetPageIndex()
  }

  const onColumnFiltersChange = (updater: Updater<ColumnFiltersState>) => {
    setColumnFilters((prev) => resolveUpdater(updater, prev))
    resetPageIndex()
  }

  const onGlobalFilterChange = (updater: Updater<string>) => {
    setGlobalFilter((prev) => resolveUpdater(updater, prev))
    resetPageIndex()
  }

  return {
    pagination,
    sorting,
    columnFilters,
    globalFilter,
    onPaginationChange,
    onSortingChange,
    onColumnFiltersChange,
    onGlobalFilterChange,
  }
}
