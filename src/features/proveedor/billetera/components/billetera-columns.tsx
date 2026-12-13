import { ColumnDef } from '@tanstack/react-table'
import { useConversionRate } from '@/hooks/use-conversion'
import { Badge } from '@/components/ui/badge'
import { DataTableColumnHeader } from '@/components/data-table'

// Declaración de extensión removida para evitar conflictos de tipos

// Tipo para transacciones combinadas (recargas + retiros + compras)
type TransaccionCompleta = {
  id: string | number
  referenciaId?: string | number | null
  contraparteUsuario?: string | null
  contraparteRol?: string | null
  subtipo?: 'pedido' | 'producto' | null
  usuario_id?: string
  proveedor_id?: string
  vendedor_id?: string | null
  monto: number
  precio?: number
  estado: string
  created_at: string
  updated_at: string
  tipo:
    | 'recarga'
    | 'retiro'
    | 'compra'
    | 'gasto_publicacion'
    | 'renovacion'
    | 'renovacion_pedido'
    | 'reembolso'
  // Propiedades específicas para compras
  nombre_cliente?: string
  telefono_cliente?: string
  productos?: {
    nombre: string
    precio_publico: number
  }
  usuarios?: {
    usuario?: string
    nombres: string
    apellidos: string
    email: string
    telefono: string | null
  } | null
  producto_publicado?: {
    id: number
    nombre: string
  }
}

// Componente para mostrar el monto con conversión
const MontoCell = ({ transaccion }: { transaccion: TransaccionCompleta }) => {
  const { conversion: tasaConversion } = useConversionRate()

  const montoDolares = transaccion.monto // El monto ya está en dólares
  const valorEnSoles = (montoDolares * tasaConversion).toFixed(2)

  const formattedDolares = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(montoDolares)

  const formattedSoles = new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
    minimumFractionDigits: 2,
  }).format(parseFloat(valorEnSoles))

  // Color y signo según el tipo
  let colorClass = ''
  let signo = ''
  let descripcion = ''

  switch (transaccion.tipo) {
    case 'recarga':
      colorClass = 'text-green-600'
      signo = '+'
      descripcion = 'Dólares: '
      break
    case 'retiro':
      colorClass = 'text-red-600'
      signo = '-'
      descripcion = 'Dólares: '
      break
    case 'compra':
      colorClass = 'text-blue-600'
      signo = '+'
      descripcion = 'Venta: '
      break
    case 'gasto_publicacion':
      colorClass = 'text-orange-600'
      signo = '-'
      descripcion = 'Gasto de publicación: '
      break
    case 'renovacion':
      colorClass = 'text-purple-600'
      signo = '-'
      descripcion = 'Renovación Producto: '
      break
    case 'renovacion_pedido':
      colorClass = 'text-purple-600'
      signo = '+'
      descripcion = 'Renovación Pedido: '
      break
    case 'reembolso':
      colorClass = 'text-red-600'
      signo = '-'
      descripcion = 'Reembolso: '
      break
    default:
      colorClass = 'text-gray-600'
      descripcion = 'Dólares: '
  }

  return (
    <div className='space-y-1 text-left font-medium'>
      <span className={`${colorClass}`}>
        {signo}
        {descripcion}
        {formattedDolares}
      </span>
      <div className='text-muted-foreground text-sm'>
        Equivale a {formattedSoles}
      </div>
    </div>
  )
}

export const columns: ColumnDef<TransaccionCompleta>[] = [
  {
    id: 'id',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='ID' />
    ),
    cell: ({ row }) => {
      const id = row.original.id
      return <div className='w-[80px] font-medium'>{id}</div>
    },
    enableSorting: false,
    filterFn: (row, _columnId, value: string) => {
      const id = String(row.original.id ?? '')
      return id.includes(String(value ?? ''))
    },
  },
  {
    id: 'referencia',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='ID de Compra' />
    ),
    cell: ({ row }) => {
      const transaccion = row.original as TransaccionCompleta
      const referenciaId = transaccion.referenciaId ?? null

      const isCompraRef =
        transaccion.tipo === 'compra' ||
        (transaccion.tipo === 'renovacion' && transaccion.subtipo === 'pedido')

      if (!referenciaId || !isCompraRef) {
        return <div className='text-muted-foreground text-xs'>-</div>
      }

      return <div className='font-medium text-xs'>{String(referenciaId)}</div>
    },
    enableSorting: false,
    enableHiding: true,
  },
  {
    id: 'cliente',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Usuario' />
    ),
    cell: ({ row }) => {
      const transaccion = row.original as TransaccionCompleta
      const contraparte = transaccion.contraparteUsuario

      if (!contraparte) {
        return <div className='text-muted-foreground text-xs'>-</div>
      }

      return <div className='font-medium text-xs'>{contraparte}</div>
    },
    enableSorting: false,
    enableHiding: true,
  },
  {
    id: 'tipo',
    accessorKey: 'tipo',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Tipo' />
    ),
    cell: ({ row }) => {
      const tipo = row.getValue('tipo') as string
      const transaccion = row.original

      // Configurar colores y texto según el tipo
      let variant: 'default' | 'secondary' | 'outline' = 'default'
      let className = ''
      let texto = ''

      switch (tipo) {
        case 'recarga':
          variant = 'default'
          className = 'bg-green-100 text-green-800'
          texto = 'Recarga'
          break
        case 'retiro':
          variant = 'secondary'
          className = 'bg-red-100 text-red-800'
          texto = 'Retiro'
          break
        case 'compra':
          variant = 'outline'
          className = 'bg-blue-100 text-blue-800'
          texto = 'Venta'
          break
        case 'gasto_publicacion':
          variant = 'outline'
          className = 'bg-orange-100 text-orange-800'
          texto = 'Publicación'
          break
        case 'renovacion':
          variant = 'outline'
          className = 'bg-purple-100 text-purple-800'
          texto = 'Renovación Producto'
          break
        case 'renovacion_pedido':
          variant = 'outline'
          className = 'bg-purple-100 text-purple-800'
          texto = 'Renovación Pedido'
          break
        case 'reembolso':
          variant = 'secondary'
          className = 'bg-red-100 text-red-800'
          texto = 'Reembolso'
          break
        default:
          texto = tipo
      }

      return (
        <div className='space-y-1'>
          <Badge variant={variant} className={className}>
            {texto}
          </Badge>
          {tipo === 'compra' && transaccion.productos && (
            <div className='text-muted-foreground text-xs'>
              {transaccion.productos.nombre}
            </div>
          )}
          {tipo === 'gasto_publicacion' && transaccion.producto_publicado && (
            <div className='text-muted-foreground text-xs'>
              {transaccion.producto_publicado.nombre}
            </div>
          )}
          {tipo === 'renovacion' && transaccion.producto_publicado && (
            <div className='text-muted-foreground text-xs'>
              {transaccion.producto_publicado.nombre}
            </div>
          )}
          {tipo === 'renovacion_pedido' && transaccion.productos && (
            <div className='text-muted-foreground text-xs'>
              {transaccion.productos.nombre}
            </div>
          )}
          {tipo === 'reembolso' && transaccion.productos && (
            <div className='text-muted-foreground text-xs'>
              {transaccion.productos.nombre}
            </div>
          )}
        </div>
      )
    },
  },
  {
    id: 'created_at',
    accessorKey: 'created_at',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Fecha' />
    ),
    cell: ({ row }) => {
      const fecha = new Date(row.getValue('created_at'))
      return (
        <div className='w-[140px]'>
          {fecha.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          })}{' '}
          {fecha.toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      )
    },
  },
  {
    id: 'monto',
    accessorKey: 'monto',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Monto' />
    ),
    cell: ({ row }) => {
      const transaccion = row.original
      return <MontoCell transaccion={transaccion} />
    },
  },
  {
    id: 'detalles',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Detalles' />
    ),
    cell: ({ row }) => {
      const transaccion = row.original

      switch (transaccion.tipo) {
        case 'compra':
          return (
            <div className='space-y-1'>
              {transaccion.usuarios && (
                <div className='text-sm'>
                  <span className='font-medium'>Vendedor:</span>{' '}
                  {transaccion.usuarios.usuario}
                </div>
              )}
              {transaccion.usuarios?.telefono && (
                <div className='text-muted-foreground text-xs'>
                  Tel: {transaccion.usuarios.telefono}
                </div>
              )}
            </div>
          )
        case 'gasto_publicacion':
          return (
            <div className='space-y-1'>
              <div className='text-sm'>
                <span className='font-medium'>Producto publicado:</span>
              </div>
              {transaccion.producto_publicado && (
                <div className='text-muted-foreground text-xs'>
                  ID: {transaccion.producto_publicado.id}
                </div>
              )}
            </div>
          )
        case 'renovacion':
          return (
            <div className='space-y-1'>
              <div className='text-sm'>
                <span className='font-medium'>Producto renovado:</span>
              </div>
              {transaccion.producto_publicado && (
                <div className='text-muted-foreground text-xs'>
                  ID: {transaccion.producto_publicado.id} • Renovación de cartel
                </div>
              )}
            </div>
          )
        case 'renovacion_pedido':
          return (
            <div className='space-y-1'>
              <div className='text-sm'>
                <span className='font-medium'>
                  Pedido renovado por vendedor:
                </span>
              </div>
              <div className='text-muted-foreground text-xs'>
                <span className='font-medium'>ID de Pedido:</span>{' '}
                {String(transaccion.id).replace('renovacion_pedido_', '')}
              </div>
              {transaccion.usuarios && (
                <div className='text-muted-foreground text-xs'>
                  Vendedor: {transaccion.usuarios.usuario}
                </div>
              )}
              {transaccion.productos && (
                <div className='text-muted-foreground text-xs'>
                  Producto: {transaccion.productos.nombre}
                </div>
              )}
            </div>
          )
        case 'reembolso':
          return (
            <div className='space-y-1'>
              <div className='text-sm'>
                <span className='font-medium'>Reembolso procesado:</span>
              </div>
              {transaccion.usuarios && (
                <div className='text-muted-foreground text-xs'>
                  Vendedor: {transaccion.usuarios.usuario}
                </div>
              )}
              {transaccion.productos && (
                <div className='text-muted-foreground text-xs'>
                  Producto: {transaccion.productos.nombre}
                </div>
              )}
            </div>
          )
        case 'recarga':
        case 'retiro':
          return (
            <div className='text-muted-foreground text-sm'>
              Transacción de {transaccion.tipo}
            </div>
          )
        default:
          return null
      }
    },
    enableSorting: false,
  },
  {
    id: 'estado',
    accessorKey: 'estado',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Estado' />
    ),
    cell: ({ row }) => {
      const estado = row.getValue('estado') as string
      return (
        <Badge
          variant={
            estado === 'aprobado' || estado === 'completado'
              ? 'default'
              : estado === 'pendiente'
                ? 'secondary'
                : 'destructive'
          }
        >
          {estado}
        </Badge>
      )
    },
  },
]
