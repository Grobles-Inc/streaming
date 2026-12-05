import {
  IconBan,
  IconProgressCheck,
  IconTimeDuration0,
} from '@tabler/icons-react'
import { RecargaEstado } from './schema'

/**
 * Ids de columna de la tabla de recargas del vendedor. Son el contrato
 * compartido entre `components/columns.tsx` y los filtros del toolbar.
 */
export const RECARGAS_COLUMNS = {
  estado: 'estado',
} as const

export const estadosMap = new Map<RecargaEstado, string>([
  ['aprobado', 'bg-green-500 text-white dark:text-white border-green-500'],
  ['pendiente', 'bg-yellow-400 text-white dark:text-white border-yellow-500'],
  ['rechazado', 'bg-red-500 text-white dark:text-white border-red-500'],
])

/** Opciones del filtro de estado; el `color` es el mismo del badge de la columna. */
export const estados = [
  {
    value: 'aprobado',
    label: 'Aprobado',
    icon: IconProgressCheck,
    color: estadosMap.get('aprobado'),
  },
  {
    value: 'pendiente',
    label: 'Pendiente',
    icon: IconTimeDuration0,
    color: estadosMap.get('pendiente'),
  },
  {
    value: 'rechazado',
    label: 'Rechazado',
    icon: IconBan,
    color: estadosMap.get('rechazado'),
  },
]
