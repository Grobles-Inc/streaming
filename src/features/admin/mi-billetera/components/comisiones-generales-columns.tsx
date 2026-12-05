import { ColumnDef } from '@tanstack/react-table'
import {
  IconDots,
  IconEye,
  IconPackage,
  IconWallet,
  IconCalendar,
} from '@tabler/icons-react'
import { cn } from '@/lib/utils'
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
import type { ComisionGeneral } from '../data/types'

function getTipoBadge(tipo: 'publicacion' | 'retiro') {
  switch (tipo) {
    case 'publicacion':
      return {
        variant: 'default' as const,
        label: 'Publicación',
        className: 'bg-blue-50 text-blue-700 border-blue-200',
        icon: IconPackage,
      }
    case 'retiro':
      return {
        variant: 'secondary' as const,
        label: 'Retiro',
        className: 'bg-orange-50 text-orange-700 border-orange-200',
        icon: IconWallet,
      }
  }
}

interface ComisionesGeneralesTableActionsProps {
  comision: ComisionGeneral
  onVer: (comision: ComisionGeneral) => void
}

function ComisionesGeneralesTableActions({
  comision,
  onVer,
}: ComisionesGeneralesTableActionsProps) {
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

export const getComisionesGeneralesColumns = (
  onVer: (comision: ComisionGeneral) => void
): ColumnDef<ComisionGeneral>[] => [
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
    accessorKey: 'tipo',
    header: 'Tipo',
    cell: ({ row }) => {
      const tipo = row.original.tipo
      const tipoBadge = getTipoBadge(tipo)
      const Icon = tipoBadge.icon

      return (
        <Badge
          variant={tipoBadge.variant}
          className={cn('flex items-center gap-1', tipoBadge.className)}
        >
          <Icon className='h-3 w-3' />
          {tipoBadge.label}
        </Badge>
      )
    },
  },
  {
    accessorKey: 'usuario',
    header: 'Usuario',
    cell: ({ row }) => {
      const usuario = row.original.usuario
      const iniciales = `${usuario.usuario.slice(0, 2).toUpperCase()}`

      return (
        <div className='flex items-center space-x-3'>
          <Avatar className='h-8 w-8'>
            <AvatarFallback className='text-xs'>
              {iniciales.toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className='min-w-0 flex-1'>
            <p className='text-foreground truncate text-sm font-medium'>
              {usuario.usuario}
            </p>
            <p className='text-muted-foreground text-xs'>@{usuario.usuario}</p>
          </div>
        </div>
      )
    },
  },
  {
    accessorKey: 'descripcion',
    header: 'Descripción',
    cell: ({ row }) => {
      const descripcion = row.original.descripcion
      const producto = row.original.producto

      return (
        <div className='max-w-xs'>
          <p className='text-foreground truncate text-sm'>{descripcion}</p>
          {producto && (
            <p className='text-muted-foreground truncate text-xs'>
              {producto.nombre}
            </p>
          )}
        </div>
      )
    },
  },
  {
    accessorKey: 'monto_base',
    header: 'Monto Base',
    cell: ({ row }) => {
      const monto = row.original.monto_base

      return (
        <div className='text-right'>
          <p className='text-sm font-medium'>${monto.toFixed(2)}</p>
        </div>
      )
    },
  },
  {
    accessorKey: 'monto_comision',
    header: 'Comisión',
    cell: ({ row }) => {
      const monto = row.original.monto_comision
      const porcentaje = row.original.porcentaje_comision

      return (
        <div className='text-right'>
          <p className='font-semibold text-green-600 dark:text-green-400'>
            ${monto.toFixed(2)}
          </p>
          <p className='text-muted-foreground text-xs'>{porcentaje}%</p>
        </div>
      )
    },
  },
  {
    accessorKey: 'fecha_transaccion',
    header: 'Fecha',
    cell: ({ row }) => {
      const fecha = new Date(row.original.fecha_transaccion)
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
    id: 'actions',
    cell: ({ row }) => (
      <ComisionesGeneralesTableActions comision={row.original} onVer={onVer} />
    ),
    enableSorting: false,
  },
]
