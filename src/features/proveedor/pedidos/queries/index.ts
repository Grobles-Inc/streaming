import {
  keepPreviousData,
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import type { Database } from '@/types/supabase'
import { toast } from 'sonner'
import { getErrorMessage } from '@/utils/error-message'
import type { Pedido } from '../data/schema'
import {
  GetPedidosProveedorParams,
  Plataforma,
  PlataformaOption,
  ReglaCorreoPayload,
  UpdateSoporteStatusParams,
} from '../data/types'
import * as pedidosService from '../services'
import {
  ImapConfigInput,
  deleteImapConfig,
  getImapConfigGuardada,
  saveImapConfig,
  setImapEnabled,
} from '../services/imap'
import {
  createPlataforma,
  getPlataformasActivas,
} from '../services/plataformas'
import {
  getProveedorStockProducto,
  getReglasCorreo,
  guardarReglasCorreo,
} from '../services/reglas-correo'

type CompraUpdate = Database['public']['Tables']['compras']['Update']

export const usePedidosProveedor = (params: GetPedidosProveedorParams) => {
  return useQuery({
    queryKey: ['pedidos', 'proveedor', params.proveedorId, 'list', params],
    queryFn: () => pedidosService.getPedidosProveedor(params),
    enabled: !!params.proveedorId,
    // evita el flash de tabla vacía al cambiar de página
    placeholderData: keepPreviousData,
  })
}

export const useLatestPedidosByProveedor = (proveedorId: string) => {
  return useQuery({
    queryKey: ['pedidos', 'proveedor', proveedorId, 'latest'],
    queryFn: () => pedidosService.getLatestComprasByProveedor(proveedorId),
    enabled: !!proveedorId,
  })
}

export const usePedidoById = (id: string) => {
  return useQuery({
    queryKey: ['pedidos', id],
    queryFn: () => pedidosService.getCompraById(id),
    enabled: !!id,
  })
}

export const usePedidosStatsByProveedor = (proveedorId: string) => {
  return useQuery({
    queryKey: ['pedidos', 'proveedor', proveedorId, 'stats'],
    queryFn: () => pedidosService.getComprasStatsByProveedor(proveedorId),
    enabled: !!proveedorId,
  })
}

export const useUpdatePedidoStatus = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: CompraUpdate }) =>
      pedidosService.updateCompraStatus(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos'] })
      toast.success('Estado del pedido actualizado correctamente')
    },
    onError: () => {
      toast.error('Error al actualizar el estado del pedido')
    },
  })
}

export const useUpdateSoporteStatus = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: UpdateSoporteStatusParams) =>
      pedidosService.updateStockProductoSoporteStatus(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos'] })
      toast.success('Estado de soporte actualizado correctamente')
    },
    onError: () => {
      toast.error('Error al actualizar el estado de soporte')
    },
  })
}

export const useUpdateStockProductoAccountData = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      stockProductoId,
      accountData,
    }: {
      stockProductoId: number
      accountData: {
        email?: string | null
        clave?: string | null
        pin?: string | null
        perfil?: string | null
        url?: string | null
      }
    }) =>
      pedidosService.updateStockProductoAccountData(
        stockProductoId,
        accountData
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos'] })
    },
    onError: () => {
      toast.error('Error al actualizar los datos de la cuenta')
    },
  })
}

export const useProcesarReembolso = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      compraId,
      proveedorId,
      vendedorId,
      montoReembolso,
    }: {
      compraId: string
      proveedorId: string
      vendedorId: string
      montoReembolso: number
    }) =>
      pedidosService.procesarReembolsoProveedor(
        compraId,
        proveedorId,
        vendedorId,
        montoReembolso
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos'] })
      queryClient.invalidateQueries({ queryKey: ['billeteras'] })
      toast.success('Reembolso procesado correctamente')
    },
    onError: (error) => {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Error al procesar el reembolso'
      toast.error(errorMessage)
    },
  })
}

export const useCompletarSoporte = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      compraId,
      stockProductoId,
      respuesta,
    }: {
      compraId: string
      stockProductoId: number
      respuesta?: string
    }) => pedidosService.completarSoporte(compraId, stockProductoId, respuesta),
    onSuccess: (result) => {
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: ['pedidos'] })
        toast.success('Soporte brindado correctamente')
      } else {
        toast.error(result.error || 'Error al completar el soporte')
      }
    },
    onError: (error) => {
      const errorMessage =
        error instanceof Error ? error.message : 'Error al completar el soporte'
      toast.error(errorMessage)
    },
  })
}

export const useUpdateProductoPrecioRenovacion = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      productoId,
      precioRenovacion,
    }: {
      productoId: number
      precioRenovacion: number
    }) =>
      pedidosService.updateProductoPrecioRenovacion(
        productoId,
        precioRenovacion
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos'] })
      queryClient.invalidateQueries({ queryKey: ['productos'] })
    },
    onError: () => {
      toast.error('Error al actualizar el precio de renovación')
    },
  })
}

export const useUpdatePedidoFechas = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      pedidoId,
      fechaInicio,
      fechaExpiracion,
    }: {
      pedidoId: number
      fechaInicio: string | null
      fechaExpiracion: string | null
    }) =>
      pedidosService.updatePedidoFechas(pedidoId, fechaInicio, fechaExpiracion),
    onMutate: async ({ pedidoId, fechaInicio, fechaExpiracion }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['pedidos'] })

      // Snapshot previous values for rollback
      const previousQueries = queryClient.getQueriesData({
        queryKey: ['pedidos'],
      })

      // Comparamos instantes, no días calendario UTC.
      const nuevoEstado = fechaExpiracion
        ? new Date(fechaExpiracion) <= new Date()
          ? 'vencido'
          : 'resuelto'
        : undefined

      // Optimistically update all pedidos queries
      queryClient.setQueriesData<unknown>(
        { queryKey: ['pedidos'] },
        (old: unknown) => {
          if (!old) return old

          const updatePedido = (pedido: Pedido) => {
            if (pedido.id === pedidoId) {
              return {
                ...pedido,
                ...(fechaInicio && { fecha_inicio: fechaInicio }),
                ...(fechaExpiracion && { fecha_expiracion: fechaExpiracion }),
                ...(nuevoEstado && { estado: nuevoEstado }),
              }
            }
            return pedido
          }

          // Handle array format
          if (Array.isArray(old)) {
            return old.map(updatePedido)
          }

          // Handle { data, count } format
          if (old && typeof old === 'object' && 'data' in old) {
            return {
              ...old,
              data: Array.isArray((old as { data: Pedido[] }).data)
                ? (old as { data: Pedido[] }).data.map(updatePedido)
                : (old as { data: unknown }).data,
            }
          }

          return old
        }
      )

      return { previousQueries }
    },
    onError: (_error, _variables, context) => {
      // Rollback on error
      if (context?.previousQueries) {
        context.previousQueries.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
      toast.error('Error al actualizar las fechas del pedido')
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos'] })
      toast.success('Fechas del pedido actualizadas correctamente')
    },
  })
}

export const useUpdateProductoTiempoUso = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      productoId,
      tiempoUso,
    }: {
      productoId: number
      tiempoUso: number
    }) => pedidosService.updateProductoTiempoUso(productoId, tiempoUso),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos'] })
      queryClient.invalidateQueries({ queryKey: ['productos'] })
      toast.success('Duración del producto actualizada correctamente')
    },
    onError: () => {
      toast.error('Error al actualizar la duración del producto')
    },
  })
}

export const useUpdatePedidoStatusVencido = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (pedidoId: number) =>
      pedidosService.updatePedidoStatusVencido(pedidoId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos'] })
      // No mostrar toast para evitar spam al usuario, es automático
    },
    onError: (error) => {
      console.error('Error al actualizar pedido vencido:', error)
      // Solo loggear el error, no mostrar toast al usuario
    },
  })
}

export const useCorregirPedidoVencidoIncorrecto = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      pedidoId,
      estadoOriginal,
    }: {
      pedidoId: number
      estadoOriginal: string
    }) =>
      pedidosService.corregirPedidoVencidoIncorrecto(pedidoId, estadoOriginal),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos'] })
      // No mostrar toast para evitar spam al usuario, es automático
    },
    onError: (error) => {
      console.error('Error al corregir pedido vencido incorrectamente:', error)
      // Solo loggear el error, no mostrar toast al usuario
    },
  })
}

export const useEliminarPedidoExpirado = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      compraId,
      stockProductoId,
    }: {
      compraId: number
      stockProductoId?: number | null
    }) => pedidosService.eliminarPedidoExpirado(compraId, stockProductoId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos'] })
      toast.success('Pedido eliminado correctamente')
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Error al eliminar el pedido'))
    },
  })
}

export const useEliminarPedidosExpiradosEnBloque = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      ids,
      stockProductoIds,
    }: {
      ids: number[]
      stockProductoIds?: number[]
    }) =>
      pedidosService.eliminarPedidosExpiradosEnBloque(ids, stockProductoIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos'] })
      toast.success('Pedidos eliminados correctamente')
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Error al eliminar los pedidos'))
    },
  })
}

export const plataformasQueryKey = ['plataformas', 'activas'] as const

export const usePlataformas = () => {
  return useQuery({
    queryKey: plataformasQueryKey,
    queryFn: getPlataformasActivas,
  })
}

export const useCreatePlataforma = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createPlataforma,
    onSuccess: (plataforma) => {
      // Se agrega al cache ya para que el <Select> la muestre sin esperar.
      queryClient.setQueryData<PlataformaOption[]>(
        plataformasQueryKey,
        (old) => (old ? [...old, plataforma] : old)
      )
      // Refetch real de la tabla (mismo SELECT que usa el dropdown).
      return queryClient.invalidateQueries({ queryKey: plataformasQueryKey })
    },
  })
}

export const imapConfigQueryKey = (stockProductoId: number) =>
  ['imap-configs', stockProductoId] as const

/** Precarga de la config guardada al editar. Solo si ya está configurada. */
export const useImapConfigGuardada = (
  stockProductoId: number,
  enabled: boolean
) => {
  return useQuery({
    queryKey: imapConfigQueryKey(stockProductoId),
    queryFn: () => getImapConfigGuardada(stockProductoId),
    enabled,
  })
}

export const useSaveImapConfig = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      input,
      userId,
    }: {
      input: ImapConfigInput
      userId: string
    }) => saveImapConfig(input, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos'] })
      // La tabla de stock del proveedor también muestra el estado IMAP.
      queryClient.invalidateQueries({ queryKey: ['stock-productos'] })
      // La precarga del diálogo de edición lee de `imap_configs`.
      queryClient.invalidateQueries({ queryKey: ['imap-configs'] })
      toast.success('Configuración IMAP guardada y verificada')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al guardar la configuración IMAP')
    },
  })
}

export const useToggleImapEnabled = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      proveedorId,
      compraId,
      enabled,
    }: {
      proveedorId: string
      compraId: number
      enabled: boolean
    }) => setImapEnabled(proveedorId, compraId, enabled),
    onSuccess: (enabled) => {
      queryClient.invalidateQueries({ queryKey: ['pedidos'] })
      toast.success(
        enabled
          ? 'Obtención de código habilitada para esta compra'
          : 'Obtención de código deshabilitada'
      )
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al actualizar el estado IMAP')
    },
  })
}

export const reglasCorreoQueryKey = (
  usuarioId: string,
  plataforma: Plataforma
) => ['reglas-correo', usuarioId, plataforma] as const

/** Reglas de la plataforma en orden de evaluación. RLS solo deja leer las propias. */
export const useReglasCorreo = (
  usuarioId: string | null,
  plataforma: Plataforma | null,
  enabled: boolean
) => {
  return useQuery({
    queryKey: reglasCorreoQueryKey(usuarioId ?? '', plataforma ?? ''),
    queryFn: () => getReglasCorreo(usuarioId as string, plataforma as string),
    enabled: enabled && !!usuarioId && !!plataforma,
  })
}

/** Dueño de la cuenta de stock: compara con la sesión para habilitar la edición. */
export const useProveedorStockProducto = (
  stockProductoId: number,
  enabled: boolean
) => {
  return useQuery({
    queryKey: ['stock-producto-proveedor', stockProductoId],
    queryFn: () => getProveedorStockProducto(stockProductoId),
    enabled,
  })
}

export const useGuardarReglasCorreo = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (params: {
      /** `usuarios.id` del proveedor que guarda. */
      usuarioId: string
      stockProductoId: number
      plataforma: Plataforma
      reglas: ReglaCorreoPayload[]
    }) =>
      guardarReglasCorreo({
        usuarioId: params.usuarioId,
        stockProductoId: params.stockProductoId,
        plataforma: params.plataforma,
        reglas: params.reglas,
      }),
    onSuccess: (_count, params) => {
      queryClient.invalidateQueries({
        queryKey: reglasCorreoQueryKey(params.usuarioId, params.plataforma),
      })
    },
  })
}

export const useDeleteImapConfig = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (compraId: number) => deleteImapConfig(compraId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos'] })
      // La tabla de stock del proveedor también muestra el estado IMAP.
      queryClient.invalidateQueries({ queryKey: ['stock-productos'] })
      queryClient.invalidateQueries({ queryKey: ['imap-configs'] })
      toast.success('Configuración IMAP eliminada')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al eliminar la configuración IMAP')
    },
  })
}
