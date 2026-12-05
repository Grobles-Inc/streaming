import { ColumnDef } from '@tanstack/react-table'
import {
  IconDots,
  IconEye,
  IconTrash,
  IconPackage,
  IconClock,
  IconStar,
  IconCheck,
  IconX,
  IconRefresh,
  IconShoppingCart,
} from '@tabler/icons-react'
import { cn } from '@/lib/utils'
import { getProxiedImageUrl } from '@/hooks/use-image-proxy'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ESTADOS_PRODUCTO_COLOR } from '../data/data'
import type { MappedProducto } from '../data/types'

// Props para las acciones
interface ProductosTableActionsProps {
  producto: MappedProducto
  onVer: (producto: MappedProducto) => void
  onEliminar: (id: string) => Promise<void>
  onCambiarEstado?: (
    id: string,
    estado: 'borrador' | 'publicado'
  ) => Promise<void>
}

// Componente de acciones
function ProductosTableActions({
  producto,
  onVer,
  onEliminar,
  onCambiarEstado,
}: ProductosTableActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' className='h-8 w-8 p-0'>
          <span className='sr-only'>Abrir menú</span>
          <IconDots className='h-4 w-4' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        <DropdownMenuItem onClick={() => onVer(producto)}>
          <IconEye className='mr-2 h-4 w-4' />
          Ver detalles
        </DropdownMenuItem>

        {/* Acciones para productos pendientes */}
        {producto.estado === 'pendiente' && onCambiarEstado && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() =>
                onCambiarEstado(producto.id.toString(), 'borrador')
              }
            >
              <IconX className='mr-2 h-4 w-4 text-orange-600' />
              Enviar a borrador
            </DropdownMenuItem>
          </>
        )}

        {producto.puedeEliminar && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onEliminar(producto.id.toString())}
              className='text-red-600 focus:text-red-600'
            >
              <IconTrash className='mr-2 h-4 w-4' />
              Eliminar
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// Definir las columnas
export function createProductosColumns(
  onVer: (producto: MappedProducto) => void,
  onEliminar: (id: string) => Promise<void>,
  onCambiarEstado?: (
    id: string,
    estado: 'borrador' | 'publicado'
  ) => Promise<void>
): ColumnDef<MappedProducto>[] {
  return [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label='Seleccionar todo'
          className='translate-y-[2px]'
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label='Seleccionar fila'
          className='translate-y-[2px]'
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: 'nombre',
      header: 'Producto',
      cell: ({ row }) => {
        const producto = row.original
        return (
          <div className='flex max-w-[300px] items-center space-x-3'>
            <Avatar className='h-10 w-10'>
              <AvatarImage
                src={getProxiedImageUrl(producto.imagenUrl, 'thumb')}
                alt={producto.nombre}
              />
              <AvatarFallback>
                <IconPackage className='h-4 w-4' />
              </AvatarFallback>
            </Avatar>
            <div className='min-w-0 flex-1'>
              <div className='truncate font-medium'>{producto.nombre}</div>
              <div className='text-muted-foreground text-xs'>
                {producto.categoriaNombre}
              </div>
              {producto.etiquetas.length > 0 && (
                <div className='mt-1 flex flex-wrap gap-1'>
                  {producto.etiquetas.slice(0, 2).map((etiqueta) => (
                    <Badge key={etiqueta} variant='outline' className='text-xs'>
                      {etiqueta}
                    </Badge>
                  ))}
                  {producto.etiquetas.length > 2 && (
                    <Badge variant='outline' className='text-xs'>
                      +{producto.etiquetas.length - 2}
                    </Badge>
                  )}
                </div>
              )}
              {/* Badges de características */}
              <div className='mt-1 flex flex-wrap gap-1'>
                {producto.nuevo && (
                  <Badge
                    variant='outline'
                    className='border-blue-200 bg-blue-50 text-xs text-blue-700'
                  >
                    <IconStar className='mr-1 h-2 w-2' />
                    Nuevo
                  </Badge>
                )}
              </div>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'proveedorNombre',
      header: 'Proveedor',
      cell: ({ row }) => {
        const proveedor = row.getValue('proveedorNombre') as string
        return (
          <div className='max-w-[150px] truncate'>
            <span className='font-medium'>{proveedor}</span>
          </div>
        )
      },
    },
    {
      accessorKey: 'precioPublicoFormateado',
      header: 'Precios',
      cell: ({ row }) => {
        const precio = row.getValue('precioPublicoFormateado') as string
        const producto = row.original
        return (
          <div className='space-y-1'>
            <div className='text-right font-mono'>
              <span
                className={cn(
                  'inline-flex items-center rounded-md px-2 py-1 text-sm font-medium',
                  'border border-green-200 bg-green-50 text-green-700'
                )}
              >
                {precio}
              </span>
            </div>
            <div className='text-muted-foreground text-right text-xs'>
              Vendedor: {producto.precioVendedorFormateado}
            </div>
            {producto.precioRenovacionFormateado && (
              <div className='text-muted-foreground text-right text-xs'>
                Renovación: {producto.precioRenovacionFormateado}
              </div>
            )}
          </div>
        )
      },
      meta: {
        className: 'text-right',
      },
    },
    {
      accessorKey: 'estado',
      header: 'Estado',
      cell: ({ row }) => {
        const estado = row.getValue('estado') as string
        const getEstadoBadge = (estado: string) => {
          switch (estado) {
            case 'publicado':
              return {
                variant: 'default' as const,
                label: 'Publicado',
                className: ESTADOS_PRODUCTO_COLOR.publicado,
                icon: IconCheck,
              }
            case 'borrador':
              return {
                variant: 'secondary' as const,
                label: 'Borrador',
                className: ESTADOS_PRODUCTO_COLOR.borrador,
                icon: IconX,
              }
            case 'pendiente':
              return {
                variant: 'outline' as const,
                label: 'Pendiente',
                className: ESTADOS_PRODUCTO_COLOR.pendiente,
                icon: IconClock,
              }
            default:
              return {
                variant: 'outline' as const,
                label: estado,
                className: '',
                icon: IconClock,
              }
          }
        }

        const badge = getEstadoBadge(estado)
        const Icon = badge.icon

        return (
          <div className='flex items-center gap-2'>
            <Badge variant={badge.variant} className={badge.className}>
              <Icon className='mr-1 h-3 w-3' />
              {badge.label}
            </Badge>
          </div>
        )
      },
    },
    {
      accessorKey: 'configuracion',
      header: 'Configuración',
      enableHiding: true,
      cell: ({ row }) => {
        const producto = row.original
        return (
          <div className='space-y-1'>
            <div className='flex items-center gap-1'>
              <Badge
                variant={producto.renovable ? 'default' : 'outline'}
                className='text-xs'
              >
                <IconRefresh className='mr-1 h-2 w-2' />
                {producto.renovable ? 'Renovable' : 'No Renovable'}
              </Badge>
            </div>
            <div className='flex items-center gap-1'>
              {producto.muestraDisponibilidadStock ? (
                <IconCheck className='h-3 w-3 text-green-600' />
              ) : (
                <IconX className='h-3 w-3 text-red-600' />
              )}
              <span className='text-muted-foreground text-xs'>
                Muestra Stock
              </span>
            </div>
            <div className='flex items-center gap-1'>
              {producto.deshabilitarBotonComprar ? (
                <IconX className='h-3 w-3 text-red-600' />
              ) : (
                <IconShoppingCart className='h-3 w-3 text-green-600' />
              )}
              <span className='text-muted-foreground text-xs'>
                Botón Comprar
              </span>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'tiempoUsoFormateado',
      header: 'Tiempo de Uso',
      cell: ({ row }) => {
        const tiempo = row.getValue('tiempoUsoFormateado') as string
        return (
          <div className='text-center'>
            <Badge variant='outline' className='text-xs'>
              <IconClock className='mr-1 h-3 w-3' />
              {tiempo}
            </Badge>
          </div>
        )
      },
    },
    {
      accessorKey: 'fechaCreacion',
      header: 'Fecha Creación',
      cell: ({ row }) => {
        const fecha = row.getValue('fechaCreacion') as Date

        return (
          <div className='space-y-1'>
            <div className='text-sm'>
              {fecha.toLocaleDateString('es-PE', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </div>
            <div className='text-muted-foreground text-xs'>
              {fecha.toLocaleTimeString('es-PE', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
          </div>
        )
      },
    },
    {
      id: 'actions',
      enableHiding: false,
      cell: ({ row }) => (
        <ProductosTableActions
          producto={row.original}
          onVer={onVer}
          onEliminar={onEliminar}
          onCambiarEstado={onCambiarEstado}
        />
      ),
    },
  ]
}
