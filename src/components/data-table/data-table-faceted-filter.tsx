import * as React from 'react'
import { CheckIcon, PlusCircledIcon } from '@radix-ui/react-icons'
import type { Column, Table } from '@tanstack/react-table'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'

/** Valor de la columna tal cual lo guarda el filtro: string o boolean. */
export type DataTableFilterValue = string | boolean

export interface DataTableFilterOption {
  label: string
  value: DataTableFilterValue
  icon?: React.ComponentType<{ className?: string }>
  /**
   * Clases de color del estado, las mismas que usa su badge en la columna.
   * Solo lo consumen los filtros de estado (`DataTableStatusFilter`).
   */
  color?: string
}

interface DataTableFacetedFilterProps<TData> {
  table: Table<TData>
  /**
   * Id de la columna sobre la que filtra. Es el único contrato entre la
   * columna, este filtro y el hook que mapea el estado al RPC.
   */
  columnId: string
  title: string
  options: readonly DataTableFilterOption[]
  /** `true` guarda `string[]`; `false` guarda un único `string`. */
  multiple?: boolean
}

export function DataTableFacetedFilter<TData>({
  table,
  columnId,
  title,
  options,
  multiple = true,
}: DataTableFacetedFilterProps<TData>) {
  const column = table.getColumn(columnId)

  // Si la columna no existe no renderizamos: el error es visible y nunca
  // queda un filtro que "no filtra".
  if (!column) return null

  return (
    <FacetedFilterPopover
      column={column}
      title={title}
      options={options}
      multiple={multiple}
      // En modo server-side los conteos serían solo de la página actual, así
      // que es más honesto no mostrarlos.
      showCounts={!table.options.manualFiltering}
    />
  )
}

interface FacetedFilterPopoverProps<TData> {
  column: Column<TData, unknown>
  title: string
  options: readonly DataTableFilterOption[]
  multiple: boolean
  showCounts: boolean
}

function FacetedFilterPopover<TData>({
  column,
  title,
  options,
  multiple,
  showCounts,
}: FacetedFilterPopoverProps<TData>) {
  const facets = showCounts ? column.getFacetedUniqueValues() : undefined
  const filterValue = column.getFilterValue()
  const selectedValues = React.useMemo(
    () =>
      multiple
        ? new Set(
            Array.isArray(filterValue)
              ? (filterValue as DataTableFilterValue[])
              : []
          )
        : new Set<DataTableFilterValue>(
            typeof filterValue === 'string' || typeof filterValue === 'boolean'
              ? [filterValue]
              : []
          ),
    [filterValue, multiple]
  )

  const setValues = (values: DataTableFilterValue[]) => {
    if (multiple) {
      column.setFilterValue(values.length ? values : undefined)
      return
    }
    column.setFilterValue(values.length ? values[values.length - 1] : undefined)
  }

  const toggle = (value: DataTableFilterValue) => {
    if (multiple) {
      const next = new Set(selectedValues)
      if (next.has(value)) {
        next.delete(value)
      } else {
        next.add(value)
      }
      setValues(Array.from(next))
      return
    }
    setValues(selectedValues.has(value) ? [] : [value])
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant='outline' size='sm' className='h-8 border-dashed'>
          <PlusCircledIcon className='h-4 w-4' />
          {title}
          {selectedValues.size > 0 && (
            <>
              <Separator orientation='vertical' className='mx-2 h-4' />
              <Badge
                variant='secondary'
                className='rounded-sm px-1 font-normal lg:hidden'
              >
                {selectedValues.size}
              </Badge>
              <div className='hidden space-x-1 lg:flex'>
                {selectedValues.size > 2 ? (
                  <Badge
                    variant='secondary'
                    className='rounded-sm px-1 font-normal'
                  >
                    {selectedValues.size} seleccionados
                  </Badge>
                ) : (
                  options
                    .filter((option) => selectedValues.has(option.value))
                    .map((option) => (
                      <Badge
                        variant='secondary'
                        key={String(option.value)}
                        className='rounded-sm px-1 font-normal'
                      >
                        {option.label}
                      </Badge>
                    ))
                )}
              </div>
            </>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-[200px] p-0' align='start'>
        <Command>
          <CommandInput placeholder={title} />
          <CommandList>
            <CommandEmpty>Sin resultados.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const isSelected = selectedValues.has(option.value)
                const count = facets?.get(option.value)

                return (
                  <CommandItem
                    key={String(option.value)}
                    onSelect={() => toggle(option.value)}
                  >
                    <div
                      className={cn(
                        'border-primary flex h-4 w-4 items-center justify-center rounded-sm border',
                        isSelected
                          ? 'bg-primary text-primary-foreground'
                          : 'opacity-50 [&_svg]:invisible'
                      )}
                    >
                      <CheckIcon className='h-4 w-4' />
                    </div>
                    {option.icon && (
                      <option.icon className='text-muted-foreground h-4 w-4' />
                    )}
                    <span>{option.label}</span>
                    {count ? (
                      <span className='ml-auto flex h-4 w-4 items-center justify-center font-mono text-xs'>
                        {count}
                      </span>
                    ) : null}
                  </CommandItem>
                )
              })}
            </CommandGroup>
            {selectedValues.size > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem
                    onSelect={() => column.setFilterValue(undefined)}
                    className='justify-center text-center'
                  >
                    Limpiar filtros
                  </CommandItem>
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
