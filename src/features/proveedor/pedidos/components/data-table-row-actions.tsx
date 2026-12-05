import { useState } from 'react'
import { Row } from '@tanstack/react-table'
import {
  IconEdit,
  IconHeadset,
  IconServerCog,
  IconServerOff,
  IconTrash,
} from '@tabler/icons-react'
import { EllipsisVertical } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/utils/error-message'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Pedido } from '../data/schema'
import { SoporteCompra } from '../data/types'
import { useDeleteImapConfig, useEliminarPedidoExpirado } from '../queries'
import {
  calcularDiasRestantes,
  calcularFechaExpiracion,
} from '../utils/fecha-utils'
import { EditAccountModal } from './edit-account-modal'
import { ImapConfigDialog } from './imap-config-dialog'
import { SoporteModal } from './soporte-modal'

interface DataTableRowActionsProps<TData> {
  row: Row<TData>
}

export function DataTableRowActions<TData>({
  row,
}: DataTableRowActionsProps<TData>) {
  const [showSoporteModal, setShowSoporteModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showImapDialog, setShowImapDialog] = useState(false)
  const [showDeleteImapDialog, setShowDeleteImapDialog] = useState(false)
  const pedido = row.original as Pedido
  const eliminarPedidoExpirado = useEliminarPedidoExpirado()
  const eliminarImapConfig = useDeleteImapConfig()

  // Convertir Pedido a SoporteCompra para el modal
  const soporteCompra: SoporteCompra = {
    id: String(pedido.id || ''),
    proveedor_id: pedido.proveedor_id || '',
    producto_id: Number(pedido.producto_id || 0),
    vendedor_id: pedido.vendedor_id || null,
    stock_producto_id: pedido.stock_producto_id || null,
    nombre_cliente: pedido.nombre_cliente || '',
    telefono_cliente: pedido.telefono_cliente || '',
    precio: pedido.precio || 0,
    estado: pedido.estado || 'pedido',
    soporte_mensaje: pedido.soporte_mensaje || null,
    soporte_asunto: pedido.soporte_asunto || null,
    soporte_respuesta: pedido.soporte_respuesta || null,
    monto_reembolso: pedido.monto_reembolso || 0,
    created_at: pedido.created_at || '',
    updated_at: new Date().toISOString(),
    stock_productos: pedido.cuenta_id
      ? {
          id: pedido.cuenta_id,
          email: pedido.cuenta_email,
          clave: pedido.cuenta_clave,
          pin: pedido.cuenta_pin,
          perfil: pedido.cuenta_perfil,
          url: pedido.cuenta_url,
          soporte_stock_producto:
            (pedido.soporte_stock_producto as
              | 'activo'
              | 'vencido'
              | 'soporte'
              | null) || 'activo',
        }
      : null,
    productos: pedido.producto_nombre
      ? {
          nombre: pedido.producto_nombre,
          tiempo_uso: pedido.producto_tiempo_uso || 0,
        }
      : null,
  }

  const handleSoporteClick = () => {
    setShowSoporteModal(true)
  }

  const handleCloseSoporteModal = () => {
    setShowSoporteModal(false)
  }

  const handleEditClick = () => {
    setShowEditModal(true)
  }

  const handleCloseEditModal = () => {
    setShowEditModal(false)
  }

  // Verificar si el pedido está expirado usando la misma lógica que DiasRestantesCell
  const isExpired = () => {
    // Calcular fecha fin y días restantes usando las mismas utilidades
    let fechaFin: Date | null = null
    let diasRestantes = 0

    if (pedido.fecha_expiracion) {
      // Si tiene fecha_expiracion explícita, usar esa
      diasRestantes = calcularDiasRestantes(pedido.fecha_expiracion)
      fechaFin = new Date(pedido.fecha_expiracion)
    } else {
      // Calcular usando fecha inicio + tiempo_uso
      let fechaInicioCalcular = pedido.created_at
      if (pedido.fecha_inicio) {
        fechaInicioCalcular = pedido.fecha_inicio
      }

      if (fechaInicioCalcular && pedido.producto_tiempo_uso) {
        fechaFin = calcularFechaExpiracion(
          fechaInicioCalcular,
          pedido.producto_tiempo_uso
        )
        diasRestantes = calcularDiasRestantes(fechaFin)
      }
    }

    // Un pedido está expirado si tiene días restantes < 0
    return diasRestantes < 0
  }

  const handleDeleteClick = () => {
    setShowDeleteDialog(true)
  }

  const handleConfirmDelete = async () => {
    try {
      await eliminarPedidoExpirado.mutateAsync({
        compraId: pedido.id!,
        stockProductoId: pedido.stock_producto_id,
      })
      setShowDeleteDialog(false)
    } catch (error) {
      toast.error(getErrorMessage(error, 'Error al eliminar pedido'))
      console.error('Error crítico en eliminación:', error)
    }
  }

  const handleConfirmDeleteImap = async () => {
    if (!pedido.id) return

    try {
      await eliminarImapConfig.mutateAsync(pedido.id)
      setShowDeleteImapDialog(false)
    } catch {
      // El toast de error lo maneja la mutación.
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant='ghost'
            size='icon'
            className='data-[state=open]:bg-muted'
          >
            <EllipsisVertical className='size-4' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-[180px]'>
          <DropdownMenuItem onClick={handleSoporteClick}>
            <IconHeadset className='size-4' />
            Soporte
          </DropdownMenuItem>

          {/* Solo mostrar opción de edición si tiene stock_producto_id */}
          {pedido.stock_producto_id && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleEditClick}>
                <IconEdit className='size-4' />
                Editar cuenta
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowImapDialog(true)}>
                <IconServerCog className='size-4' />
                Configurar IMAP
              </DropdownMenuItem>
              {pedido.imap_configurado && (
                <DropdownMenuItem
                  onClick={() => setShowDeleteImapDialog(true)}
                  className='text-red-600 focus:text-red-600'
                >
                  <IconServerOff className='size-4' />
                  Eliminar IMAP
                </DropdownMenuItem>
              )}
            </>
          )}

          {/* Solo mostrar opción de eliminar si está expirado */}
          {isExpired() && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleDeleteClick}
                className='text-red-600 focus:text-red-600'
              >
                <IconTrash className='size-4' />
                Eliminar
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Modal de soporte */}
      <SoporteModal
        open={showSoporteModal}
        onOpenChange={setShowSoporteModal}
        compra={soporteCompra}
        onClose={handleCloseSoporteModal}
      />

      {/* Modal de edición de cuenta */}
      {pedido.stock_producto_id && (
        <EditAccountModal
          open={showEditModal}
          onOpenChange={setShowEditModal}
          stockProductoId={pedido.stock_producto_id}
          productoId={pedido.producto_id ?? null}
          pedidoId={pedido.id ?? null}
          currentData={{
            email: pedido.cuenta_email,
            clave: pedido.cuenta_clave,
            pin: pedido.cuenta_pin,
            perfil: pedido.cuenta_perfil,
            url: pedido.cuenta_url,
            precio_renovacion: pedido.producto_precio_renovacion,
            fecha_inicio: pedido.fecha_inicio || pedido.created_at,
            fecha_expiracion: pedido.fecha_expiracion,
            tiempo_uso: pedido.producto_tiempo_uso,
          }}
          onClose={handleCloseEditModal}
        />
      )}

      {/* Modal de configuración IMAP (proveedor) */}
      {pedido.stock_producto_id && (
        <ImapConfigDialog
          open={showImapDialog}
          onOpenChange={setShowImapDialog}
          stockProductoId={pedido.stock_producto_id}
          email={pedido.cuenta_email}
          estado={{
            configurado: pedido.imap_configurado,
            plataforma: pedido.imap_plataforma,
            host: pedido.imap_host,
            port: pedido.imap_port,
            usuario: pedido.imap_usuario,
            ssl: pedido.imap_ssl,
          }}
        />
      )}

      {/* Diálogo de confirmación para eliminar */}
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title='Eliminar pedido expirado'
        desc='Esto eliminará tanto el pedido como la cuenta asociada a esta. ¿Estás seguro de que deseas continuar?'
        handleConfirm={handleConfirmDelete}
        confirmText='Eliminar'
        cancelBtnText='Cancelar'
        destructive={true}
      />

      {/* Diálogo de confirmación para eliminar la config IMAP */}
      <ConfirmDialog
        open={showDeleteImapDialog}
        onOpenChange={setShowDeleteImapDialog}
        title='Eliminar configuración IMAP'
        desc='Se eliminará la configuración IMAP asociada a esta compra y dejará de obtenerse el código automáticamente. ¿Estás seguro de que deseas continuar?'
        handleConfirm={handleConfirmDeleteImap}
        confirmText='Eliminar'
        cancelBtnText='Cancelar'
        isLoading={eliminarImapConfig.isPending}
        destructive={true}
      />
    </>
  )
}
