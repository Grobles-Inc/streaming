import { useState } from 'react'
import type { FilterFn } from '@tanstack/react-table'
import { useAuth } from '@/stores/authStore'
import {
  DataTable,
  DataTableStatusFilter,
} from '@/components/data-table'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { columns } from './components/columns'
import ComprasCuentaDialog from './components/compras-cuenta-dialog'
import { ComprasDialogs } from './components/compras-dialogs'
import { ComprasNotificacionesBell } from './components/compras-notificaciones-bell'
import ComprasProvider from './context/compras-context'
import { COMPRAS_COLUMNS, estados } from './data/data'
import { compraSchema, type Compra } from './data/schema'
import { useComprasByVendedor } from './queries'
import type { CompraCuentaActualizada } from './services'

/**
 * Búsqueda global de compras: id, producto, email de la cuenta y proveedor.
 * El acceso directo por columna no alcanza porque son campos anidados.
 */
const globalFilterFn: FilterFn<Compra> = (row, _columnId, value) => {
  const searchValue = String(value ?? '').toLowerCase()
  if (!searchValue) return true

  const compra = row.original

  return [
    compra.id,
    compra.productos?.nombre,
    compra.stock_productos?.email,
    compra.usuarios?.usuario,
  ].some((field) =>
    String(field ?? '')
      .toLowerCase()
      .includes(searchValue)
  )
}

export default function Compras() {
  const { user } = useAuth()
  const {
    data: compras,
    isLoading,
    refetch,
  } = useComprasByVendedor(user?.id as string)
  const [cuentaCompra, setCuentaCompra] =
    useState<CompraCuentaActualizada | null>(null)

  const comprasList =
    compras?.data.map((compra) => compraSchema.parse(compra)) || []
  const totalCompras = compras?.count || 0

  return (
    <ComprasProvider>
      <Main>
        <PageHeader
          title='Compras'
          description={`Haz realizado ${totalCompras} compra(s).`}
        />

        <DataTable
          data={comprasList}
          columns={columns}
          loading={isLoading}
          onRefresh={() => refetch()}
          isRefreshing={isLoading}
          search={{ global: true, placeholder: 'Buscar compra...' }}
          globalFilterFn={globalFilterFn}
          filters={(table) => (
            <DataTableStatusFilter
              table={table}
              columnId={COMPRAS_COLUMNS.estado}
              options={estados}
            />
          )}
          actions={
            user?.rol === 'seller' ? (
              <ComprasNotificacionesBell
                vendedorId={user.id}
                onSelectCompra={setCuentaCompra}
              />
            ) : undefined
          }
          columnVisibilityStorageKey='vendedor-compras-columnas'
          getRowId={(row) => String(row.id)}
          loadingCopy={{
            title: 'Cargando compras...',
            description: 'Estamos obteniendo el listado de tus compras.',
          }}
          emptyCopy={{
            title: 'No hay compras disponibles',
            description: 'No se encontraron compras con los filtros actuales.',
          }}
        />
      </Main>

      <ComprasDialogs />

      <ComprasCuentaDialog
        compra={cuentaCompra}
        open={!!cuentaCompra}
        onOpenChange={(open) => {
          if (!open) setCuentaCompra(null)
        }}
      />
    </ComprasProvider>
  )
}
