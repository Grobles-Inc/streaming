import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import * as recargasService from '../services'
import type { RecargaUpdate } from '../services'

export const useRecargas = (vendedorId: string) => {
  return useQuery({
    queryKey: ['recargas', vendedorId],
    queryFn: () => recargasService.getRecargasPaginated(1, 10, vendedorId),
  })
}

export const useRecargasByVendedor = (vendedorId: string) => {
  return useQuery({
    queryKey: ['recargas', 'vendedor', vendedorId],
    queryFn: () => recargasService.getRecargasByVendedorId(vendedorId),
    enabled: !!vendedorId,
  })
}

export const useRecargaById = (id: string) => {
  return useQuery({
    queryKey: ['recargas', id],
    queryFn: () => recargasService.getRecargaById(id),
    enabled: !!id,
  })
}

export const useConfiguracionSistema = () => {
  return useQuery({
    queryKey: ['configuracion-sistema'],
    queryFn: () => recargasService.getConfiguracionActual(),
    staleTime: 1000 * 60 * 5, // 5 minutos
  })
}

export const useRecargasAprobadasByVendedor = (vendedorId: string) => {
  return useQuery({
    queryKey: ['recargas', 'vendedor', vendedorId, 'aprobadas'],
    queryFn: () => recargasService.getRecargasAprobadasByVendedorId(vendedorId),
    enabled: !!vendedorId,
  })
}

export const useCreateRecarga = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: recargasService.createRecarga,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recargas'] })
      queryClient.invalidateQueries({ queryKey: ['billetera'] })
      toast.success('Recarga solicitada', {
        description: 'Tu saldo se actualizará una vez validada la transacción.',
      })
    },
    onError: () => {
      toast.error('Error al crear la recarga')
    },
  })
}

export const useUpdateRecarga = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: RecargaUpdate }) =>
      recargasService.updateRecarga(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recargas'] })
      toast.success('Recarga actualizada correctamente')
    },
    onError: () => {
      toast.error('Error al actualizar la recarga')
    },
  })
}

export const useReciclarRecarga = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => recargasService.reciclarRecarga(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recargas'] })
      toast.success('Recarga reciclada correctamente')
    },
    onError: () => {
      toast.error('Error al reciclar la recarga')
    },
  })
}
