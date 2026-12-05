import { useMemo } from 'react'
import type { Table } from '@tanstack/react-table'
import { IconCategory } from '@tabler/icons-react'
import { DataTableFacetedFilter } from '@/components/data-table'
import {
  PRODUCTOS_COLUMNS,
  disponibilidadProducto,
  renovableProducto,
} from '../data/data'
import type { Producto } from '../data/schema'
import { useCategorias } from '../queries'

interface ProductosFiltersProps {
  table: Table<Producto>
}

/**
 * Filtros de la tabla de productos. Las categorías son dinámicas (vienen de la
 * BD), por eso el filtro se resuelve en un componente y no como opciones
 * estáticas en `data/data.ts`.
 */
export function ProductosFilters({ table }: ProductosFiltersProps) {
  const { data: categorias } = useCategorias()

  const categoriasOptions = useMemo(
    () =>
      Array.isArray(categorias)
        ? categorias.map((categoria) => ({
            label: categoria.nombre,
            value: String(categoria.id),
            icon: IconCategory,
          }))
        : [],
    [categorias]
  )

  return (
    <>
      {categoriasOptions.length > 0 && (
        <DataTableFacetedFilter
          table={table}
          columnId={PRODUCTOS_COLUMNS.categorias}
          title='Categorías'
          options={categoriasOptions}
        />
      )}
      <DataTableFacetedFilter
        table={table}
        columnId={PRODUCTOS_COLUMNS.disponibilidad}
        title='Disponibilidad'
        options={disponibilidadProducto}
      />
      <DataTableFacetedFilter
        table={table}
        columnId={PRODUCTOS_COLUMNS.renovable}
        title='Renovable'
        options={renovableProducto}
      />
    </>
  )
}
