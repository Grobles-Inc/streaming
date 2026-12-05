// `reglas_correo` y `guardar_reglas_correo` solo existen en los tipos generados
// más recientes; `@/types/supabase` todavía no las incluye.
import type { Database as DatabaseGenerado } from '@/types/public.types'
import { Database } from '@/types/supabase'
import { Pedido } from './schema'

// Tipos base de Supabase
export type Compra = Database['public']['Tables']['compras']['Row']
export type StockProducto =
  Database['public']['Tables']['stock_productos']['Row']

// `plataformas.id`: value que consume imap-save-config y la FK de imap_configs.
export type Plataforma =
  Database['public']['Tables']['plataformas']['Row']['id']

export type PlataformaOption = Pick<
  Database['public']['Tables']['plataformas']['Row'],
  'id' | 'label'
>

export type NuevaPlataforma = Pick<
  Database['public']['Tables']['plataformas']['Insert'],
  'id' | 'label' | 'keywords'
>

// Columnas legibles de `imap_configs`. `password_vault_id` nunca viaja al
// cliente: el secreto solo existe en Vault del lado del backend.
export type ImapConfigGuardada = Pick<
  Database['public']['Tables']['imap_configs']['Row'],
  'email' | 'host' | 'port' | 'usuario' | 'ssl' | 'plataforma'
>

// Columnas por las que el RPC `get_pedidos_proveedor` sabe ordenar
export type PedidoSortBy =
  | 'created_at'
  | 'id'
  | 'producto_nombre'
  | 'estado_calculado'
  | 'vendedor_usuario'
  | 'vendedor_telefono'
  | 'precio'
  | 'producto_precio_renovacion'
  | 'cuenta_email'
  | 'fecha_inicio'
  | 'fecha_expiracion'
  | 'dias_restantes'

export type PedidoSortDir = 'asc' | 'desc'

export type GetPedidosProveedorParams = {
  proveedorId: string
  page: number
  pageSize: number
  search: string
  estados: string[]
  productoId?: number
  fechaDesde?: string
  fechaHasta?: string
  sortBy: PedidoSortBy
  sortDir: PedidoSortDir
}

// `total_count` viene repetido en cada fila del RPC
export type PedidosPaginados = {
  rows: Pedido[]
  total: number
}

// Tipo para el soporte de compras (usado en el modal de soporte)
export type SoporteCompra = {
  id: string
  proveedor_id: string
  producto_id: number
  vendedor_id: string | null
  stock_producto_id: number | null
  nombre_cliente: string
  telefono_cliente: string
  precio: number
  estado: string
  soporte_mensaje: string | null
  soporte_asunto: string | null
  soporte_respuesta: string | null
  monto_reembolso: number
  created_at: string
  updated_at: string
  // Datos relacionados del stock de producto
  stock_productos?: {
    id: number
    email: string | null
    clave: string | null
    pin: string | null
    perfil: string | null
    url: string | null
    soporte_stock_producto: 'activo' | 'vencido' | 'soporte'
  } | null
  // Datos relacionados del producto
  productos?: {
    nombre: string
    tiempo_uso: number
  } | null
}

// Estados de soporte para stock de productos
export type EstadoSoporteStock = 'activo' | 'soporte' | 'vencido'

// Acciones de una regla de correo. La base guarda `accion` como texto libre;
// este es el set cerrado que entiende la entrega de códigos.
export type AccionReglaCorreo = 'codigo' | 'enlace' | 'bloquear'

export type ReglaCorreo = Pick<
  DatabaseGenerado['public']['Tables']['reglas_correo']['Row'],
  'id' | 'patron' | 'accion' | 'orden' | 'activo'
>

/**
 * Una regla en el orden en que se envía a `guardar_reglas_correo`: la posición
 * del arreglo es el orden de evaluación (la primera coincidencia gana).
 */
export type ReglaCorreoPayload = {
  patron: string
  accion: AccionReglaCorreo
}

// Parámetros para actualizar el estado de soporte
export type UpdateSoporteStatusParams = {
  stockProductoId: number
  estado: EstadoSoporteStock
  respuesta?: string
}
