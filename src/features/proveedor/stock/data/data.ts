import {
  IconBox,
  IconCircleCheck,
  IconCircleX,
  IconStack2,
  IconUsers,
} from '@tabler/icons-react'
import type { DataTableFilterOption } from '@/components/data-table'

/**
 * Ids de columna de la tabla de stock. Son el contrato compartido entre
 * `components/stock-columns.tsx`, los filtros del toolbar y
 * `hooks/use-stock-tabla.ts`, que traduce el id a parámetro del RPC.
 */
export const STOCK_COLUMNS = {
  tipo: 'tipo',
  estado: 'estado',
} as const

export const tiposStock: DataTableFilterOption[] = [
  { value: 'cuenta', label: 'Cuenta', icon: IconBox },
  { value: 'perfiles', label: 'Perfiles', icon: IconUsers },
  { value: 'combo', label: 'Combo', icon: IconStack2 },
]

/**
 * Colores de estado. Los comparten el badge de la columna y el filtro del
 * toolbar, así que el color de un estado se cambia en un solo lugar.
 */
export const ESTADOS_STOCK_COLOR: Record<string, string> = {
  disponible:
    'bg-green-500 text-white border-green-500 hover:bg-green-600 dark:text-white',
  vendido:
    'bg-red-500 text-white border-red-500 hover:bg-red-600 dark:text-white',
}

export const estadosStock: DataTableFilterOption[] = [
  {
    value: 'disponible',
    label: 'Disponible',
    icon: IconCircleCheck,
    color: ESTADOS_STOCK_COLOR.disponible,
  },
  {
    value: 'vendido',
    label: 'Vendido',
    icon: IconCircleX,
    color: ESTADOS_STOCK_COLOR.vendido,
  },
]
