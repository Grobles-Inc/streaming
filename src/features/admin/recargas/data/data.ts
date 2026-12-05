import { IconCircleCheck, IconClock, IconX } from '@tabler/icons-react'
import type { DataTableFilterOption } from '@/components/data-table'

/**
 * Ids de columna de la tabla de recargas. Son el contrato compartido entre
 * `recargas-columns.tsx`, los filtros del toolbar y `use-recargas-tabla.ts`.
 */
export const RECARGAS_COLUMNS = {
  usuario: 'usuario',
  estado: 'estado',
} as const

/**
 * Colores de estado. Los comparten el badge de la columna y el filtro del
 * toolbar, así que el color de un estado se cambia en un solo lugar.
 */
export const ESTADOS_RECARGA_COLOR: Record<string, string> = {
  aprobado:
    'bg-green-500 text-white border-green-500 hover:bg-green-600 dark:text-white',
  pendiente:
    'bg-yellow-500 text-white border-yellow-500 hover:bg-yellow-600 dark:text-white',
  rechazado:
    'bg-red-500 text-white border-red-500 hover:bg-red-600 dark:text-white',
}

export const estadosRecarga: readonly DataTableFilterOption[] = [
  {
    label: 'Pendiente',
    value: 'pendiente',
    icon: IconClock,
    color: ESTADOS_RECARGA_COLOR.pendiente,
  },
  {
    label: 'Aprobada',
    value: 'aprobado',
    icon: IconCircleCheck,
    color: ESTADOS_RECARGA_COLOR.aprobado,
  },
  {
    label: 'Rechazada',
    value: 'rechazado',
    icon: IconX,
    color: ESTADOS_RECARGA_COLOR.rechazado,
  },
]
