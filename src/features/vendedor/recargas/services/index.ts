import { Database } from '@/types/supabase'
import { supabase } from '@/lib/supabase'

export type Recarga = Database['public']['Tables']['recargas']['Row']
export type RecargaInsert = Database['public']['Tables']['recargas']['Insert']
export type RecargaUpdate = Database['public']['Tables']['recargas']['Update']
export type ConfiguracionRow =
  Database['public']['Tables']['configuracion']['Row']

// Create a new recarga
export const createRecarga = async (
  recarga: RecargaInsert
): Promise<Recarga | null> => {
  const { data, error } = await supabase
    .from('recargas')
    .insert(recarga)
    .select()
    .single()

  if (error) {
    console.error('Error creating recarga:', error)
    return null
  }

  return data
}

// Get recarga by ID
export const getRecargaById = async (id: string): Promise<Recarga | null> => {
  const { data, error } = await supabase
    .from('recargas')
    .select(
      'created_at, estado, id, monto, revisado_id, updated_at, usuario_id'
    )
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching recarga:', error)
    return null
  }

  return data
}

// Update recarga
export const updateRecarga = async (
  id: string,
  updates: RecargaUpdate
): Promise<Recarga | null> => {
  const { data, error } = await supabase
    .from('recargas')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating recarga:', error)
    return null
  }

  return data
}

// Recycle recarga
export const reciclarRecarga = async (id: string): Promise<boolean> => {
  const { error } = await supabase.from('recargas').delete().eq('id', id)

  if (error) {
    console.error('Error reciclando recarga:', error)
    return false
  }

  return true
}

// Get recargas by vendedor ID
export const getRecargasByVendedorId = async (
  vendedorId: string
): Promise<Recarga[]> => {
  const { data, error } = await supabase
    .from('recargas')
    .select(
      'created_at, estado, id, monto, revisado_id, updated_at, usuario_id'
    )
    .eq('usuario_id', vendedorId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching recargas by vendedor:', error)
    return []
  }

  return data || []
}

export const getRecargasAprobadasByVendedorId = async (
  vendedorId: string
): Promise<number> => {
  const { data, error } = await supabase
    .from('recargas')
    .select('monto')
    .eq('usuario_id', vendedorId)
    .eq('estado', 'aprobado')

  if (error) {
    console.error('Error fetching recargas aprobadas by vendedor:', error)
    return 0
  }

  return data?.reduce((sum, recarga) => sum + (recarga.monto || 0), 0) || 0
}

// Get recargas with pagination
export const getRecargasPaginated = async (
  page: number = 1,
  pageSize: number = 200,
  vendedorId: string
): Promise<{ data: Recarga[]; count: number }> => {
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  const { data, error, count } = await supabase
    .from('recargas')
    .select(
      'created_at, estado, id, monto, revisado_id, updated_at, usuario_id',
      { count: 'exact' }
    )
    .eq('usuario_id', vendedorId)
    .range(from, to)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching paginated recargas:', error)
    return { data: [], count: 0 }
  }

  return { data: data || [], count: count || 0 }
}

export const getConfiguracionActual =
  async (): Promise<ConfiguracionRow | null> => {
    const { data, error } = await supabase
      .from('configuracion')
      .select('*')
      .order('updated_at', { ascending: false, nullsFirst: false })
      .order('id', { ascending: false })
      .limit(1)
      .single()

    if (error) {
      console.error('Error obteniendo configuración:', error)
      return null
    }

    return data
  }
