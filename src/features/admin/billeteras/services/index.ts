import { supabase } from '@/lib/supabase'
import type {
  Billetera,
  GetMovimientosBilleteraParams,
  GetMovimientosBilleteraAdminParams,
  MovimientosResponse,
  GetMovimientosBilleteraRpcArgs,
  GetMovimientosBilleteraAdminRpcArgs,
  Recarga,
  Retiro,
  RecargaFormData,
  RetiroFormData,
} from '../data/types'

const formatDateFilter = (value: string | null) => {
  if (!value) return null
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : value.slice(0, 10)
}

const EMPTY_TOTAL_POR_TIPO = {
  recarga: 0,
  retiro: 0,
  compra: 0,
  renovacion: 0,
  gasto_publicacion: 0,
  reembolso: 0,
}

export class MovimientosRpcError extends Error {
  constructor(
    public code: '42501' | '22004' | 'UNKNOWN',
    message: string
  ) {
    super(message)
  }
}

export class BilleterasService {
  // Obtener todas las billeteras con información de usuarios
  static async getBilleteras(): Promise<Billetera[]> {
    const { data, error } = await supabase
      .from('billeteras')
      .select(
        `
        *,
        usuario:usuarios!usuario_id(
          id,
          usuario,
          nombres,
          apellidos,
          email,
          telefono,
          rol
        )
      `
      )
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error al obtener billeteras:', error)
      throw error
    }

    return data || []
  }

  // Obtener billetera por usuario ID
  static async getBilleteraByUsuario(
    usuarioId: string
  ): Promise<Billetera | null> {
    const { data, error } = await supabase
      .from('billeteras')
      .select(
        `
        *,
        usuario:usuarios!usuario_id(
          id,
          usuario,
          nombres,
          apellidos,
          email,
          telefono,
          rol
        )
      `
      )
      .eq('usuario_id', usuarioId)
      .single()

    if (error) {
      console.error('Error al obtener billetera:', error)
      throw error
    }

    return data
  }

  // Obtener todas las recargas
  static async getRecargas(): Promise<Recarga[]> {
    const { data, error } = await supabase
      .from('recargas')
      .select(
        `
        *,
        usuario:usuarios!usuario_id(
          id,
          usuario,
          nombres,
          apellidos,
          email,
          telefono,
          rol
        )
      `
      )
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error al obtener recargas:', error)
      throw error
    }

    return data || []
  }

  // Obtener recargas por usuario
  static async getRecargasByUsuario(usuarioId: string): Promise<Recarga[]> {
    const { data, error } = await supabase
      .from('recargas')
      .select(
        `
        *,
        usuario:usuarios!usuario_id(
          id,
          usuario,
          nombres,
          apellidos,
          email,
          telefono,
          rol
        )
      `
      )
      .eq('usuario_id', usuarioId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error al obtener recargas del usuario:', error)
      throw error
    }

    return data || []
  }

  // Obtener todos los retiros
  static async getRetiros(): Promise<Retiro[]> {
    const { data, error } = await supabase
      .from('retiros')
      .select(
        `
        *,
        usuario:usuarios!usuario_id(
          id,
          usuario,
          nombres,
          apellidos,
          email,
          telefono,
          rol
        )
      `
      )
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error al obtener retiros:', error)
      throw error
    }

    return data || []
  }

  // Obtener retiros por usuario
  static async getRetirosByUsuario(usuarioId: string): Promise<Retiro[]> {
    const { data, error } = await supabase
      .from('retiros')
      .select(
        `
        *,
        usuario:usuarios!usuario_id(
          id,
          usuario,
          nombres,
          apellidos,
          email,
          telefono,
          rol
        )
      `
      )
      .eq('usuario_id', usuarioId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error al obtener retiros del usuario:', error)
      throw error
    }

    return data || []
  }

  // Crear nueva recarga
  static async createRecarga(data: RecargaFormData): Promise<Recarga> {
    const { data: recarga, error } = await supabase
      .from('recargas')
      .insert([
        {
          usuario_id: data.usuario_id,
          monto: data.monto,
          estado: 'pendiente',
        },
      ])
      .select(
        `
        *,
        usuario:usuarios!usuario_id(
          id,
          usuario,
          nombres,
          apellidos,
          email,
          telefono,
          rol
        )
      `
      )
      .single()

    if (error) {
      console.error('Error al crear recarga:', error)
      throw error
    }

    return recarga
  }

  // Crear nuevo retiro
  static async createRetiro(data: RetiroFormData): Promise<Retiro> {
    const { data: retiro, error } = await supabase
      .from('retiros')
      .insert([
        {
          usuario_id: data.usuario_id,
          monto: data.monto,
          estado: 'pendiente',
        },
      ])
      .select(
        `
        *,
        usuario:usuarios!usuario_id(
          id,
          usuario,
          nombres,
          apellidos,
          email,
          telefono,
          rol
        )
      `
      )
      .single()

    if (error) {
      console.error('Error al crear retiro:', error)
      throw error
    }

    return retiro
  }

  // Actualizar estado de recarga
  static async updateRecargaEstado(
    recargaId: number,
    estado: 'aprobado' | 'pendiente' | 'rechazado'
  ): Promise<Recarga> {
    const { data, error } = await supabase
      .from('recargas')
      .update({ estado })
      .eq('id', recargaId)
      .select(
        `
        *,
        usuario:usuarios!usuario_id(
          id,
          usuario,
          nombres,
          apellidos,
          email,
          telefono,
          rol
        )
      `
      )
      .single()

    if (error) {
      console.error('Error al actualizar recarga:', error)
      throw error
    }

    return data
  }

  // Actualizar estado de retiro
  static async updateRetiroEstado(
    retiroId: number,
    estado: 'aprobado' | 'pendiente' | 'rechazado'
  ): Promise<Retiro> {
    const { data, error } = await supabase
      .from('retiros')
      .update({ estado })
      .eq('id', retiroId)
      .select(
        `
        *,
        usuario:usuarios!usuario_id(
          id,
          usuario,
          nombres,
          apellidos,
          email,
          telefono,
          rol
        )
      `
      )
      .single()

    if (error) {
      console.error('Error al actualizar retiro:', error)
      throw error
    }

    return data
  }

  // Obtener movimientos propios (RPC para vistas estándar)
  static async getMovimientosPaginados(
    params: GetMovimientosBilleteraParams
  ): Promise<MovimientosResponse> {
    if (!params.usuarioId?.trim()) {
      throw new MovimientosRpcError('22004', 'Usuario requerido')
    }

    const page = params.page ?? 1
    const pageSize = params.pageSize ?? 50
    const rpcArgs: GetMovimientosBilleteraRpcArgs = {
      p_usuario_id: params.usuarioId as string,
      p_tipo: params.tipo ?? null,
      p_subtipo: params.subtipo ?? null,
      p_estado: params.estado ?? null,
      p_fecha_desde: formatDateFilter(params.fechaDesde),
      p_fecha_hasta: formatDateFilter(params.fechaHasta),
      p_page: page,
      p_page_size: pageSize,
    }
    const { data, error } = await supabase.rpc(
      'get_movimientos_billetera',
      rpcArgs as never
    )

    if (error) {
      if (error.code === '42501') {
        throw new MovimientosRpcError(
          '42501',
          'Sesión expirada o usuario no autorizado'
        )
      }
      if (error.code === '22004') {
        throw new MovimientosRpcError('22004', 'Usuario requerido')
      }
      throw new MovimientosRpcError('UNKNOWN', error.message)
    }

    return BilleterasService.mapMovimientosResponse(data, page, pageSize)
  }

  // Obtener movimientos de otro usuario (solo administradores)
  static async getMovimientosPaginadosAdmin(
    params: GetMovimientosBilleteraAdminParams
  ): Promise<MovimientosResponse> {
    if (!params.usuarioId?.trim()) {
      throw new MovimientosRpcError('22004', 'Usuario requerido')
    }
    if (!params.adminId?.trim()) {
      throw new MovimientosRpcError(
        '42501',
        'Sesión expirada o administrador no autorizado'
      )
    }

    const page = params.page ?? 1
    const pageSize = params.pageSize ?? 50
    const rpcArgs: GetMovimientosBilleteraAdminRpcArgs = {
      p_admin_id: params.adminId,
      p_usuario_id: params.usuarioId as string,
      p_tipo: params.tipo ?? null,
      p_subtipo: params.subtipo ?? null,
      p_estado: params.estado ?? null,
      p_fecha_desde: formatDateFilter(params.fechaDesde),
      p_fecha_hasta: formatDateFilter(params.fechaHasta),
      p_page: page,
      p_page_size: pageSize,
    }
    const { data, error } = await supabase.rpc(
      'get_movimientos_billetera_admin',
      rpcArgs as never
    )

    if (error) {
      if (error.code === '42501') {
        throw new MovimientosRpcError(
          '42501',
          'Sesión expirada o usuario no autorizado'
        )
      }
      if (error.code === '22004') {
        throw new MovimientosRpcError('22004', 'Usuario requerido')
      }
      throw new MovimientosRpcError('UNKNOWN', error.message)
    }

    return BilleterasService.mapMovimientosResponse(data, page, pageSize)
  }

  private static mapMovimientosResponse(
    data: unknown,
    fallbackPage: number,
    fallbackPageSize: number
  ): MovimientosResponse {
    if (!data || typeof data !== 'object') {
      return {
        data: [],
        total: 0,
        page: fallbackPage,
        pageSize: fallbackPageSize,
        totalPages: 0,
        totalPorTipo: EMPTY_TOTAL_POR_TIPO,
      }
    }

    const result = data as Record<string, unknown>
    const rawRows = Array.isArray(result.data) ? result.data : []
    const rows = rawRows.map((raw) => {
      const row = raw as Record<string, unknown>
      return {
        id: Number(row.id ?? 0),
        usuarioId: String(row.usuarioId ?? row.usuario_id ?? ''),
        tipo: String(
          row.tipo ?? ''
        ) as MovimientosResponse['data'][number]['tipo'],
        subtipo: (row.subtipo ??
          null) as MovimientosResponse['data'][number]['subtipo'],
        direccion: String(
          row.direccion ?? ''
        ) as MovimientosResponse['data'][number]['direccion'],
        monto: Number(row.monto ?? 0),
        estado: String(row.estado ?? ''),
        fecha: String(row.fecha ?? row.created_at ?? ''),
        referenciaId:
          row.referenciaId == null && row.referencia_id == null
            ? null
            : Number(row.referenciaId ?? row.referencia_id),
        descripcion: (row.descripcion ?? null) as string | null,
        contraparteUsuario: (row.contraparteUsuario ??
          row.contraparte_usuario ??
          null) as string | null,
        contraparteRol: (row.contraparteRol ?? row.contraparte_rol ?? null) as
          | 'seller'
          | 'provider'
          | null,
        renovadoPorId:
          row.renovadoPorId == null && row.renovado_por_id == null
            ? null
            : String(row.renovadoPorId ?? row.renovado_por_id),
        renovadoPorUsuario: (row.renovadoPorUsuario ??
          row.renovado_por_usuario ??
          null) as string | null,
      }
    })

    const rawTotals = result.totalPorTipo ?? result.total_por_tipo
    const totals =
      rawTotals && typeof rawTotals === 'object'
        ? (rawTotals as Record<string, unknown>)
        : {}

    return {
      data: rows,
      total: Number(result.total ?? 0),
      page: Number(result.page ?? fallbackPage),
      pageSize: Number(result.pageSize ?? result.page_size ?? fallbackPageSize),
      totalPages: Number(result.totalPages ?? result.total_pages ?? 0),
      totalPorTipo: {
        recarga: Number(totals.recarga ?? 0),
        retiro: Number(totals.retiro ?? 0),
        compra: Number(totals.compra ?? 0),
        renovacion: Number(totals.renovacion ?? 0),
        gasto_publicacion: Number(totals.gasto_publicacion ?? 0),
        reembolso: Number(totals.reembolso ?? 0),
      },
    }
  }

  // Obtener usuarios para selección
  static async getUsuarios() {
    const { data, error } = await supabase
      .from('usuarios')
      .select('id, nombres, apellidos, email, rol')
      .order('nombres', { ascending: true })

    if (error) {
      console.error('Error al obtener usuarios:', error)
      throw error
    }

    return data || []
  }
}
