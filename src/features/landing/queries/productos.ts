import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as productosService from '../services/productos'
import * as stockProductosService from '../services/stock'

export const useProductos = () => {
  return useQuery({
    queryKey: ['productos-publicados'],
    queryFn: () => productosService.getProductosPublicados(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

export const useAllProductos = () => {
  return useQuery({
    queryKey: ['productos-all'],
    queryFn: () => productosService.getProductos(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

export const useProductoById = (id: string) => {
  return useQuery({
    queryKey: ['productos', id],
    queryFn: () => productosService.getProductoById(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

export const useProductosByCategoria = (categoriaId: string) => {
  return useQuery({
    queryKey: ['productos', categoriaId],
    queryFn: () => productosService.getProductosByCategoria(categoriaId),
    enabled: !!categoriaId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

export const useProductosPublicadosByCategoria = (
  categoriaId: string | null
) => {
  return useQuery({
    queryKey: ['productos-publicados', categoriaId],
    queryFn: () =>
      productosService.getProductosPublicadosByCategoria(categoriaId as string),
    enabled: !!categoriaId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

export const useStockProductosIds = (productoId: number, enabled = true) => {
  return useQuery({
    queryKey: ['stock-productos-ids', productoId],
    queryFn: () => stockProductosService.getStockProductosIds(productoId),
    // Sin `enabled` el hook se disparaba una vez por cada tarjeta del catálogo
    // (N+1). Ahora solo consulta cuando el modal de compra está abierto.
    enabled: enabled && !!productoId,
    staleTime: 1000 * 60,
  })
}

export const useRemoveStockIdFromProducto = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (variables: { productoId: number; stockProductoId: number }) =>
      stockProductosService.removeStockIdFromProducto(variables),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productos'] })
    },
  })
}

export const useUpdateStockProductoStatusVendido = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: { id: number; productoId: number }) =>
      stockProductosService.updateStockProductoStatusVendido(id),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['stock-productos-ids', variables.productoId],
      })
    },
  })
}
