import { IconCircleCheck, IconClock, IconPencil } from '@tabler/icons-react'
import type { DataTableFilterOption } from '@/components/data-table'

/**
 * Ids de columna de la tabla de productos. Son el contrato compartido entre
 * `components/productos-columns.tsx` y los filtros del toolbar.
 */
export const PRODUCTOS_COLUMNS = {
  nombre: 'nombre',
  estado: 'estado',
} as const

/**
 * Colores de estado. Los comparten el badge de la columna y el filtro del
 * toolbar, así que el color de un estado se cambia en un solo lugar.
 */
export const ESTADOS_PRODUCTO_COLOR: Record<string, string> = {
  publicado:
    'bg-green-500 text-white border-green-500 hover:bg-green-600 dark:text-white',
  borrador:
    'bg-gray-500 text-white border-gray-500 hover:bg-gray-600 dark:text-white',
  pendiente:
    'bg-yellow-500 text-white border-yellow-500 hover:bg-yellow-600 dark:text-white',
}

export const estadosProducto: readonly DataTableFilterOption[] = [
  {
    label: 'Publicado',
    value: 'publicado',
    icon: IconCircleCheck,
    color: ESTADOS_PRODUCTO_COLOR.publicado,
  },
  {
    label: 'Borrador',
    value: 'borrador',
    icon: IconPencil,
    color: ESTADOS_PRODUCTO_COLOR.borrador,
  },
  {
    label: 'Pendiente',
    value: 'pendiente',
    icon: IconClock,
    color: ESTADOS_PRODUCTO_COLOR.pendiente,
  },
]
