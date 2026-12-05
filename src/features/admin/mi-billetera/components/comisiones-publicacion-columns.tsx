import { ColumnDef } from '@tanstack/react-table'
import {
  IconDots,
  IconEye,
  IconPackage,
  IconCalendar,
} from '@tabler/icons-react'
import { useConversionRate } from '@/hooks/use-conversion'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { ComisionPublicacion } from '../data/types'

interface ComisionesPublicacionTableActionsProps {
  comision: ComisionPublicacion
  onVer: (comision: ComisionPublicacion) => void
}

function ComisionesPublicacionTableActions({
  comision,
  onVer,
}: ComisionesPublicacionTableActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' className='h-8 w-8 p-0'>
          <span className='sr-only'>Abrir menú</span>
          <IconDots className='h-4 w-4' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        <DropdownMenuItem onClick={() => onVer(comision)}>
          <IconEye className='mr-2 h-4 w-4' />
          Ver detalles
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function MontoComisionCell({ monto }: { monto: number }) {
  const { conversion } = useConversionRate()
  const montoEnSoles = monto * conversion

  return (
    <div className='text-right'>
      <p className='font-semibold text-green-600 dark:text-green-400'>
        ${monto.toFixed(2)}
      </p>
      <p className='text-muted-foreground text-xs'>
        S/. {montoEnSoles.toFixed(2)}
      </p>
    </div>
  )
}

export const getComisionesPublicacionColumns = (
  onVer: (comision: ComisionPublicacion) => void
): ColumnDef<ComisionPublicacion>[] => {
  return [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label='Seleccionar todo'
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label='Seleccionar fila'
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: 'producto.nombre',
      header: 'Producto',
      cell: ({ row }) => {
        const producto = row.original.producto
        return (
          <div className='flex items-center space-x-3'>
            <div className='flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900'>
              <IconPackage className='h-4 w-4 text-blue-600 dark:text-blue-400' />
            </div>
            <div className='min-w-0 flex-1'>
              <p className='text-foreground truncate text-sm font-medium'>
                {producto.nombre}
              </p>
              <p className='text-muted-foreground text-xs'>
                ${producto.precio_publico.toFixed(2)}
              </p>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'proveedor',
      header: 'Proveedor',
      cell: ({ row }) => {
        const proveedor = row.original.proveedor
        const iniciales = `${proveedor.usuario.slice(0, 2).toUpperCase()}`

        return (
          <div className='flex items-center space-x-3'>
            <Avatar className='h-8 w-8'>
              <AvatarFallback className='text-xs'>
                {iniciales.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className='min-w-0 flex-1'>
              <p className='text-foreground truncate text-sm font-medium'>
                {proveedor.usuario}
              </p>
              <p className='text-muted-foreground text-xs'>
                @{proveedor.usuario}
              </p>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'monto_comision',
      header: 'Comisión (USD)',
      cell: ({ row }) => (
        <MontoComisionCell monto={row.original.monto_comision} />
      ),
    },
    {
      accessorKey: 'fecha_publicacion',
      header: 'Fecha Publicación',
      cell: ({ row }) => {
        const fecha = new Date(row.original.fecha_publicacion)
        return (
          <div className='flex items-center space-x-2'>
            <IconCalendar className='text-muted-foreground h-4 w-4' />
            <div>
              <p className='text-sm font-medium'>
                {fecha.toLocaleDateString('es-ES')}
              </p>
              <p className='text-muted-foreground text-xs'>
                {fecha.toLocaleTimeString('es-ES', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'producto.estado',
      header: 'Estado',
      cell: () => {
        return (
          <Badge
            variant='default'
            className='border-green-200 bg-green-50 text-green-700 hover:bg-green-100'
          >
            Publicado
          </Badge>
        )
      },
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <ComisionesPublicacionTableActions
          comision={row.original}
          onVer={onVer}
        />
      ),
      enableSorting: false,
    },
  ]
}
