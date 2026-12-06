import { useMemo, useState } from 'react'
import { IconPlus } from '@tabler/icons-react'
import { toast } from 'sonner'
import { useAuth } from '@/stores/authStore'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/confirm-dialog'
import {
  DataTable,
  DataTableFacetedFilter,
  DataTableStatusFilter,
} from '@/components/data-table'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { ImapConfigDialog } from '@/features/proveedor/pedidos/components/imap-config-dialog'
import { ComprasCodigoDialog } from '@/features/vendedor/compras/components/compras-codigo-dialog'
import { EditarStockModal } from '../productos/components/editar-stock-modal'
import { AgregarStockStockModal } from './components/agregar-stock-stock-modal'
import { createStockColumns } from './components/stock-columns'
import { STOCK_COLUMNS, estadosStock, tiposStock } from './data/data'
import type { StockRow } from './data/types'
import { useStockTabla } from './hooks/use-stock-tabla'
import { useDeleteStockProducto, useUpdateStockProducto } from './queries/index'

type BulkAction =
  | { type: 'delete'; ids: number[] }
  | { type: 'publicar'; ids: number[] }
  | { type: 'despublicar'; ids: number[] }

export function StockPage() {
  const { user } = useAuth()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showAgregarStockDialog, setShowAgregarStockDialog] = useState(false)
  const [showEditarStockDialog, setShowEditarStockDialog] = useState(false)
  const [showAdvertenciaDialog, setShowAdvertenciaDialog] = useState(false)
  const [showImapDialog, setShowImapDialog] = useState(false)
  const [showCodigoDialog, setShowCodigoDialog] = useState(false)
  const [selectedStock, setSelectedStock] = useState<StockRow | null>(null)
  const [bulkAction, setBulkAction] = useState<BulkAction | null>(null)
  // Se incrementa tras una acción masiva para limpiar la selección de la tabla
  const [selectionToken, setSelectionToken] = useState(0)

  // Estado de la tabla + datos paginados desde el RPC
  const {
    rows,
    total,
    isLoading,
    error,
    pagination,
    sorting,
    columnFilters,
    globalFilter,
    onPaginationChange,
    onSortingChange,
    onColumnFiltersChange,
    onGlobalFilterChange,
  } = useStockTabla(user?.id)
  const deleteStockMutation = useDeleteStockProducto()
  const updateStockMutation = useUpdateStockProducto()

  const handleDelete = (stock: StockRow) => {
    setSelectedStock(stock)
    setShowDeleteDialog(true)
  }

  const handleEdit = (stock: StockRow) => {
    setSelectedStock(stock)
    setShowEditarStockDialog(true)
  }

  const confirmDelete = () => {
    if (!selectedStock) return

    deleteStockMutation.mutate(
      { id: selectedStock.id, productoId: selectedStock.producto_id },
      {
        onSuccess: () => {
          setShowDeleteDialog(false)
          setSelectedStock(null)
        },
      }
    )
  }

  const handlePublicar = (stock: StockRow) => {
    // No se puede publicar stock de un producto que sigue en borrador
    if (stock.producto?.estado !== 'publicado') {
      setSelectedStock(stock)
      setShowAdvertenciaDialog(true)
      return
    }

    setBulkAction({ type: 'publicar', ids: [stock.id] })
  }

  const handleDespublicar = (stock: StockRow) => {
    setBulkAction({ type: 'despublicar', ids: [stock.id] })
  }

  const handleConfigurarImap = (stock: StockRow) => {
    setSelectedStock(stock)
    setShowImapDialog(true)
  }

  const handleObtenerCodigo = (stock: StockRow) => {
    setSelectedStock(stock)
    setShowCodigoDialog(true)
  }

  const handleDeleteSelected = (ids: number[]) => {
    const hasVendidoItems = rows.some(
      (item) => ids.includes(item.id) && item.estado === 'vendido'
    )

    if (hasVendidoItems) {
      toast.error('No se pueden eliminar elementos vendidos', {
        description:
          'Algunos de los elementos seleccionados ya están vendidos y no se pueden eliminar.',
      })
      return
    }

    setBulkAction({ type: 'delete', ids })
  }

  const confirmBulkAction = async () => {
    if (!bulkAction) return

    const { ids } = bulkAction

    try {
      if (bulkAction.type === 'delete') {
        const items = rows.filter((item) => ids.includes(item.id))
        await Promise.all(
          items.map((item) =>
            deleteStockMutation.mutateAsync({
              id: item.id,
              productoId: item.producto_id,
            })
          )
        )
        toast.success('Elementos eliminados correctamente')
      } else {
        const publicado = bulkAction.type === 'publicar'
        await Promise.all(
          ids.map((id) =>
            updateStockMutation.mutateAsync({ id, updates: { publicado } })
          )
        )
        toast.success(
          publicado
            ? 'Elementos publicados correctamente'
            : 'Elementos despublicados correctamente'
        )
      }
    } catch {
      toast.error(
        bulkAction.type === 'delete'
          ? 'Error al eliminar algunos elementos'
          : `Error al ${bulkAction.type} algunos elementos`
      )
    } finally {
      setBulkAction(null)
      setSelectionToken((token) => token + 1)
    }
  }

  const stockEstaVendido = selectedStock?.estado === 'vendido'

  const columns = useMemo(
    () =>
      createStockColumns({
        onEdit: handleEdit,
        onDelete: handleDelete,
        onPublicar: handlePublicar,
        onDespublicar: handleDespublicar,
        onObtenerCodigo: handleObtenerCodigo,
        onConfigurarImap: handleConfigurarImap,
        isUpdating: updateStockMutation.isPending,
      }),
    [updateStockMutation.isPending]
  )

  if (error) {
    return (
      <Main>
        <Alert variant='destructive'>
          <AlertDescription>
            Error al cargar el stock. Por favor, intenta nuevamente.
          </AlertDescription>
        </Alert>
      </Main>
    )
  }

  const bulkCopy =
    bulkAction?.type === 'delete'
      ? {
          title: '¿Eliminar existencias?',
          desc: `Se eliminarán permanentemente ${bulkAction.ids.length} existencia(s). Esta acción no se puede deshacer.`,
          confirmText: 'Eliminar',
        }
      : {
          title:
            bulkAction?.type === 'publicar'
              ? '¿Publicar existencias?'
              : '¿Despublicar existencias?',
          desc:
            bulkAction?.type === 'publicar'
              ? `${bulkAction?.ids.length ?? 0} existencia(s) aparecerán en el conteo de stock disponible para los clientes.`
              : `${bulkAction?.ids.length ?? 0} existencia(s) se ocultarán del conteo de stock disponible para los clientes.`,
          confirmText:
            bulkAction?.type === 'publicar' ? 'Publicar' : 'Despublicar',
        }

  return (
    <>
      <Main>
        <PageHeader
          title='Gestión de Stock'
          description='Administra todas las existencias de tus productos desde un solo lugar.'
          actions={
            <Button onClick={() => setShowAgregarStockDialog(true)}>
              <IconPlus size={16} className='mr-2' />
              Agregar Stock
            </Button>
          }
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
          search={{ global: true, placeholder: 'Buscar stock...' }}
          columnVisibilityStorageKey='proveedor-stock-columnas'
          filters={(table) => (
            <>
              <DataTableFacetedFilter
                table={table}
                columnId={STOCK_COLUMNS.tipo}
                title='Tipo'
                options={tiposStock}
                multiple={false}
              />
              <DataTableStatusFilter
                table={table}
                columnId={STOCK_COLUMNS.estado}
                options={estadosStock}
              />
            </>
          )}
          enableRowSelection
          getRowId={(row) => String(row.id)}
          selectionResetToken={selectionToken}
          bulkActions={(selectedRows) => (
            <>
              <Button
                variant='outline'
                size='sm'
                className='h-8'
                onClick={() =>
                  setBulkAction({
                    type: 'publicar',
                    ids: selectedRows.map((row) => row.id),
                  })
                }
              >
                Publicar
              </Button>
              <Button
                variant='outline'
                size='sm'
                className='h-8'
                onClick={() =>
                  setBulkAction({
                    type: 'despublicar',
                    ids: selectedRows.map((row) => row.id),
                  })
                }
              >
                Despublicar
              </Button>
              <Button
                variant='outline'
                size='sm'
                className='text-destructive h-8'
                onClick={() =>
                  handleDeleteSelected(selectedRows.map((row) => row.id))
                }
              >
                Eliminar
              </Button>
            </>
          )}
          loadingCopy={{
            title: 'Cargando stock...',
            description: 'Estamos obteniendo las existencias de tus productos.',
          }}
          emptyCopy={{
            title: 'No hay stock disponible',
            description: 'Aún no has agregado ningún stock a tus productos.',
          }}
        />
      </Main>

      {/* Modal de confirmación de eliminación */}
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title={
          stockEstaVendido ? 'No se puede eliminar' : '¿Eliminar existencia?'
        }
        desc={
          stockEstaVendido
            ? 'No se puede eliminar esta cuenta porque ya está vendida y tiene referencias en el sistema. Las cuentas vendidas deben permanecer en el historial.'
            : 'Esta acción eliminará permanentemente esta existencia del stock. Esta acción no se puede deshacer.'
        }
        confirmText={stockEstaVendido ? 'Entendido' : 'Eliminar'}
        destructive={!stockEstaVendido}
        handleConfirm={
          stockEstaVendido ? () => setShowDeleteDialog(false) : confirmDelete
        }
        isLoading={deleteStockMutation.isPending}
      />

      {/* Modal para agregar nuevo stock */}
      <AgregarStockStockModal
        open={showAgregarStockDialog}
        onOpenChange={setShowAgregarStockDialog}
      />

      {/* Modal para editar stock */}
      <EditarStockModal
        open={showEditarStockDialog}
        onOpenChange={(open) => {
          setShowEditarStockDialog(open)
          if (!open) setSelectedStock(null)
        }}
        stock={selectedStock}
      />

      {/* Confirmación de acciones masivas (publicar, despublicar, eliminar) */}
      <ConfirmDialog
        open={!!bulkAction}
        onOpenChange={(open) => {
          if (!open) setBulkAction(null)
        }}
        title={bulkCopy.title}
        desc={bulkCopy.desc}
        confirmText={bulkCopy.confirmText}
        destructive={bulkAction?.type === 'delete'}
        handleConfirm={confirmBulkAction}
        isLoading={
          deleteStockMutation.isPending || updateStockMutation.isPending
        }
      />

      {/* Modal de advertencia para productos en borrador */}
      <ConfirmDialog
        open={showAdvertenciaDialog}
        onOpenChange={(open) => {
          setShowAdvertenciaDialog(open)
          if (!open) setSelectedStock(null)
        }}
        title='No se puede publicar stock'
        desc={
          <div>
            <p className='text-muted-foreground mb-3 text-sm'>
              No puedes publicar cuentas de stock porque el producto{' '}
              <span className='font-semibold'>
                "{selectedStock?.producto?.nombre}"
              </span>{' '}
              está en estado <span className='font-semibold'>BORRADOR</span>.
            </p>
            <div className='bg-muted rounded-lg border p-3'>
              <span className='text-sm font-medium'>
                Para publicar stock necesitas:
              </span>
              <ol className='text-muted-foreground ml-4 list-decimal space-y-1 text-sm'>
                <li>Ir a la sección de productos</li>
                <li>
                  Publicar el producto "{selectedStock?.producto?.nombre}"
                </li>
                <li>Luego podrás publicar las cuentas de stock individuales</li>
              </ol>
            </div>
          </div>
        }
        confirmText='Entendido'
        handleConfirm={() => setShowAdvertenciaDialog(false)}
        isLoading={false}
      />

      {/* Diálogo de configuración IMAP de la cuenta */}
      {selectedStock && (
        <ImapConfigDialog
          key={`imap-config-${selectedStock.id}`}
          open={showImapDialog}
          onOpenChange={(open) => {
            setShowImapDialog(open)
            if (!open) setSelectedStock(null)
          }}
          stockProductoId={selectedStock.id}
          email={selectedStock.email}
          estado={{
            configurado: selectedStock.imap_configurado,
            plataforma: selectedStock.imap_plataforma,
            host: selectedStock.imap_host,
            port: selectedStock.imap_port,
            usuario: selectedStock.imap_usuario,
            ssl: selectedStock.imap_ssl,
          }}
        />
      )}

      {/* Diálogo para obtener el código de verificación de la compra */}
      {selectedStock && (
        <ComprasCodigoDialog
          key={`codigo-${selectedStock.id}`}
          open={showCodigoDialog}
          onOpenChange={(open) => {
            setShowCodigoDialog(open)
            if (!open) setSelectedStock(null)
          }}
          compraId={selectedStock.compra_id ?? undefined}
          email={selectedStock.email}
        />
      )}
    </>
  )
}
