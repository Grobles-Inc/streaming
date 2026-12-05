import {
  IconCash,
  IconCircleCheck,
  IconHelpOctagon,
  IconStopwatch,
  IconTruckDelivery,
} from '@tabler/icons-react'
import type { DataTableFilterOption } from '@/components/data-table'

/**
 * Ids de columna de la tabla de compras. Son el contrato compartido entre
 * `compras-columns.tsx`, los filtros del toolbar y `use-compras-tabla.ts`.
 */
export const COMPRAS_COLUMNS = {
  estado: 'estado',
} as const

/**
 * Colores de estado. Los comparten el badge de la columna y el filtro del
 * toolbar, así que el color de un estado se cambia en un solo lugar.
 */
export const ESTADOS_COMPRA_COLOR: Record<string, string> = {
  pedido_entregado:
    'bg-emerald-500 text-white border-emerald-500 hover:bg-emerald-600 dark:text-white',
  soporte:
    'bg-blue-500 text-white border-blue-500 hover:bg-blue-600 dark:text-white',
  reembolsado:
    'bg-purple-500 text-white border-purple-500 hover:bg-purple-600 dark:text-white',
  resuelto:
    'bg-green-500 text-white border-green-500 hover:bg-green-600 dark:text-white',
  vencido:
    'bg-red-500 text-white border-red-500 hover:bg-red-600 dark:text-white',
}

export const estadosCompra: readonly DataTableFilterOption[] = [
  {
    label: 'Pedido entregado',
    value: 'pedido_entregado',
    icon: IconTruckDelivery,
    color: ESTADOS_COMPRA_COLOR.pedido_entregado,
  },
  {
    label: 'Soporte',
    value: 'soporte',
    icon: IconHelpOctagon,
    color: ESTADOS_COMPRA_COLOR.soporte,
  },
  {
    label: 'Reembolsado',
    value: 'reembolsado',
    icon: IconCash,
    color: ESTADOS_COMPRA_COLOR.reembolsado,
  },
  {
    label: 'Resuelto',
    value: 'resuelto',
    icon: IconCircleCheck,
    color: ESTADOS_COMPRA_COLOR.resuelto,
  },
  {
    label: 'Vencido',
    value: 'vencido',
    icon: IconStopwatch,
    color: ESTADOS_COMPRA_COLOR.vencido,
  },
]
