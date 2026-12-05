import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import * as categoriasService from '../services'
import * as landingService from '../services'
import type { CategoriaUpdate } from '../services'
import * as productosService from '../services/productos'

export const useCategorias = () => {
  return useQuery({
    queryKey: ['categorias'],
    queryFn: () => categoriasService.getCategorias(),
    staleTime: 1000 * 60 * 60 * 24,
  })
}

export const useResumenCategorias = () => {
  return useQuery({
    queryKey: ['resumen-categorias'],
    queryFn: () => categoriasService.getResumenCategorias(),
    staleTime: 1000 * 60 * 60 * 24,
  })
}

export const useCategoriaById = (id: string) => {
  return useQuery({
    queryKey: ['categorias', id],
    queryFn: () => categoriasService.getCategoriaById(id),
    enabled: !!id,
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

export const useCreateCategoria = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: categoriasService.createCategoria,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categorias'] })
      toast.success('Categoría creada correctamente')
    },
    onError: () => {
      toast.error('Error al crear la categoría')
    },
  })
}

export const useConfiguracionSistema = () => {
  return useQuery({
    queryKey: ['configuracion-sistema'],
    queryFn: () => landingService.getConfiguracionActual(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

export const useUpdateCategoria = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: CategoriaUpdate }) =>
      categoriasService.updateCategoria(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categorias'] })
      toast.success('Categoría actualizada correctamente')
    },
    onError: () => {
      toast.error('Error al actualizar la categoría')
    },
  })
}

export const useDeleteCategoria = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => categoriasService.deleteCategoria(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categorias'] })
      toast.success('Categoría eliminada correctamente')
    },
    onError: () => {
      toast.error('Error al eliminar la categoría')
    },
  })
}
