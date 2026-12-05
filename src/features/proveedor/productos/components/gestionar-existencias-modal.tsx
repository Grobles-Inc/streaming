import { useState } from 'react'
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconPackage,
  IconEye,
  IconEyeOff,
  IconDots,
  IconLoader2,
} from '@tabler/icons-react'
import type { Database } from '@/types/supabase'
import { cn } from '@/lib/utils'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { CustomEmpty } from '@/components/custom-empty'
import type { Producto } from '../data/schema'
import {
  useBulkExistencias,
  type BulkAccion,
} from '../hooks/use-bulk-existencias'
import {
  useStockProductosByProductoId,
  useDeleteStockProducto,
  useUpdateStockProducto,
} from '../queries'
import { AgregarStockModal } from './agregar-stock-modal'
import { EditarStockModal } from './editar-stock-modal'
import { GestionarExistenciasBulkActions } from './gestionar-existencias-bulk-actions'

type StockProducto = Database['public']['Tables']['stock_productos']['Row']

interface GestionarExistenciasModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  producto: Producto
}

export function GestionarExistenciasModal({
  open,
  onOpenChange,
  producto,
}: GestionarExistenciasModalProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showPublicarDialog, setShowPublicarDialog] = useState(false)
  const [showDespublicarDialog, setShowDespublicarDialog] = useState(false)
  const [showAgregarStockDialog, setShowAgregarStockDialog] = useState(false)
  const [showEditarStockDialog, setShowEditarStockDialog] = useState(false)
  const [showAdvertenciaDialog, setShowAdvertenciaDialog] = useState(false)
  const [selectedStock, setSelectedStock] = useState<StockProducto | null>(null)
  const [bulkAction, setBulkAction] = useState<BulkAccion | null>(null)
  const [modalPrincipalCerrado, setModalPrincipalCerrado] = useState(false)

  const {
    data: stockItems,
    isLoading,
    error,
  } = useStockProductosByProductoId(producto.id)
  const deleteStockMutation = useDeleteStockProducto()
  const updateStockMutation = useUpdateStockProducto()

  // Verificar si el producto está publicado
  const productoEstaPublicado = producto.estado === 'publicado'

  const bulk = useBulkExistencias({
    productoEstaPublicado,
    stockItems: stockItems ?? [],
  })

  const handleDelete = (stock: StockProducto) => {
    setSelectedStock(stock)
    setModalPrincipalCerrado(true)
    onOpenChange(false) // Cerrar modal principal
    setShowDeleteDialog(true)
  }

  const handleEdit = (stock: StockProducto) => {
    setSelectedStock(stock)
    setModalPrincipalCerrado(true)
    onOpenChange(false) // Cerrar modal principal
    setShowEditarStockDialog(true)
  }

  const handleAgregarStock = () => {
    setModalPrincipalCerrado(true)
    onOpenChange(false) // Cerrar modal principal
    setShowAgregarStockDialog(true)
  }

  const confirmDelete = () => {
    if (!selectedStock) return

    deleteStockMutation.mutate(
      { id: selectedStock.id, productoId: producto.id },
      {
        onSuccess: () => {
          setShowDeleteDialog(false)
          setSelectedStock(null)
          // Reabrir modal principal
          setModalPrincipalCerrado(false)
          onOpenChange(true)
        },
      }
    )
  }

  const handleCloseSubModals = () => {
    setShowDeleteDialog(false)
    setShowAgregarStockDialog(false)
    setShowEditarStockDialog(false)
    setSelectedStock(null)
    // Reabrir modal principal
    setModalPrincipalCerrado(false)
    onOpenChange(true)
  }

  const handlePublicar = (stock: StockProducto) => {
    if (!productoEstaPublicado) {
      setSelectedStock(stock)
      setShowAdvertenciaDialog(true)
      return
    }

    setSelectedStock(stock)
    setShowPublicarDialog(true)
  }

  const handleDespublicar = (stock: StockProducto) => {
    setSelectedStock(stock)
    setShowDespublicarDialog(true)
  }

  const confirmPublicar = () => {
    if (!selectedStock) return

    updateStockMutation.mutate(
      {
        id: selectedStock.id,
        updates: { publicado: true },
      },
      {
        onSuccess: () => {
          setShowPublicarDialog(false)
          setSelectedStock(null)
        },
      }
    )
  }

  const confirmDespublicar = () => {
    if (!selectedStock) return

    updateStockMutation.mutate(
      {
        id: selectedStock.id,
        updates: { publicado: false },
      },
      {
        onSuccess: () => {
          setShowDespublicarDialog(false)
          setSelectedStock(null)
        },
      }
    )
  }

  // === Acciones en lote ===
  const handleBulkPublicar = () => {
    // Sin producto publicado no se puede publicar stock (misma regla individual)
    if (!productoEstaPublicado) {
      setShowAdvertenciaDialog(true)
      return
    }
    setBulkAction('publicar')
  }

  const handleBulkDespublicar = () => {
    setBulkAction('despublicar')
  }

  const handleBulkEliminar = () => {
    setBulkAction('eliminar')
  }

  const confirmBulkAction = () => {
    if (bulkAction === 'publicar') void bulk.publicar()
    if (bulkAction === 'despublicar') void bulk.despublicar()
    if (bulkAction === 'eliminar') void bulk.eliminar()
    setBulkAction(null)
  }

  // Verificar si el stock seleccionado está vendido
  const stockEstaVendido = selectedStock?.estado === 'vendido'

  // Configuración del diálogo de confirmación según la acción en lote
  const bulkConfigs = {
    publicar: {
      title: '¿Publicar existencias?',
      desc: `Se publicarán ${bulk.publicablesCount} existencia(s). Las que ya estaban publicadas se omitirán.`,
      confirmText: 'Publicar',
      destructive: false,
    },
    despublicar: {
      title: '¿Despublicar existencias?',
      desc: `Se despublicarán ${bulk.despublicablesCount} existencia(s). Las que ya estaban sin publicar se omitirán.`,
      confirmText: 'Despublicar',
      destructive: false,
    },
    eliminar: {
      title: '¿Eliminar existencias?',
      desc: `Se eliminarán ${bulk.eliminablesCount} existencia(s).${
        bulk.vendidosCount > 0
          ? ` ${bulk.vendidosCount} vendida(s) no se eliminarán.`
          : ''
      }`,
      confirmText: 'Eliminar',
      destructive: true,
    },
  } satisfies Record<
    BulkAccion,
    {
      title: string
      desc: string
      confirmText: string
      destructive: boolean
    }
  >

  const bulkConfig = bulkConfigs[bulkAction ?? 'publicar']

  const getEstadoBadge = (estado: string) => {
    const colors = {
      disponible: 'bg-green-50 text-green-700 border-green-200',
      vendido: 'bg-red-50 text-red-700 border-red-200',
    }

    return (
      <Badge
        variant='outline'
        className={cn(
          'text-xs',
          colors[estado as keyof typeof colors] ||
            'border-gray-200 bg-gray-50 text-gray-700'
        )}
      >
        {estado === 'disponible' ? 'Disponible' : 'Vendido'}
      </Badge>
    )
  }

  const getTipoBadge = (tipo: string) => {
    const colors = {
      cuenta: 'bg-blue-50 text-blue-700 border-blue-200',
      perfiles: 'bg-purple-50 text-purple-700 border-purple-200',
      combo: 'bg-orange-50 text-orange-700 border-orange-200',
    }

    return (
      <Badge
        variant='outline'
        className={cn(
          'text-xs',
          colors[tipo as keyof typeof colors] ||
            'border-gray-200 bg-gray-50 text-gray-700'
        )}
      >
        {tipo === 'cuenta'
          ? 'Cuenta'
          : tipo === 'perfiles'
            ? 'Perfiles'
            : 'Combo'}
      </Badge>
    )
  }

  const getSoporteBadge = (soporte: string) => {
    const colors = {
      activo: 'bg-green-50 text-green-700 border-green-200',
      vencido: 'bg-red-50 text-red-700 border-red-200',
      soporte: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    }

    return (
      <Badge
        variant='outline'
        className={cn(
          'text-xs',
          colors[soporte as keyof typeof colors] ||
            'border-gray-200 bg-gray-50 text-gray-700'
        )}
      >
        {soporte === 'activo'
          ? 'Activo'
          : soporte === 'vencido'
            ? 'Vencido'
            : 'Soporte'}
      </Badge>
    )
  }

  return (
    <>
      <Dialog
        open={open && !modalPrincipalCerrado}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) bulk.clearSelection()
          onOpenChange(nextOpen)
        }}
      >
        <DialogContent className='flex !max-h-[150vh] !max-w-[90vw] flex-col overflow-hidden'>
          <DialogHeader>
            <DialogTitle className='flex items-center gap-2'>
              Stock de Cuentas
            </DialogTitle>
          </DialogHeader>

          <div className='flex flex-1 flex-col overflow-hidden'>
            {/* Barra de acciones en lote */}
            {bulk.hasSelection && (
              <div className='mb-4'>
                <GestionarExistenciasBulkActions
                  selectedCount={bulk.selectedCount}
                  isPending={bulk.isPending}
                  onPublicar={handleBulkPublicar}
                  onDespublicar={handleBulkDespublicar}
                  onEliminar={handleBulkEliminar}
                />
              </div>
            )}

            {/* Botón para agregar nuevo stock */}
            <div className='mb-4'>
              <Button onClick={handleAgregarStock}>
                <IconPlus size={16} className='mr-2' />
                Agregar Stock
              </Button>
            </div>

            {/* Tabla de stock */}
            {isLoading ? (
              <div className='flex flex-col items-center gap-6 p-4'>
                <CustomEmpty
                  title='Cargando existencias...'
                  description='Estamos obteniendo el stock del producto.'
                  icon={<IconLoader2 className='size-10 animate-spin' />}
                />
              </div>
            ) : error ? (
              <Alert variant='destructive' className='m-4'>
                <AlertDescription>
                  Error al cargar las existencias. Por favor, intenta
                  nuevamente.
                </AlertDescription>
              </Alert>
            ) : stockItems && stockItems.length > 0 ? (
              <div className='max-h-[400px] overflow-auto'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='w-10 lg:h-14'>
                        <Checkbox
                          checked={
                            bulk.allSelected ||
                            (bulk.someSelected && 'indeterminate')
                          }
                          onCheckedChange={(value) => bulk.toggleAll(!!value)}
                          aria-label='Seleccionar todo'
                          className='translate-y-[2px]'
                        />
                      </TableHead>
                      <TableHead>ID</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Clave</TableHead>
                      <TableHead>Perfil</TableHead>
                      <TableHead>PIN</TableHead>
                      <TableHead>URL</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Soporte</TableHead>
                      <TableHead>Publicado</TableHead>
                      <TableHead>Creado</TableHead>
                      <TableHead>Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stockItems.map((stock: StockProducto) => (
                      <TableRow
                        key={stock.id}
                        data-state={bulk.isSelected(stock.id) && 'selected'}
                        className='h-12 lg:h-16'
                      >
                        <TableCell className='w-10 lg:p-3'>
                          <Checkbox
                            checked={bulk.isSelected(stock.id)}
                            onCheckedChange={(value) =>
                              bulk.toggleOne(stock.id, !!value)
                            }
                            aria-label='Seleccionar fila'
                            className='translate-y-[2px]'
                          />
                        </TableCell>
                        <TableCell className='font-mono text-sm lg:text-base'>
                          #{stock.id}
                        </TableCell>
                        <TableCell className='max-w-32 lg:max-w-48'>
                          {getTipoBadge(stock.tipo)}
                        </TableCell>
                        <TableCell className='max-w-24 lg:max-w-40'>
                          <div
                            className='truncate'
                            title={stock.email || 'N/A'}
                          >
                            {stock.email || 'N/A'}
                          </div>
                        </TableCell>
                        <TableCell className='max-w-24 lg:max-w-40'>
                          <div
                            className='truncate font-mono text-sm'
                            title={stock.clave || 'N/A'}
                          >
                            {stock.clave || 'N/A'}
                          </div>
                        </TableCell>
                        <TableCell className='max-w-24 lg:max-w-40'>
                          <div
                            className='truncate'
                            title={stock.perfil || 'N/A'}
                          >
                            {stock.perfil || 'N/A'}
                          </div>
                        </TableCell>
                        <TableCell className='font-mono text-sm lg:text-base'>
                          {stock.pin || 'N/A'}
                        </TableCell>
                        <TableCell className='max-w-32 lg:max-w-48'>
                          {stock.url ? (
                            <a
                              href={stock.url}
                              target='_blank'
                              rel='noopener noreferrer'
                              className='block truncate text-sm text-blue-600 hover:underline lg:text-base'
                              title={stock.url}
                            >
                              {stock.url}
                            </a>
                          ) : (
                            'N/A'
                          )}
                        </TableCell>
                        <TableCell>{getEstadoBadge(stock.estado)}</TableCell>
                        <TableCell className='lg:text-sm'>
                          {getSoporteBadge(stock.soporte_stock_producto)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant='outline'
                            className={cn(
                              'text-xs lg:text-sm',
                              stock.publicado
                                ? 'border-green-200 bg-green-50 text-green-700'
                                : 'border-red-200 bg-red-50 text-red-700'
                            )}
                          >
                            {stock.publicado ? 'Publicado' : 'Sin Publicar'}
                          </Badge>
                        </TableCell>
                        <TableCell className='text-muted-foreground text-sm lg:text-base'>
                          {new Date(stock.created_at).toLocaleDateString(
                            'es-ES'
                          )}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant='ghost'
                                className='data-[state=open]:bg-muted flex h-8 w-8 p-0 lg:h-10 lg:w-10'
                              >
                                <IconDots className='h-4 w-4 lg:h-5 lg:w-5' />
                                <span className='sr-only'>Abrir menú</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align='end'
                              className='w-[160px] lg:w-[200px]'
                            >
                              {stock.publicado ? (
                                <DropdownMenuItem
                                  onClick={() => handleDespublicar(stock)}
                                  disabled={updateStockMutation.isPending}
                                >
                                  <IconEyeOff className='mr-2 h-4 lg:mr-3 lg:h-4 lg:w-4' />
                                  Despublicar
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onClick={() => handlePublicar(stock)}
                                  disabled={updateStockMutation.isPending}
                                  className={
                                    !productoEstaPublicado ? 'text-red-500' : ''
                                  }
                                >
                                  <IconEye className='mr-2 h-4 lg:mr-3 lg:h-4 lg:w-4' />
                                  Publicar {!productoEstaPublicado}
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleEdit(stock)}
                              >
                                <IconEdit className='mr-2 h-4 lg:mr-3 lg:h-4 lg:w-4' />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className='text-red-600'
                                onClick={() => handleDelete(stock)}
                              >
                                <IconTrash className='mr-2 h-4 lg:mr-3 lg:h-4 lg:w-4' />
                                Eliminar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className='flex flex-col items-center gap-6 py-12'>
                <CustomEmpty
                  title='No hay existencias'
                  description='Este producto no tiene stock agregado aún.'
                  icon={<IconPackage className='size-10' />}
                />
                <Button onClick={() => setShowAgregarStockDialog(true)}>
                  <IconPlus size={16} className='mr-2' />
                  Agregar Primera Existencia
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de confirmación de acciones en lote */}
      <ConfirmDialog
        open={bulkAction !== null}
        onOpenChange={(open) => {
          if (!open) setBulkAction(null)
        }}
        title={bulkConfig.title}
        desc={bulkConfig.desc}
        confirmText={bulkConfig.confirmText}
        destructive={bulkConfig.destructive}
        handleConfirm={confirmBulkAction}
        isLoading={bulk.isPending}
      />

      {/* Modal de confirmación de eliminación */}
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={(open) => {
          if (!open) handleCloseSubModals()
        }}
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
      <AgregarStockModal
        open={showAgregarStockDialog}
        onOpenChange={(open) => {
          if (!open) handleCloseSubModals()
        }}
        productoId={producto.id}
      />

      {/* Modal para editar stock */}
      <EditarStockModal
        open={showEditarStockDialog}
        onOpenChange={(open) => {
          if (!open) handleCloseSubModals()
        }}
        stock={selectedStock}
      />

      {/* Modal de confirmación para publicar */}
      <ConfirmDialog
        open={showPublicarDialog}
        onOpenChange={(open) => {
          setShowPublicarDialog(open)
          if (!open) setSelectedStock(null)
        }}
        title='¿Publicar existencia?'
        desc={`¿Estás seguro de que deseas publicar esta existencia? Aparecerá en el conteo de stock disponible para los clientes.`}
        confirmText='Publicar'
        handleConfirm={confirmPublicar}
        isLoading={updateStockMutation.isPending}
      />

      {/* Modal de confirmación para despublicar */}
      <ConfirmDialog
        open={showDespublicarDialog}
        onOpenChange={(open) => {
          setShowDespublicarDialog(open)
          if (!open) setSelectedStock(null)
        }}
        title='¿Despublicar existencia?'
        desc={`¿Estás seguro de que deseas despublicar esta existencia? Se ocultará del conteo de stock disponible para los clientes.`}
        confirmText='Despublicar'
        handleConfirm={confirmDespublicar}
        isLoading={updateStockMutation.isPending}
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
              No puedes publicar cuentas de stock porque el producto está en
              estado{' '}
              <span className='font-semibold text-orange-600'>BORRADOR</span>.
            </p>
            <div className='rounded-lg border border-orange-200 bg-orange-50 p-3'>
              <div className='mb-2 flex items-center gap-2'>
                <span className='text-sm font-medium text-orange-800'>
                  Para publicar stock necesitas:
                </span>
              </div>
              <ol className='ml-4 list-decimal space-y-1 text-sm text-orange-700'>
                <li>
                  Primero publicar el producto desde la tabla de productos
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
    </>
  )
}
