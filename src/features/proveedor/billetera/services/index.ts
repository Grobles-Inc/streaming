import { Database } from '@/types/supabase'
import { supabase } from '@/lib/supabase'
import { getConfiguracionActual } from '@/features/proveedor/productos/services'

export type Billetera = Database['public']['Tables']['billeteras']['Row']
export type Usuario = Database['public']['Tables']['usuarios']['Row']
export type BilleteraUpdate =
  Database['public']['Tables']['billeteras']['Update']
export type Retiro = Database['public']['Tables']['retiros']['Row']
export type RetiroInsert = Database['public']['Tables']['retiros']['Insert']

// Tipo para crear retiro con campos adicionales
export type CreateRetiroData = {
  monto: number
  usuario_id: string
  estado: 'aprobado' | 'pendiente' | 'rechazado'
  monto_soles?: number
  comision_admin?: number
}

// Get billetera by usuario ID
export const getBilleteraByUsuarioId = async (
  usuarioId: string
): Promise<Billetera | null> => {
  const { data, error } = await supabase
    .from('billeteras')
    .select('created_at, id, saldo, updated_at, usuario_id')
    .eq('usuario_id', usuarioId)
    .single()

  if (error) {
    console.error('Error fetching billetera:', error)
    return null
  }

  return data
}

// Update billetera saldo
export const updateBilleteraSaldo = async (
  usuarioId: string,
  updates: BilleteraUpdate
): Promise<Billetera | null> => {
  const { data, error } = await supabase
    .from('billeteras')
    .update(updates)
    .eq('usuario_id', usuarioId)
    .select()
    .single()

  if (error) {
    console.error('Error updating billetera:', error)
    return null
  }

  return data
}

// Agregar fondos a la billetera
export const agregarFondos = async (
  usuarioId: string,
  monto: number
): Promise<Billetera | null> => {
  // Primero obtenemos el saldo actual
  const billetera = await getBilleteraByUsuarioId(usuarioId)
  if (!billetera) return null

  const nuevoSaldo = billetera.saldo + monto

  return await updateBilleteraSaldo(usuarioId, { saldo: nuevoSaldo })
}

// Retirar fondos de la billetera
export const retirarFondos = async (
  usuarioId: string,
  monto: number
): Promise<Billetera | null> => {
  // Primero obtenemos el saldo actual
  const billetera = await getBilleteraByUsuarioId(usuarioId)
  if (!billetera) return null

  // Verificar que hay fondos suficientes
  if (billetera.saldo < monto) {
    throw new Error('Fondos insuficientes')
  }

  const nuevoSaldo = billetera.saldo - monto

  return await updateBilleteraSaldo(usuarioId, { saldo: nuevoSaldo })
}

// Crear retiro con comisión del administrador
export const createRetiro = async (
  retiroData: CreateRetiroData
): Promise<Retiro | null> => {
  try {
    // 1. Obtener configuración para la comisión
    const configuracion = await getConfiguracionActual()
    if (!configuracion) {
      throw new Error('No se pudo obtener la configuración del sistema')
    }

    const comisionPorcentaje = configuracion.comision || 10

    // 2. Verificar saldo del usuario (solo para validación, no retirar aún)
    const billeteraUsuario = await getBilleteraByUsuarioId(
      retiroData.usuario_id
    )
    if (!billeteraUsuario) {
      throw new Error('No se encontró la billetera del usuario')
    }

    if (billeteraUsuario.saldo < retiroData.monto) {
      throw new Error('Saldo insuficiente para el retiro solicitado')
    }

    // 3. Calcular comisión (para mostrar información al usuario)
    const comisionAdmin = parseFloat(
      (retiroData.monto * (comisionPorcentaje / 100)).toFixed(2)
    )
    const montoNetoUsuario = parseFloat(
      (retiroData.monto - comisionAdmin).toFixed(2)
    )

    // 4. Crear el registro de retiro PENDIENTE sin mover fondos
    // Los fondos se mueven cuando el admin apruebe
    const { data, error } = await supabase
      .from('retiros')
      .insert({
        usuario_id: retiroData.usuario_id,
        monto: montoNetoUsuario, // El monto que efectivamente recibirá el usuario
        estado: 'pendiente', // Siempre pendiente hasta aprobación del admin
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating retiro:', error)
      throw new Error('Error al crear el registro de retiro')
    }

    return data
  } catch (error) {
    console.error('Error en createRetiro:', error)
    throw error
  }
}

// Función simplificada - el trigger se encarga del procesamiento de fondos
export const procesarRetiroAprobado = async (
  retiroId: number
): Promise<boolean> => {
  try {
    // Solo verificamos que el retiro existe
    // El trigger se encargará de manejar los fondos y comisiones automáticamente
    const { data: retiro, error: retiroError } = await supabase
      .from('retiros')
      .select('created_at, id, saldo, updated_at, usuario_id')
      .eq('id', retiroId)
      .single()

    if (retiroError || !retiro) {
      throw new Error('Retiro no encontrado')
    }

    console.log('Retiro procesado correctamente por el trigger')
    return true
  } catch (error) {
    console.error('Error procesando retiro aprobado:', error)
    throw error
  }
}

// Get historial de transacciones (desde recargas como ejemplo)
export const getHistorialTransacciones = async (usuarioId: string) => {
  const { data, error } = await supabase
    .from('recargas')
    .select('created_at, id, saldo, updated_at, usuario_id')
    .eq('usuario_id', usuarioId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching transacciones:', error)
    return []
  }

  return data || []
}

// Get historial de retiros
export const getHistorialRetiros = async (usuarioId: string) => {
  const { data, error } = await supabase
    .from('retiros')
    .select('created_at, id, saldo, updated_at, usuario_id')
    .eq('usuario_id', usuarioId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching retiros:', error)
    return []
  }

  return data || []
}

// Get historial de compras/pedidos del proveedor
export const getHistorialCompras = async (proveedorId: string) => {
  const { data, error } = await supabase
    .from('compras')
    .select(
      `
      *,
      productos:producto_id(nombre, precio_publico),
      usuarios:vendedor_id(nombres, apellidos, email, telefono, usuario)
    `
    )
    .eq('proveedor_id', proveedorId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching compras:', error)
    return []
  }

  return data || []
}

// Get historial de gastos por publicación de productos
export const getHistorialGastosPublicacion = async (proveedorId: string) => {
  const { data, error } = await supabase
    .from('movimientos_billetera')
    .select(
      'id, monto, estado, created_at, updated_at, referencia_id, descripcion'
    )
    .eq('usuario_id', proveedorId)
    .eq('tipo', 'gasto_publicacion')
    .eq('direccion', 'salida')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching gastos publicación:', error)
    return []
  }

  return (data ?? []).map((movimiento) => ({
    id: `gasto_pub_${movimiento.id}`,
    usuario_id: proveedorId,
    monto: movimiento.monto,
    estado: movimiento.estado ?? 'completado',
    created_at: movimiento.created_at,
    updated_at: movimiento.updated_at ?? movimiento.created_at,
    tipo: 'gasto_publicacion' as const,
    producto_publicado: {
      id: movimiento.referencia_id ?? 0,
      nombre: movimiento.descripcion ?? '',
    },
  }))
}

// Get historial de renovaciones de productos
export const getHistorialRenovaciones = async (proveedorId: string) => {
  const { data, error } = await supabase
    .from('movimientos_billetera')
    .select(
      'id, monto, estado, created_at, updated_at, referencia_id, descripcion'
    )
    .eq('usuario_id', proveedorId)
    .eq('tipo', 'renovacion')
    .eq('subtipo', 'producto')
    .eq('direccion', 'salida')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching historial renovaciones:', error)
    return []
  }

  return (data ?? []).map((movimiento) => ({
    id: `renovacion_${movimiento.id}`,
    usuario_id: proveedorId,
    monto: movimiento.monto,
    estado: movimiento.estado ?? 'completado',
    created_at: movimiento.created_at,
    updated_at: movimiento.updated_at ?? movimiento.created_at,
    tipo: 'renovacion' as const,
    producto_publicado: {
      id: movimiento.referencia_id ?? 0,
      nombre: movimiento.descripcion ?? '',
    },
  }))
}

// Get historial de renovaciones de pedidos hechas por vendedores
export const getHistorialRenovacionesPedidos = async (proveedorId: string) => {
  try {
    // Obtener pedidos del proveedor que han sido renovados por vendedores
    const { data: compras, error: comprasError } = await supabase
      .from('compras')
      .select(
        `
        id,
        precio,
        estado,
        renovado,
        created_at,
        updated_at,
        fecha_expiracion,
        productos:producto_id(nombre, precio_publico, tiempo_uso, precio_renovacion),
        usuarios:vendedor_id(nombres, apellidos, email, telefono, usuario)
      `
      )
      .eq('proveedor_id', proveedorId)
      .eq('estado', 'renovado')
      .order('updated_at', { ascending: false })

    if (comprasError) {
      console.error(
        'Error fetching compras para renovaciones de pedidos:',
        comprasError
      )
      return []
    }

    if (!compras || compras.length === 0) {
      return []
    }

    // Mapear las compras renovadas (ya filtradas por la consulta)
    const renovacionesPedidos = compras.map((compra) => {
      const producto = Array.isArray(compra.productos)
        ? compra.productos[0]
        : compra.productos
      const usuario = Array.isArray(compra.usuarios)
        ? compra.usuarios[0]
        : compra.usuarios
      const precioRenovacion = producto?.precio_renovacion || 0

      // La fecha de renovación es cuando se actualizó la compra (cuando el vendedor renovó)
      // Si no hay updated_at disponible, usar created_at como fallback
      const fechaRenovacion = compra.updated_at || compra.created_at

      return {
        id: `renovacion_pedido_${compra.id}`,
        usuario_id: proveedorId,
        vendedor_id: usuario?.nombres || null,
        monto: precioRenovacion,
        estado: 'completado',
        created_at: fechaRenovacion, // Usar fecha calculada de renovación
        updated_at: fechaRenovacion,
        tipo: 'renovacion_pedido' as const,
        // Información adicional del producto y vendedor
        productos: producto
          ? {
              nombre: producto.nombre,
              precio_publico: producto.precio_publico,
            }
          : undefined,
        usuarios: usuario
          ? {
              usuario: usuario.usuario,
              nombres: usuario.nombres,
              apellidos: usuario.apellidos,
              email: usuario.email,
              telefono: usuario.telefono,
            }
          : null,
      }
    })

    return renovacionesPedidos
  } catch (error) {
    console.error('Error fetching historial renovaciones pedidos:', error)
    return []
  }
}

// Get historial de reembolsos procesados por el proveedor
export const getHistorialReembolsos = async (proveedorId: string) => {
  try {
    // Obtener compras reembolsadas donde el proveedor tuvo que pagar el reembolso
    const { data: comprasReembolsadas, error: comprasError } = await supabase
      .from('compras')
      .select(
        `
        id,
        monto_reembolso,
        estado,
        updated_at,
        created_at,
        productos:producto_id(nombre, precio_publico),
        usuarios:vendedor_id(nombres, apellidos, email, telefono, usuario)
      `
      )
      .eq('proveedor_id', proveedorId)
      .eq('estado', 'reembolsado')
      .gt('monto_reembolso', 0)
      .order('updated_at', { ascending: false })

    if (comprasError) {
      console.error('Error fetching compras reembolsadas:', comprasError)
      return []
    }

    if (!comprasReembolsadas || comprasReembolsadas.length === 0) {
      return []
    }

    // Mapear compras reembolsadas a transacciones de reembolso
    const reembolsos = comprasReembolsadas.map((compra) => {
      const producto = Array.isArray(compra.productos)
        ? compra.productos[0]
        : compra.productos
      const usuario = Array.isArray(compra.usuarios)
        ? compra.usuarios[0]
        : compra.usuarios

      return {
        id: `reembolso_${compra.id}`,
        usuario_id: proveedorId,
        monto: compra.monto_reembolso,
        estado: 'completado',
        created_at: compra.updated_at, // Usar updated_at como fecha del reembolso
        updated_at: compra.updated_at,
        tipo: 'reembolso' as const,
        // Información adicional del producto y vendedor
        productos: producto
          ? {
              nombre: producto.nombre,
              precio_publico: producto.precio_publico,
            }
          : undefined,
        usuarios: usuario
          ? {
              usuario: usuario.usuario,
              nombres: usuario.nombres,
              apellidos: usuario.apellidos,
              email: usuario.email,
              telefono: usuario.telefono,
            }
          : null,
      }
    })

    return reembolsos
  } catch (error) {
    console.error('Error fetching historial reembolsos:', error)
    return []
  }
}

// Get historial completo mediante RPC de movimientos de billetera
export const getHistorialCompleto = async (usuarioId: string) => {
  if (!usuarioId?.trim()) {
    const error = new Error('Usuario requerido') as Error & { code: '22004' }
    error.code = '22004'
    throw error
  }

  type MovimientosRpcArgs = {
    p_usuario_id: string
    p_tipo: string | null
    p_subtipo: string | null
    p_estado: string | null
    p_fecha_desde: string | null
    p_fecha_hasta: string | null
    p_page: number
    p_page_size: number
  }

  const rpcArgs: MovimientosRpcArgs = {
    p_usuario_id: usuarioId,
    p_tipo: null,
    p_subtipo: null,
    p_estado: null,
    p_fecha_desde: null,
    p_fecha_hasta: null,
    p_page: 1,
    p_page_size: 50,
  }
  const { data, error } = await supabase.rpc(
    'get_movimientos_billetera',
    rpcArgs as never
  )

  if (error) {
    if (error.code === '42501') {
      const unauthorized = new Error(
        'Sesión expirada o usuario no autorizado'
      ) as Error & { code: '42501' }
      unauthorized.code = '42501'
      throw unauthorized
    }
    if (error.code === '22004') {
      const required = new Error('Usuario requerido') as Error & {
        code: '22004'
      }
      required.code = '22004'
      throw required
    }
    throw error
  }

  if (!data || typeof data !== 'object') return []

  const result = data as { data?: unknown[] }
  const rows = Array.isArray(result.data) ? result.data : []

  return rows.map((raw) => {
    const row = raw as Record<string, unknown>
    const tipo = String(row.tipo ?? '')
    const movimientoId = (row.id as string | number | undefined) ?? ''
    const referenciaId = ((row.referenciaId ?? row.referencia_id) as string | number | undefined) ?? ''
    const contraparteUsuario = String(row.contraparteUsuario ?? row.contraparte_usuario ?? '')
    const contraparteRol = String(row.contraparteRol ?? row.contraparte_rol ?? '')

    return {
      id: movimientoId,
      referenciaId,
      contraparteUsuario,
      contraparteRol,
      usuario_id: String(row.usuarioId ?? row.usuario_id ?? usuarioId),
      monto: Number(row.monto ?? 0),
      estado: String(row.estado ?? ''),
      created_at: String(row.fecha ?? row.created_at ?? ''),
      updated_at: String(row.fecha ?? row.updated_at ?? row.created_at ?? ''),
      tipo: tipo as
        | 'recarga'
        | 'retiro'
        | 'compra'
        | 'renovacion'
        | 'gasto_publicacion'
        | 'reembolso',
      direccion: String(row.direccion ?? ''),
      subtipo: (row.subtipo ?? null) as 'pedido' | 'producto' | null,
      descripcion: (row.descripcion ?? null) as string | null,
    }
  })
}

// Fila de historial que devuelve getHistorialTransacciones. `estado` y `monto`
// no están en el select, por eso quedan opcionales.
type TransaccionHistorial = {
  created_at?: string
  id?: number
  saldo?: number
  updated_at?: string | null
  usuario_id?: string
  estado?: string
  monto?: number
}

// Get stats de billetera para dashboard
export const getBilleteraStats = async (usuarioId: string) => {
  const billetera = await getBilleteraByUsuarioId(usuarioId)
  const transacciones: TransaccionHistorial[] =
    await getHistorialTransacciones(usuarioId)

  if (!billetera) {
    return {
      saldoActual: 0,
      totalRecargas: 0,
      transaccionesRecientes: 0,
    }
  }

  // El select de getHistorialTransacciones no trae estado ni monto: el filtro
  // nunca matchea y el total queda en 0 (comportamiento actual, sin cambios).
  const totalRecargas = transacciones
    .filter((t: { estado?: string }) => t.estado === 'completado')
    .reduce((sum: number, t: { monto?: number }) => sum + (t.monto ?? 0), 0)

  return {
    saldoActual: billetera.saldo,
    totalRecargas,
    transaccionesRecientes: transacciones.slice(0, 5).length,
  }
}
