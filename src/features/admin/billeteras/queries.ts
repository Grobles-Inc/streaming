import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Database } from '@/types/supabase'
import type {
  GetMovimientosBilleteraParams,
  GetMovimientosBilleteraAdminParams,
  GetMovimientosBilleteraAdminResponse,
  Recarga,
  Retiro,
} from './data/types'
import { BilleterasService } from './services'

type UsuarioBilleteras = Pick<
  Database['public']['Tables']['usuarios']['Row'],
  'id' | 'nombres' | 'apellidos' | 'email' | 'rol'
>

export const billeterasQueryKeys = {
  all: ['billeteras'] as const,
}

export function useBilleteras() {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: billeterasQueryKeys.all,
    queryFn: () => BilleterasService.getBilleteras(),
  })

  return {
    billeteras: data ?? [],
    loading: isPending,
    error: error?.message ?? null,
    refetch,
  }
}

export function useRecargas() {
  const [recargas, setRecargas] = useState<Recarga[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchRecargas = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await BilleterasService.getRecargas()
      setRecargas(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar recargas')
    } finally {
      setLoading(false)
    }
  }

  const createRecarga = async (recargaData: {
    usuario_id: string
    monto: number
  }) => {
    const newRecarga = await BilleterasService.createRecarga(recargaData)
    setRecargas((prev) => [newRecarga, ...prev])
    return newRecarga
  }

  const updateRecargaEstado = async (
    recargaId: number,
    estado: 'aprobado' | 'pendiente' | 'rechazado'
  ) => {
    const updatedRecarga = await BilleterasService.updateRecargaEstado(
      recargaId,
      estado
    )
    setRecargas((prev) =>
      prev.map((recarga) =>
        recarga.id === recargaId ? updatedRecarga : recarga
      )
    )
    return updatedRecarga
  }

  useEffect(() => {
    fetchRecargas()
  }, [])

  return {
    recargas,
    loading,
    error,
    createRecarga,
    updateRecargaEstado,
    refetch: fetchRecargas,
  }
}

export function useRetiros() {
  const [retiros, setRetiros] = useState<Retiro[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchRetiros = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await BilleterasService.getRetiros()
      setRetiros(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar retiros')
    } finally {
      setLoading(false)
    }
  }

  const createRetiro = async (retiroData: {
    usuario_id: string
    monto: number
  }) => {
    const newRetiro = await BilleterasService.createRetiro(retiroData)
    setRetiros((prev) => [newRetiro, ...prev])
    return newRetiro
  }

  const updateRetiroEstado = async (
    retiroId: number,
    estado: 'aprobado' | 'pendiente' | 'rechazado'
  ) => {
    const updatedRetiro = await BilleterasService.updateRetiroEstado(
      retiroId,
      estado
    )
    setRetiros((prev) =>
      prev.map((retiro) => (retiro.id === retiroId ? updatedRetiro : retiro))
    )
    return updatedRetiro
  }

  useEffect(() => {
    fetchRetiros()
  }, [])

  return {
    retiros,
    loading,
    error,
    createRetiro,
    updateRetiroEstado,
    refetch: fetchRetiros,
  }
}

export function useMovimientosBilletera(
  params: GetMovimientosBilleteraParams | null
) {
  const [data, setData] = useState<GetMovimientosBilleteraAdminResponse | null>(
    null
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errorCode, setErrorCode] = useState<'42501' | '22004' | null>(null)

  useEffect(() => {
    if (!params?.usuarioId?.trim()) {
      setData(null)
      setError(params ? 'Usuario requerido' : null)
      setErrorCode(params ? '22004' : null)
      setLoading(false)
      return
    }

    let cancelado = false
    const fetchMovimientos = async () => {
      try {
        setLoading(true)
        setError(null)
        setErrorCode(null)
        const result = await BilleterasService.getMovimientosPaginados(params)
        if (!cancelado) setData(result)
      } catch (err) {
        if (!cancelado) {
          const code =
            err instanceof Error && 'code' in err
              ? String((err as Error & { code?: string }).code)
              : null
          setErrorCode(code === '42501' || code === '22004' ? code : null)
          setError(
            err instanceof Error ? err.message : 'Error al cargar movimientos'
          )
        }
      } finally {
        if (!cancelado) setLoading(false)
      }
    }

    fetchMovimientos()
    return () => {
      cancelado = true
    }
  }, [params])

  return { data, loading, error, errorCode }
}

export function useMovimientosBilleteraAdmin(
  params: GetMovimientosBilleteraAdminParams | null
) {
  const [data, setData] = useState<GetMovimientosBilleteraAdminResponse | null>(
    null
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errorCode, setErrorCode] = useState<'42501' | '22004' | null>(null)

  useEffect(() => {
    if (!params?.usuarioId?.trim()) {
      setData(null)
      setError(params ? 'Usuario requerido' : null)
      setErrorCode(params ? '22004' : null)
      setLoading(false)
      return
    }
    if (!params.adminId?.trim()) {
      setData(null)
      setError('Sesión expirada o administrador no autorizado')
      setErrorCode('42501')
      setLoading(false)
      return
    }

    let cancelado = false

    const fetchMovimientos = async () => {
      try {
        setLoading(true)
        setError(null)
        setErrorCode(null)
        const result =
          await BilleterasService.getMovimientosPaginadosAdmin(params)
        if (!cancelado) setData(result)
      } catch (err) {
        if (!cancelado) {
          const code =
            err instanceof Error && 'code' in err
              ? String((err as Error & { code?: string }).code)
              : null
          setErrorCode(code === '42501' || code === '22004' ? code : null)
          setError(
            err instanceof Error ? err.message : 'Error al cargar movimientos'
          )
        }
      } finally {
        if (!cancelado) setLoading(false)
      }
    }

    fetchMovimientos()

    return () => {
      cancelado = true
    }
  }, [params])

  return { data, loading, error, errorCode }
}

export function useUsuarios() {
  const [usuarios, setUsuarios] = useState<UsuarioBilleteras[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchUsuarios = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await BilleterasService.getUsuarios()
        setUsuarios(data)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Error al cargar usuarios'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchUsuarios()
  }, [])

  return {
    usuarios,
    loading,
    error,
  }
}
