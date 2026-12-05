import {
  IconBan,
  IconClock,
  IconPackage,
  IconRefresh,
  IconShoppingCart,
} from '@tabler/icons-react'
import type { DataTableFilterOption } from '@/components/data-table'

/**
 * Ids de columna de la tabla de productos del proveedor. Son el contrato
 * compartido entre `components/productos-columns.tsx`, los filtros del toolbar
 * y `components/productos-filters.tsx`.
 */
export const PRODUCTOS_COLUMNS = {
  nombre: 'nombre',
  categorias: 'categorias',
  disponibilidad: 'disponibilidad',
  renovable: 'renovable',
} as const

export const disponibilidadProducto: DataTableFilterOption[] = [
  { value: 'en_stock', label: 'En Stock', icon: IconPackage },
  { value: 'a_pedido', label: 'A Pedido', icon: IconClock },
  { value: 'activacion', label: 'Activación', icon: IconShoppingCart },
]

export const renovableProducto: DataTableFilterOption[] = [
  { value: true, label: 'Renovable', icon: IconRefresh },
  { value: false, label: 'No Renovable', icon: IconBan },
]
