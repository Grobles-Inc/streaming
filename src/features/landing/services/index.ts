import { Database } from '@/types/supabase'
import { supabase } from '@/lib/supabase'

export type Categoria = Database['public']['Tables']['categorias']['Row']
export type CategoriaInsert =
  Database['public']['Tables']['categorias']['Insert']
export type CategoriaUpdate =
  Database['public']['Tables']['categorias']['Update']
/**
 * Producto de la landing. Las consultas agregan el `usuarios` (proveedor) con
 * joins, una relación que el generador de tipos no puede expresar, así que se
 * declara acá. `usuario` viene siempre; el resto de campos depende del `select`
 * de cada consulta.
 */
export type Producto = Database['public']['Tables']['productos']['Row'] & {
  usuarios?: {
    usuario: string
    nombres?: string | null
    apellidos?: string | null
    billetera_id?: string | null
  } | null
}
export type ConfiguracionRow =
  Database['public']['Tables']['configuracion']['Row']

export type ResumenCategoria =
  Database['public']['Functions']['obtener_resumen_categorias']['Returns'][number]

// Get resumen de categorias (RPC)
export const getResumenCategorias = async (): Promise<ResumenCategoria[]> => {
  const { data, error } = await supabase.rpc('obtener_resumen_categorias')

  if (error) {
    console.error('Error fetching resumen categorias:', error)
    return []
  }

  return (data ?? []) as ResumenCategoria[]
}

// Create a new categoria
export const createCategoria = async (
  categoria: CategoriaInsert
): Promise<Categoria | null> => {
  const { data, error } = await supabase
    .from('categorias')
    .insert(categoria)
    .select()
    .single()

  if (error) {
    console.error('Error creating categoria:', error)
    return null
  }

  return data
}

// Get categoria by ID
export const getCategoriaById = async (
  id: string
): Promise<Categoria | null> => {
  const { data, error } = await supabase
    .from('categorias')
    .select(
      'created_at, descripcion, id, imagen_url, nombre, orden, updated_at'
    )
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching categoria:', error)
    return null
  }

  return data
}

// Update categoria
export const updateCategoria = async (
  id: string,
  updates: CategoriaUpdate
): Promise<Categoria | null> => {
  const { data, error } = await supabase
    .from('categorias')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating categoria:', error)
    return null
  }

  return data
}

// Delete categoria
export const deleteCategoria = async (id: string): Promise<boolean> => {
  const { error } = await supabase.from('categorias').delete().eq('id', id)

  if (error) {
    console.error('Error deleting categoria:', error)
    return false
  }

  return true
}

// Get all categorias
export const getCategorias = async (): Promise<Categoria[]> => {
  const { data, error } = await supabase
    .from('categorias')
    .select(
      'created_at, descripcion, id, imagen_url, nombre, orden, updated_at'
    )
    .order('orden', { ascending: true })

  if (error) {
    console.error('Error fetching categorias:', error)
    return []
  }

  return data || []
}

// Get categorias with pagination
export const getCategoriasPaginated = async (
  page: number = 1,
  pageSize: number = 50
): Promise<{ data: Categoria[]; count: number }> => {
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  const { data, error, count } = await supabase
    .from('categorias')
    .select(
      'created_at, descripcion, id, imagen_url, nombre, orden, updated_at',
      { count: 'exact' }
    )
    .range(from, to)
    .order('orden', { ascending: true })

  if (error) {
    console.error('Error fetching paginated categorias:', error)
    return { data: [], count: 0 }
  }

  return { data: data || [], count: count || 0 }
}

export const getConfiguracionActual =
  async (): Promise<ConfiguracionRow | null> => {
    const { data, error } = await supabase
      .from('configuracion')
      .select(
        'banner_images_urls, binance_info, comision, comision_publicacion_producto, conversion, email_soporte, id, mantenimiento, promotions_images, redirect_landing_url, register_link, registro_requiere_aprobacion, signup_mode, updated_at, yape_info'
      )
      .order('updated_at', { ascending: false })
      .limit(1)
      .single()

    if (error) {
      console.error('Error obteniendo configuración:', error)
      return null
    }

    return data
  }
