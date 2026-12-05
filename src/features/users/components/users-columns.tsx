import { ColumnDef } from '@tanstack/react-table'
import { DataTableColumnHeader } from '@/components/data-table'
import { userTypes } from '../data/data'
import { MappedUser } from '../data/schema'
import { DataTableRowActions } from './data-table-row-actions'

export const columns: ColumnDef<MappedUser>[] = [
  {
    accessorKey: 'email',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Email' />
    ),
    cell: ({ row }) => {
      const email = row.getValue('email') as string
      return (
        <div className='max-w-48 truncate font-mono text-sm'>
          {email || (
            <span className='text-muted-foreground italic'>Sin email</span>
          )}
        </div>
      )
    },
    enableSorting: true,
  },
  {
    accessorKey: 'usuario',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Usuario' />
    ),
    cell: ({ row }) => {
      const usuario = row.getValue('usuario') as string
      return (
        <div className='font-mono text-sm'>
          {usuario || (
            <span className='text-muted-foreground italic'>Sin usuario</span>
          )}
        </div>
      )
    },
    enableSorting: true,
  },
  {
    accessorKey: 'telefono',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Teléfono' />
    ),
    cell: ({ row }) => {
      const telefono = row.getValue('telefono') as string | null
      return (
        <div className='font-mono text-sm'>
          {telefono || (
            <span className='text-muted-foreground italic'>Sin teléfono</span>
          )}
        </div>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'codigo_referido',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Código Referido' />
    ),
    cell: ({ row }) => {
      const codigoReferido = row.getValue('codigo_referido') as string
      return (
        <div className='font-mono text-sm'>
          {codigoReferido ? (
            <span className='inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700'>
              {codigoReferido}
            </span>
          ) : (
            <span className='text-muted-foreground italic'>Sin código</span>
          )}
        </div>
      )
    },
    enableSorting: true,
  },
  {
    accessorKey: 'saldo',
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        title='Saldo'
        className='text-right'
      />
    ),
    cell: ({ row }) => {
      const saldo = row.getValue('saldo') as number
      const safeSaldo = saldo || 0
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
      }).format(safeSaldo)

      return (
        <div className='text-left font-mono text-sm'>
          <span
            className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${
              safeSaldo > 0
                ? 'border border-green-200 bg-green-50 text-green-700'
                : safeSaldo < 0
                  ? 'border border-red-200 bg-red-50 text-red-700'
                  : 'border border-gray-200 bg-gray-50 text-gray-700'
            }`}
          >
            {formatted}
          </span>
        </div>
      )
    },
    enableSorting: true,
    meta: {
      className: 'text-left',
    },
  },
  {
    accessorKey: 'rol',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Rol' />
    ),
    cell: ({ row }) => {
      const { rol } = row.original
      const userType = userTypes.find(({ value }) => value === rol)

      if (!userType) {
        return null
      }

      return (
        <div className='flex items-center gap-x-2'>
          {userType.icon && (
            <userType.icon size={16} className='text-muted-foreground' />
          )}
          <span className='text-sm capitalize'>{userType.label}</span>
        </div>
      )
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'referido_por_usuario',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Referido Por' />
    ),
    cell: ({ row }) => {
      const referidoPorUsuario = row.getValue('referido_por_usuario') as
        | string
        | null
      return (
        <div className='text-sm'>
          {referidoPorUsuario ? (
            <span className='inline-flex items-center rounded-md border border-green-200 bg-green-50 px-2 py-1 text-xs font-medium text-green-700'>
              {referidoPorUsuario}
            </span>
          ) : (
            <span className='text-muted-foreground italic'>
              Registro directo
            </span>
          )}
        </div>
      )
    },
    enableSorting: true,
  },
  {
    id: 'actions',
    cell: DataTableRowActions,
  },
]
