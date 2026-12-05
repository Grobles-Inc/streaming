import {
  IconCash,
  IconUser,
  IconUserShield,
  IconUsers,
} from '@tabler/icons-react'
import type { DataTableFilterOption } from '@/components/data-table'

/**
 * Ids de columna de la tabla de billeteras. Son el contrato compartido entre
 * `components/columns.tsx` y los filtros del toolbar.
 */
export const BILLETERAS_COLUMNS = {
  nombre: 'nombre_completo',
  rol: 'rol',
} as const

export const rolesBilletera: readonly DataTableFilterOption[] = [
  { label: 'Administrador', value: 'admin', icon: IconUserShield },
  { label: 'Proveedor', value: 'provider', icon: IconUsers },
  { label: 'Vendedor', value: 'seller', icon: IconCash },
  { label: 'Registrado', value: 'registered', icon: IconUser },
]
