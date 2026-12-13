import { useState } from 'react'
import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { Row } from '@tanstack/react-table'
import {
  IconEdit,
  IconTrash,
  IconEye,
  IconPackage,
  IconRefresh,
  IconCoins,
  IconWallet,
} from '@tabler/icons-react'
import { useAuth } from '@/stores/authStore'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ConfirmDialog } from '@/components/confirm-dialog'
import type { DuracionCartel, Producto } from '../data/schema'
import {
  useDeleteProducto,
  usePublicarProductoWithCommission,
  useVerificarProductoTieneCuentas,
  useRenovarProducto,
  useConfiguracionSistema,
  useVerificarSaldoSuficiente,
} from '../queries'
import {
  calcularCostoCartel,
  calcularEstadoExpiracion,
  calcularNuevaFechaExpiracion,
  etiquetaDuracionCartel,
  formatearFechaExpiracion,
} from '../utils/expiracion'
import { GestionarExistenciasModal } from './gestionar-existencias-modal'
import { ProductoFormDialog } from './producto-form'

interface DataTableRowActionsProps {
  row: Row<Producto>
}

// Componente para mostrar información de comisión y saldo
const InfoComisionCards = ({
  comisionFormateada,
  saldoFormateado,
  tienesSaldoSuficiente,
  saldoActual,
  comisionMonto,
}: {
  comisionFormateada: string
  saldoFormateado: string
  tienesSaldoSuficiente: boolean
  saldoActual: number
  comisionMonto: number
}) => {
  // Calcular saldo después de comisión (sin negativos)
  const saldoDespuesComision = Math.max(0, saldoActual - comisionMonto)
  const saldoDespuesFormateado = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(saldoDespuesComision)

  return (
    <div className='mt-4 flex gap-3'>
      <div className='flex-1 rounded-lg border border-orange-200 bg-orange-50 p-3'>
        <div className='mb-1 flex items-center gap-2'>
          <IconCoins className='h-4 w-4 text-orange-600' />
          <span className='text-sm font-medium text-orange-800'>
            Comisión a cobrar
          </span>
        </div>
        <div className='text-lg font-bold text-orange-900'>
          {comisionFormateada}
        </div>
      </div>

      <div
        className={`flex-1 ${tienesSaldoSuficiente ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'} rounded-lg border p-3`}
      >
        <div className='mb-1 flex items-center gap-2'>
          <IconWallet
            className={`h-4 w-4 ${tienesSaldoSuficiente ? 'text-green-600' : 'text-red-600'}`}
          />
          <span
            className={`text-sm font-medium ${tienesSaldoSuficiente ? 'text-green-800' : 'text-red-800'}`}
          >
            Tu saldo actual
          </span>
        </div>
        <div
          className={`text-lg font-bold ${tienesSaldoSuficiente ? 'text-green-900' : 'text-red-900'}`}
        >
          {saldoFormateado}
        </div>
        <div
          className={`mt-1 text-xs ${tienesSaldoSuficiente ? 'text-green-700' : 'text-red-700'}`}
        >
          Restante: {saldoDespuesFormateado}
        </div>
      </div>
    </div>
  )
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showPublishDialog, setShowPublishDialog] = useState(false)
  const [showRenovarDialog, setShowRenovarDialog] = useState(false)
  const [showExistenciasDialog, setShowExistenciasDialog] = useState(false)

  const deleteProducto = useDeleteProducto()
  const publicarProducto = usePublicarProductoWithCommission()
  const renovarProducto = useRenovarProducto()
  const { user } = useAuth()

  const producto = row.original
  const esBorrador = producto.estado === 'borrador'
  const esPublicado = producto.estado === 'publicado'
  const infoExpiracion = calcularEstadoExpiracion(
    producto.estado,
    producto.fecha_expiracion || null
  )
  // La renovación está disponible para cualquier producto publicado: extender el
  // vencimiento antes de tiempo acumula los días sobre la fecha actual de expiración.
  const puedeRenovar = esPublicado

  // Verificar si es un producto despublicado por vencimiento
  const esDespublicadoPorVencimiento =
    esBorrador &&
    producto.fecha_expiracion &&
    (() => {
      const ahora = new Date()
      const fechaExp = new Date(producto.fecha_expiracion)
      return fechaExp < ahora
    })()

  // Determinar texto del botón de publicación/renovación
  const textoBotonPublicar = esDespublicadoPorVencimiento
    ? 'Renovar producto'
    : 'Publicar producto'

  const duracionCartel = producto.duracion_cartel_dias ?? 30
  // El backend trata cualquier producto con expiración previa como renovación.
  const tipoCobro =
    producto.fecha_expiracion != null ? 'renovacion' : 'publicacion'

  // Obtener configuración del sistema para la comisión
  const { data: configuracion } = useConfiguracionSistema()

  // Obtener información del saldo del proveedor
  const { data: saldoInfo } = useVerificarSaldoSuficiente(
    user?.id ?? '',
    tipoCobro,
    duracionCartel
  )

  // Verificar si el producto tiene cuentas asociadas
  const { data: tieneCuentas, isLoading: verificandoCuentas } =
    useVerificarProductoTieneCuentas(producto.id)

  // Formatear valores monetarios
  const comisionPublicacion =
    saldoInfo?.comisionRequerida ??
    calcularCostoCartel(
      configuracion?.comision_publicacion_producto || 1.35,
      duracionCartel
    )
  const saldoActual = saldoInfo?.saldoActual || 0
  const tienesSaldoSuficiente = saldoInfo?.suficiente || false

  const comisionFormateada = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(comisionPublicacion)

  const saldoFormateado = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(saldoActual)

  // Costo fijo de renovación (sin escalar por duración) y saldo con separador
  // de miles, usados únicamente en el diálogo de renovación.
  const costoRenovacionFijo =
    configuracion?.comision_publicacion_producto ?? 1.35
  const costoRenovacionFormateado = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(costoRenovacionFijo)
  const saldoFormateadoMiles = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(saldoActual)

  const handleEdit = () => {
    setShowEditDialog(true)
  }

  const handleDelete = () => {
    setShowDeleteDialog(true)
  }

  const handlePublish = () => {
    setShowPublishDialog(true)
  }

  const handleGestionarExistencias = () => {
    setShowExistenciasDialog(true)
  }

  const handleRenovar = () => {
    setShowRenovarDialog(true)
  }

  const confirmDelete = () => {
    deleteProducto.mutate(producto.id, {
      onSuccess: () => {
        setShowDeleteDialog(false)
      },
    })
  }

  const confirmPublish = () => {
    if (!user?.id) return

    publicarProducto.mutate(
      { productoId: producto.id, proveedorId: user.id },
      {
        onSuccess: () => {
          setShowPublishDialog(false)
        },
      }
    )
  }

  const confirmRenovar = () => {
    if (!user?.id) return

    renovarProducto.mutate(
      { productoId: producto.id, proveedorId: user.id },
      {
        onSuccess: () => {
          setShowRenovarDialog(false)
        },
      }
    )
  }

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            variant='ghost'
            className='data-[state=open]:bg-muted flex h-8 w-8 p-0'
          >
            <DotsHorizontalIcon className='h-4 w-4' />
            <span className='sr-only'>Abrir menú</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-[180px]'>
          {esBorrador && (
            <>
              <DropdownMenuItem onClick={handlePublish}>
                <IconEye className='mr-2 h-4 w-4' />
                {textoBotonPublicar}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}
          {puedeRenovar && (
            <>
              <DropdownMenuItem onClick={handleRenovar}>
                <IconRefresh className='mr-2 h-4 w-4' />
                Renovar producto
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuItem onClick={handleGestionarExistencias}>
            <IconPackage className='mr-2 h-4 w-4' />
            Gestionar Existencias
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleEdit}>
            <IconEdit className='mr-2 h-4 w-4' />
            Editar
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className='text-red-600' onClick={handleDelete}>
            <IconTrash className='mr-2 h-4 w-4' />
            Eliminar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Modal de edición */}
      <ProductoFormDialog
        trigger={<div />} // Trigger vacío ya que manejamos la apertura manualmente
        defaultValues={{
          nombre: producto.nombre,
          precio_publico: producto.precio_publico,
          precio_vendedor: producto.precio_vendedor,
          precio_renovacion: producto.precio_renovacion ?? 0,
          categoria_id: producto.categoria_id,
          tiempo_uso: producto.tiempo_uso,
          duracion_cartel_dias: (producto.duracion_cartel_dias ??
            30) as DuracionCartel,
          nuevo: producto.nuevo,
          disponibilidad: producto.disponibilidad,
          estado: producto.estado,
          renovable: producto.renovable,
          descripcion: producto.descripcion ?? '',
          informacion: producto.informacion ?? '',
          condiciones: producto.condiciones ?? '',
          imagen_url: producto.imagen_url ?? '',
          descripcion_completa: producto.descripcion_completa ?? '',
          solicitud: producto.solicitud ?? '',
          muestra_disponibilidad_stock: producto.muestra_disponibilidad_stock,
          deshabilitar_boton_comprar: producto.deshabilitar_boton_comprar,
        }}
        title='Editar Producto'
        description='Modifica la información del producto.'
        productId={producto.id.toString()}
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
      />

      {/* Modal de confirmación de publicación */}
      <ConfirmDialog
        open={showPublishDialog}
        onOpenChange={setShowPublishDialog}
        title={
          esDespublicadoPorVencimiento
            ? '¿Renovar producto?'
            : '¿Publicar producto?'
        }
        desc={
          <div>
            <p className='text-muted-foreground mb-2 text-sm'>
              {esDespublicadoPorVencimiento
                ? `El producto será renovado por ${etiquetaDuracionCartel(duracionCartel)} y estará disponible para la venta.`
                : `Al publicar el producto, estará disponible para la venta por ${etiquetaDuracionCartel(duracionCartel)}.`}
            </p>
            <InfoComisionCards
              comisionFormateada={comisionFormateada}
              saldoFormateado={saldoFormateado}
              tienesSaldoSuficiente={tienesSaldoSuficiente}
              saldoActual={saldoActual}
              comisionMonto={comisionPublicacion}
            />
          </div>
        }
        confirmText={
          esDespublicadoPorVencimiento
            ? 'Renovar y cobrar comisión'
            : 'Publicar y cobrar comisión'
        }
        handleConfirm={confirmPublish}
        isLoading={publicarProducto.isPending}
      />

      {/* Modal de confirmación de renovación */}
      <ConfirmDialog
        open={showRenovarDialog}
        onOpenChange={setShowRenovarDialog}
        title='¿Renovar producto?'
        desc={
          <div>
            <p className='text-muted-foreground mb-2 text-sm'>
              Se extenderá el vencimiento por{' '}
              {etiquetaDuracionCartel(duracionCartel)} y el producto seguirá
              disponible para la venta.
            </p>
            <div className='text-muted-foreground mb-2 text-sm'>
              Estado actual: {infoExpiracion.mensaje}
            </div>
            {producto.fecha_expiracion && (
              <div className='text-muted-foreground mb-2 text-sm'>
                Nueva fecha de expiración:{' '}
                {formatearFechaExpiracion(
                  calcularNuevaFechaExpiracion(
                    producto.fecha_expiracion,
                    duracionCartel
                  )
                )}
              </div>
            )}
            <div className='mt-4 flex gap-3'>
              <div className='flex-1 rounded-lg border border-orange-200 bg-orange-50 p-3'>
                <div className='mb-1 flex items-center gap-2'>
                  <IconCoins className='h-4 w-4 text-orange-600' />
                  <span className='text-sm font-medium text-orange-800'>
                    Costo renovación
                  </span>
                </div>
                <div className='text-lg font-bold text-orange-900'>
                  {costoRenovacionFormateado}
                </div>
              </div>
              <div className='flex-1 rounded-lg border border-blue-200 bg-blue-50 p-3'>
                <div className='mb-1 flex items-center gap-2'>
                  <IconWallet className='h-4 w-4 text-blue-600' />
                  <span className='text-sm font-medium text-blue-800'>
                    Saldo actual
                  </span>
                </div>
                <div className='text-lg font-bold text-blue-900'>
                  {saldoFormateadoMiles}
                </div>
              </div>
            </div>
          </div>
        }
        confirmText='Renovar y cobrar comisión'
        handleConfirm={confirmRenovar}
        isLoading={renovarProducto.isPending}
      />
      {/* Modal de confirmación de eliminación */}
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title={tieneCuentas ? 'No se puede eliminar' : '¿Estás seguro?'}
        desc={
          tieneCuentas
            ? "No se puede eliminar este producto porque tiene cuentas de stock asociadas. Para eliminarlo, primero debes eliminar todas las cuentas desde 'Gestionar Existencias'."
            : 'Esta acción eliminará permanentemente el producto. Esta acción no se puede deshacer.'
        }
        confirmText={tieneCuentas ? 'Entendido' : 'Eliminar'}
        destructive={!tieneCuentas}
        handleConfirm={
          tieneCuentas ? () => setShowDeleteDialog(false) : confirmDelete
        }
        isLoading={verificandoCuentas || deleteProducto.isPending}
      />

      {/* Modal de gestión de existencias */}
      <GestionarExistenciasModal
        open={showExistenciasDialog}
        onOpenChange={setShowExistenciasDialog}
        producto={producto}
      />
    </>
  )
}
