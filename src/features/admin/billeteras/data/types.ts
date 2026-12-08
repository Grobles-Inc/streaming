import type { Database } from '@/types/public.types'

type NullableRpcArgs<T extends object> = Omit<
  T,
  | 'p_tipo'
  | 'p_subtipo'
  | 'p_estado'
  | 'p_fecha_desde'
  | 'p_fecha_hasta'
  | 'p_admin_id'
> & {
  p_tipo: T extends { p_tipo?: infer V } ? V | null : string | null
  p_subtipo: T extends { p_subtipo?: infer V } ? V | null : string | null
  p_estado: T extends { p_estado?: infer V } ? V | null : string | null
  p_fecha_desde: T extends { p_fecha_desde?: infer V }
    ? V | null
    : string | null
  p_fecha_hasta: T extends { p_fecha_hasta?: infer V }
    ? V | null
    : string | null
}

export type GetMovimientosBilleteraRpcArgs = NullableRpcArgs<
  Database['public']['Functions']['get_movimientos_billetera']['Args']
>

export type GetMovimientosBilleteraAdminRpcArgs = NullableRpcArgs<
  Database['public']['Functions']['get_movimientos_billetera_admin']['Args']
> & {
  p_admin_id: string
}

export type Billetera = {
  id: string
  usuario_id: string
  saldo: number
  created_at: string
  updated_at: string
  usuario?: {
    id: string
    usuario: string
    nombres: string
    apellidos: string
    email: string
    telefono: string | null
    rol: 'provider' | 'admin' | 'seller' | 'registered'
  }
}

export type Recarga = {
  id: number
  usuario_id: string
  monto: number
  estado: 'aprobado' | 'pendiente' | 'rechazado'
  created_at: string
  updated_at: string
  usuario?: {
    id: string
    usuario: string
    nombres: string
    apellidos: string
    email: string
    telefono: string | null
    rol: 'provider' | 'admin' | 'seller' | 'registered'
  }
}

export type Retiro = {
  id: number
  usuario_id: string
  monto: number
  estado: 'aprobado' | 'pendiente' | 'rechazado'
  created_at: string
  updated_at: string
  usuario?: {
    id: string
    usuario: string
    nombres: string
    apellidos: string
    email: string
    telefono: string | null
    rol: 'provider' | 'admin' | 'seller' | 'registered'
  }
}

export type MovimientoTipo =
  | 'recarga'
  | 'retiro'
  | 'compra'
  | 'renovacion'
  | 'gasto_publicacion'
  | 'reembolso'

export type MovimientoSubtipo = 'pedido' | 'producto'

export type MovimientoDireccion = 'entrada' | 'salida'

export type MovimientoBilleteraRow = {
  id: number
  usuarioId: string
  tipo: MovimientoTipo
  subtipo: MovimientoSubtipo | null
  direccion: MovimientoDireccion
  monto: number
  estado: string
  fecha: string
  referenciaId: number | null
  descripcion: string | null
  contraparteUsuario: string | null
  contraparteRol: 'seller' | 'provider' | null
  renovadoPorId: string | null
  renovadoPorUsuario: string | null
}

export type GetMovimientosBilleteraParams = {
  usuarioId: string | null
  tipo: MovimientoTipo | null
  subtipo: MovimientoSubtipo | null
  estado: string | null
  fechaDesde: string | null
  fechaHasta: string | null
  page: number
  pageSize: number
}

export type GetMovimientosBilleteraAdminParams =
  GetMovimientosBilleteraParams & {
    adminId: string | null
  }

export type MovimientosResponse = {
  data: MovimientoBilleteraRow[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  totalPorTipo: Record<MovimientoTipo, number>
}

export type GetMovimientosBilleteraAdminResponse = MovimientosResponse

export type RecargaFormData = {
  usuario_id: string
  monto: number
}

export type RetiroFormData = {
  usuario_id: string
  monto: number
}

export interface BilleteraFilters {
  usuario?: string
  montoMin?: number
  montoMax?: number
  fechaDesde?: string
  fechaHasta?: string
}

export interface MovimientosFilters {
  tipo?: 'recarga' | 'retiro' | null
  estado?: 'aprobado' | 'pendiente' | 'rechazado' | null
  usuario?: string
  montoMin?: number
  montoMax?: number
  fechaDesde?: string
  fechaHasta?: string
}
