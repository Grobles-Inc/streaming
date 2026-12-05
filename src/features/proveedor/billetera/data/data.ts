import type { DataTableFilterOption } from '@/components/data-table'

/**
 * Ids de columna de la tabla de movimientos de la billetera. Son el contrato
 * compartido entre `components/billetera-columns.tsx` y los filtros del toolbar.
 */
export const BILLETERA_COLUMNS = {
  id: 'id',
  tipo: 'tipo',
} as const

export const tiposTransaccion: DataTableFilterOption[] = [
  { value: 'recarga', label: 'Recarga' },
  { value: 'retiro', label: 'Retiro' },
  { value: 'compra', label: 'Venta' },
  { value: 'gasto_publicacion', label: 'Publicación' },
  { value: 'renovacion', label: 'Renovación Producto' },
  { value: 'renovacion_pedido', label: 'Renovación Pedido' },
  { value: 'reembolso', label: 'Reembolso' },
]
