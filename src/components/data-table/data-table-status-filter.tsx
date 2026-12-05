import type { Column, Table } from '@tanstack/react-table'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import type {
  DataTableFilterOption,
  DataTableFilterValue,
} from './data-table-faceted-filter'

interface DataTableStatusFilterProps<TData> {
  table: Table<TData>
  /** Id de la columna sobre la que filtra. Único contrato con columna y hook. */
  columnId: string
  /** Opciones de estado; cada una trae el `color` de su badge en la tabla. */
  options: readonly DataTableFilterOption[]
  /** `false` (default) guarda un único estado; `true` permite varios. */
  multiple?: boolean
  /** Texto del botón que limpia el filtro. */
  clearLabel?: string
}

/**
 * Filtro de estados como fila de botones de color.
 *
 * Reemplaza al popover cuando hay pocos estados y se reconocen de un vistazo:
 * cada opción trae el mismo `color` que usa el badge de la columna, así que
 * filtro y tabla comparten la misma semántica visual.
 *
 * Solo aplica a estados. Roles, tipos, categorías y demás enums siguen usando
 * `DataTableFacetedFilter`.
 */
export function DataTableStatusFilter<TData>({
  table,
  columnId,
  options,
  multiple = false,
  clearLabel = 'Ver todos',
}: DataTableStatusFilterProps<TData>) {
  const column = table.getColumn(columnId)

  // Si la columna no existe no renderizamos: el error es visible y nunca
  // queda un filtro que "no filtra".
  if (!column) return null

  return (
    <StatusFilterButtons
      column={column}
      options={options}
      multiple={multiple}
      clearLabel={clearLabel}
      // En modo server-side los conteos serían solo de la página actual, así
      // que es más honesto no mostrarlos.
      showCounts={!table.options.manualFiltering}
    />
  )
}

interface StatusFilterButtonsProps<TData> {
  column: Column<TData, unknown>
  options: readonly DataTableFilterOption[]
  multiple: boolean
  clearLabel: string
  showCounts: boolean
}

function StatusFilterButtons<TData>({
  column,
  options,
  multiple,
  clearLabel,
  showCounts,
}: StatusFilterButtonsProps<TData>) {
  const filterValue = column.getFilterValue()
  const selected = new Set<DataTableFilterValue>(
    Array.isArray(filterValue)
      ? (filterValue as DataTableFilterValue[])
      : typeof filterValue === 'string' || typeof filterValue === 'boolean'
        ? [filterValue]
        : []
  )
  const facets = showCounts ? column.getFacetedUniqueValues() : undefined

  const toggle = (value: DataTableFilterValue) => {
    if (!multiple) {
      column.setFilterValue(selected.has(value) ? undefined : value)
      return
    }

    const next = new Set(selected)
    if (next.has(value)) {
      next.delete(value)
    } else {
      next.add(value)
    }
    column.setFilterValue(next.size ? Array.from(next) : undefined)
  }

  return (
    <div className='flex flex-wrap items-center gap-2'>
      <Button
        variant='outline'
        size='sm'
        className='h-8'
        aria-pressed={selected.size === 0}
        onClick={() => column.setFilterValue(undefined)}
      >
        {clearLabel}
      </Button>
      {options.map((option) => {
        const isSelected = selected.has(option.value)
        const count = facets?.get(option.value)

        return (
          <Button
            key={String(option.value)}
            size='sm'
            className={cn(
              'h-8 border',
              option.color,
              isSelected && 'ring-ring ring-2'
            )}
            aria-pressed={isSelected}
            onClick={() => toggle(option.value)}
          >
            {option.label}
            {count ? (
              <span className='ml-2 flex h-4 w-4 items-center justify-center rounded font-mono text-xs'>
                {count}
              </span>
            ) : null}
          </Button>
        )
      })}
    </div>
  )
}
