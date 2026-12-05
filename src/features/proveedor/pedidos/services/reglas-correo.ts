import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/public.types'
import type { ReglaCorreo, ReglaCorreoPayload } from '../data/types'

/** Args generados del RPC: `p_reglas` es `Json` en la base. */
type GuardarReglasCorreoArgs =
  Database['public']['Functions']['guardar_reglas_correo']['Args']

/**
 * La función desplegada recibe además `p_usuario_id` (el id de `usuarios`, no un
 * `auth.uid()`); los tipos generados todavía no lo incluyen.
 */
type GuardarReglasCorreoArgsCompleto = GuardarReglasCorreoArgs & {
  p_usuario_id: Database['public']['Tables']['usuarios']['Row']['id']
}

type ReglasCorreoRow = Database['public']['Tables']['reglas_correo']['Row']

/**
 * Reglas de correo del proveedor para una plataforma, en orden de evaluación.
 * La política RLS solo deja leer las propias, por eso el filtro por
 * `proveedor_id` va explícito (y el orden lo define `orden`).
 */
export const getReglasCorreo = async (
  proveedorId: string,
  plataformaId: ReglasCorreoRow['plataforma_id']
): Promise<ReglaCorreo[]> => {
  const { data, error } = await supabase
    .from('reglas_correo')
    .select('id, patron, accion, orden, activo')
    .eq('proveedor_id', proveedorId)
    .eq('plataforma_id', plataformaId)
    .order('orden', { ascending: true })

  if (error) {
    console.error('Error fetching reglas de correo:', error)
    throw error
  }

  return data ?? []
}

/**
 * Dueño de la cuenta de stock del pedido. Se compara con el usuario de la
 * sesión para decidir si las reglas se pueden editar.
 */
export const getProveedorStockProducto = async (
  stockProductoId: number
): Promise<string | null> => {
  const { data, error } = await supabase
    .from('stock_productos')
    .select('proveedor_id')
    .eq('id', stockProductoId)
    .maybeSingle()

  if (error) {
    console.error('Error fetching proveedor del stock producto:', error)
    throw error
  }

  return data?.proveedor_id ?? null
}

/**
 * Reemplaza el set completo de reglas de la plataforma vía
 * `guardar_reglas_correo`. El orden del arreglo es el orden de evaluación y un
 * arreglo vacío borra todas las reglas (la cuenta deja de entregar correos).
 *
 * Devuelve el número de reglas guardadas que reporta la base.
 */
export const guardarReglasCorreo = async (params: {
  /** `usuarios.id` del proveedor que guarda (auth custom, sin JWT). */
  usuarioId: string
  stockProductoId: number
  plataforma: ReglasCorreoRow['plataforma_id']
  reglas: ReglaCorreoPayload[]
}): Promise<number> => {
  // El arreglo va en el orden de la lista: la primera regla que coincide gana.
  const args: GuardarReglasCorreoArgsCompleto = {
    p_usuario_id: params.usuarioId,
    p_stock_producto_id: params.stockProductoId,
    p_plataforma: params.plataforma,
    p_reglas: params.reglas,
  }

  const { data, error } = await supabase.rpc('guardar_reglas_correo', args)

  if (error) {
    // El mensaje de la base es el que se muestra: no se adivina el código.
    throw new Error(error.message)
  }

  return data ?? 0
}
