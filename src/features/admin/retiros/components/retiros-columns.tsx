import { ColumnDef } from '@tanstack/react-table'
import {
  IconAlertTriangle,
  IconCheck,
  IconDots,
  IconEye,
  IconX,
} from '@tabler/icons-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ESTADOS_RETIRO_COLOR } from '../data/data'
import type { MappedRetiro } from '../data/types'

// Función para obtener el badge del estado
function getEstadoBadge(estado: string) {
  switch (estado) {
    case 'aprobado':
      return {
        variant: 'default' as const,
        label: 'Aprobado',
        className: ESTADOS_RETIRO_COLOR.aprobado,
      }
    case 'pendiente':
      return {
        variant: 'secondary' as const,
        label: 'Pendiente',
        className: ESTADOS_RETIRO_COLOR.pendiente,
      }
    case 'rechazado':
      return {
        variant: 'destructive' as const,
        label: 'Rechazado',
        className: ESTADOS_RETIRO_COLOR.rechazado,
      }
    default:
      return {
        variant: 'outline' as const,
        label: estado,
        className: '',
      }
  }
}

// Props para las acciones
interface RetirosTableActionsProps {
  retiro: MappedRetiro
  onAprobar: (id: number) => Promise<void>
  onRechazar: (id: number) => Promise<void>
  onVer: (retiro: MappedRetiro) => void | Promise<void>
}

// Componente de acciones
function RetirosTableActions({
  retiro,
  onAprobar,
  onRechazar,
  onVer,
}: RetirosTableActionsProps) {
  const puedeModificar = retiro.estado === 'pendiente'
  const puedeAprobar = retiro.puedeAprobar

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' className='h-8 w-8 p-0'>
          <span className='sr-only'>Abrir menú</span>
          <IconDots className='h-4 w-4' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        <DropdownMenuItem onClick={() => onVer(retiro)}>
          <IconEye className='mr-2 h-4 w-4' />
          Ver detalles
        </DropdownMenuItem>
        {puedeModificar && (
          <>
            <DropdownMenuItem
              onClick={() => onAprobar(retiro.id)}
              disabled={!puedeAprobar}
              className={cn(
                puedeAprobar
                  ? 'text-green-600 focus:text-green-600'
                  : 'cursor-not-allowed text-gray-400'
              )}
            >
              <IconCheck className='mr-2 h-4 w-4' />
              Aprobar
              {!puedeAprobar && (
                <IconAlertTriangle className='ml-2 h-4 w-4 text-orange-500' />
              )}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onRechazar(retiro.id)}
              className='text-red-600 focus:text-red-600'
            >
              <IconX className='mr-2 h-4 w-4' />
              Rechazar
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// Definir las columnas
export function createRetirosColumns(
  onAprobar: (id: number) => Promise<void>,
  onRechazar: (id: number) => Promise<void>,
  onVer: (retiro: MappedRetiro) => void | Promise<void>
): ColumnDef<MappedRetiro>[] {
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
      accessorKey: 'usuario',
      header: 'Usuario',
      cell: ({ row }) => {
        const usuario = row.getValue('usuario') as string
        return <div className='font-mono text-sm'>@{usuario}</div>
      },
    },
    {
      accessorKey: 'usuarioNombre',
      header: 'Usuario',
      cell: ({ row }) => {
        const nombre = row.getValue('usuarioNombre') as string
        const telefono = row.original.usuarioTelefono
        return (
          <div className='space-y-1'>
            <div className='font-medium'>{nombre}</div>
            {telefono && (
              <div className='text-muted-foreground text-sm'>{telefono}</div>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: 'montoFormateado',
      header: 'Monto',
      cell: ({ row }) => {
        const monto = row.original.monto
        const montoFormateado = row.getValue('montoFormateado') as string
        return (
          <div className='text-right'>
            <span
              className={cn(
                'inline-flex items-center rounded-md px-2 py-1 text-sm font-medium',
                monto > 0
                  ? 'border border-red-200 bg-red-50 text-red-700'
                  : 'border border-gray-200 bg-gray-50 text-gray-700'
              )}
            >
              {montoFormateado}
            </span>
          </div>
        )
      },
      meta: {
        className: 'text-right',
      },
    },
    {
      accessorKey: 'fechaCreacion',
      header: 'Fecha de Solicitud',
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
      accessorKey: 'estado',
      header: 'Estado',
      cell: ({ row }) => {
        const estado = row.getValue('estado') as string
        const badge = getEstadoBadge(estado)
        return (
          <Badge variant={badge.variant} className={badge.className}>
            {badge.label}
          </Badge>
        )
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id))
      },
    },

    {
      id: 'actions',
      enableHiding: false,
      cell: ({ row }) => (
        <RetirosTableActions
          retiro={row.original}
          onAprobar={onAprobar}
          onRechazar={onRechazar}
          onVer={onVer}
        />
      ),
    },
  ]
}
