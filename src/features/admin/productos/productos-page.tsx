import { useCallback, useMemo, useState } from 'react'
import { IconTrash } from '@tabler/icons-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { DataTable, DataTableStatusFilter } from '@/components/data-table'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { ProductoDetailsModal } from './components/producto-details-modal'
import { createProductosColumns } from './components/productos-columns'
import { PRODUCTOS_COLUMNS, estadosProducto } from './data/data'
import type { EstadoProducto, MappedProducto } from './data/types'
import { useProductos } from './hooks/use-productos'

export function ProductosPage() {
  const {
    productos,
    loading,
    error,
    refreshProductos,
    eliminarProducto,
    cambiarEstadoProducto,
  } = useProductos()

  const [porEliminar, setPorEliminar] = useState<number[]>([])
  const [isDeleting, setIsDeleting] = useState(false)
  const [selectionToken, setSelectionToken] = useState(0)
  const [selectedProducto, setSelectedProducto] =
    useState<MappedProducto | null>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)

  const handleVer = useCallback((producto: MappedProducto) => {
    setSelectedProducto(producto)
    setDetailsOpen(true)
  }, [])

  const handleEliminar = useCallback(async (id: string) => {
    setPorEliminar([Number(id)])
  }, [])

  const handleCambiarEstado = useCallback(
    async (id: string, estado: EstadoProducto) => {
      await cambiarEstadoProducto(Number(id), estado)
      await refreshProductos()
    },
    [cambiarEstadoProducto, refreshProductos]
  )

  const columns = useMemo(
    () =>
      createProductosColumns(handleVer, handleEliminar, handleCambiarEstado),
    [handleVer, handleEliminar, handleCambiarEstado]
  )

  const confirmarEliminar = async () => {
    setIsDeleting(true)
    try {
      for (const id of porEliminar) {
        await eliminarProducto(id)
      }
      await refreshProductos()
      toast.success(`${porEliminar.length} producto(s) eliminado(s)`)
      setPorEliminar([])
      setSelectionToken((token) => token + 1)
    } catch {
      toast.error('No se pudieron eliminar los productos')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Main>
      <PageHeader
        title='Gestión de Productos'
        description='Administra la configuración de productos, precios y disponibilidad.'
      />

      <DataTable
        data={productos}
        columns={columns}
        loading={loading}
        error={error}
        onRetry={() => refreshProductos()}
        isRefreshing={loading}
        onRefresh={() => refreshProductos()}
        search={{
          columnId: PRODUCTOS_COLUMNS.nombre,
          placeholder: 'Buscar productos...',
        }}
        filters={(table) => (
          <DataTableStatusFilter
            table={table}
            columnId={PRODUCTOS_COLUMNS.estado}
            options={estadosProducto}
          />
        )}
        bulkActions={(selected) => (
          <Button
            size='sm'
            variant='destructive'
            onClick={() => setPorEliminar(selected.map((p) => p.id))}
          >
            <IconTrash className='mr-2 h-4 w-4' />
            Eliminar ({selected.length})
          </Button>
        )}
        enableRowSelection
        getRowId={(row) => String(row.id)}
        selectionResetToken={selectionToken}
        initialColumnVisibility={{ configuracion: false }}
        loadingCopy={{
          title: 'Cargando productos...',
          description: 'Estamos obteniendo el listado de productos.',
        }}
        emptyCopy={{
          title: 'No hay productos disponibles',
          description: 'No se encontraron productos con los filtros actuales.',
        }}
      />

      <ProductoDetailsModal
        producto={selectedProducto}
        open={detailsOpen}
        onOpenChange={(open) => {
          setDetailsOpen(open)
          if (!open) setSelectedProducto(null)
        }}
      />

      <ConfirmDialog
        open={porEliminar.length > 0}
        onOpenChange={(open) => {
          if (!open) setPorEliminar([])
        }}
        title='Eliminar producto(s)'
        desc={`¿Seguro que querés eliminar ${porEliminar.length} producto(s)? Esta acción no se puede deshacer.`}
        destructive
        isLoading={isDeleting}
        confirmText='Eliminar'
        handleConfirm={confirmarEliminar}
      />
    </Main>
  )
}
