import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/stores/authStore'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { DataTable } from '@/components/data-table'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { columns } from './components/columns'
import { PedidosFilters } from './components/pedidos-filters'
import type { Pedido } from './data/schema'
import { usePedidosTabla } from './hooks/use-pedidos-tabla'
import { useEliminarPedidosExpiradosEnBloque } from './queries'

export function PedidosPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [porEliminar, setPorEliminar] = useState<Pedido[] | null>(null)
  const [selectionToken, setSelectionToken] = useState(0)
  const { mutate: eliminarPedidos, isPending } =
    useEliminarPedidosExpiradosEnBloque()

  const {
    rows,
    total,
    isLoading,
    pagination,
    sorting,
    columnFilters,
    globalFilter,
    onPaginationChange,
    onSortingChange,
    onColumnFiltersChange,
    onGlobalFilterChange,
  } = usePedidosTabla(user?.id)

  const handleRefresh = () => {
    if (!user?.id) return
    queryClient.invalidateQueries({
      queryKey: ['pedidos', 'proveedor', user.id],
    })
  }

  const confirmarEliminar = () => {
    if (!porEliminar) return

    const ids = porEliminar.map((pedido) => pedido.id).filter(Boolean)
    const stockProductoIds = porEliminar
      .map((pedido) => pedido.stock_producto_id)
      .filter((id): id is number => id !== null)

    if (ids.length === 0) {
      setPorEliminar(null)
      return
    }

    eliminarPedidos(
      {
        ids,
        stockProductoIds:
          stockProductoIds.length > 0 ? stockProductoIds : undefined,
      },
      {
        onSettled: () => {
          setPorEliminar(null)
          setSelectionToken((token) => token + 1)
        },
      }
    )
  }

  return (
    <Main>
      <PageHeader
        title='Pedidos'
        description='Gestiona todos los pedidos y ventas de tus productos.'
      />

      <DataTable
        columns={columns}
        data={rows}
        total={total}
        loading={isLoading}
        pagination={pagination}
        onPaginationChange={onPaginationChange}
        sorting={sorting}
        onSortingChange={onSortingChange}
        columnFilters={columnFilters}
        onColumnFiltersChange={onColumnFiltersChange}
        globalFilter={globalFilter}
        onGlobalFilterChange={onGlobalFilterChange}
        onRefresh={handleRefresh}
        isRefreshing={isLoading}
        search={{
          global: true,
          placeholder: 'Buscar por vendedor, teléfono o email...',
        }}
        filters={(table) => <PedidosFilters table={table} />}
        enableRowSelection
        getRowId={(row) => String(row.id)}
        selectionResetToken={selectionToken}
        initialColumnVisibility={{ producto_id: false }}
        columnVisibilityStorageKey='proveedor-pedidos-columnas'
        bulkActions={(selectedRows) => (
          <Button
            variant='outline'
            size='sm'
            className='text-destructive h-8'
            onClick={() => setPorEliminar(selectedRows)}
          >
            Eliminar ({selectedRows.length}) seleccionado
            {selectedRows.length !== 1 ? 's' : ''}
          </Button>
        )}
        loadingCopy={{
          title: 'Cargando pedidos...',
          description: 'Estamos obteniendo tus pedidos y ventas.',
        }}
        emptyCopy={{
          title: 'No hay pedidos disponibles',
          description: 'No se encontraron pedidos con los filtros actuales.',
        }}
      />

      <ConfirmDialog
        open={!!porEliminar}
        onOpenChange={(open) => {
          if (!open) setPorEliminar(null)
        }}
        title='¿Eliminar pedidos seleccionados?'
        desc={`Esta acción eliminará permanentemente ${porEliminar?.length ?? 0} pedido(s) seleccionado(s). Esta acción no se puede deshacer.`}
        confirmText='Eliminar'
        destructive
        handleConfirm={confirmarEliminar}
        isLoading={isPending}
      />
    </Main>
  )
}
