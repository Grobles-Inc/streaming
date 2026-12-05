import type { DataTableFilterOption } from '@/components/data-table'

/**
 * Ids de columna de las tablas de comisiones. Son el contrato compartido entre
 * los archivos `comisiones-*-columns.tsx` y los filtros del toolbar.
 */
export const COMISIONES_COLUMNS = {
  descripcion: 'descripcion',
  usuario: 'usuario',
  producto: 'producto.nombre',
  tipo: 'tipo',
} as const

export const tiposComision: readonly DataTableFilterOption[] = [
  { label: 'Publicación', value: 'publicacion' },
  { label: 'Retiro', value: 'retiro' },
]
