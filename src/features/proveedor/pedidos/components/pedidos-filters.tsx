import { useMemo } from 'react'
import type { Table } from '@tanstack/react-table'
import { useAuth } from '@/stores/authStore'
import {
  DataTableFacetedFilter,
  DataTableStatusFilter,
} from '@/components/data-table'
import { useProductosByProveedor } from '@/features/proveedor/productos/queries'
import { PEDIDOS_COLUMNS, estados } from '../data/data'
import type { Pedido } from '../data/schema'

interface PedidosFiltersProps {
  table: Table<Pedido>
}

/**
 * Filtros de pedidos: producto (dinámico, de la BD) y estado calculado.
 * Las opciones de producto viven en un componente porque necesitan la query.
 */
export function PedidosFilters({ table }: PedidosFiltersProps) {
  const { user } = useAuth()
  const { data: productos } = useProductosByProveedor(user?.id ?? '')

  const productoOptions = useMemo(
    () =>
      (productos ?? []).map((producto) => ({
        label: producto.nombre,
        value: String(producto.id),
      })),
    [productos]
  )

  return (
    <>
      {productoOptions.length > 0 && (
        <DataTableFacetedFilter
          table={table}
          columnId={PEDIDOS_COLUMNS.producto}
          title='Producto'
          options={productoOptions}
          multiple={false}
        />
      )}
      <DataTableStatusFilter
        table={table}
        columnId={PEDIDOS_COLUMNS.estado}
        options={estados}
        multiple
      />
    </>
  )
}
