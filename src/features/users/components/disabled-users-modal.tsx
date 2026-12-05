import React from 'react'
import { IconUserCheck, IconEye } from '@tabler/icons-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useUsersContext } from '../context/users-context'
import { MappedUser } from '../data/schema'

export function DisabledUsersModal() {
  const {
    open,
    setOpen,
    disabledUsers,
    disabledUsersLoading,
    setCurrentRow,
    loadDisabledUsers,
  } = useUsersContext()

  React.useEffect(() => {
    if (open === 'disabledUsers' && disabledUsers.length === 0) {
      loadDisabledUsers()
    }
  }, [open, disabledUsers.length, loadDisabledUsers])

  const handleEnableUser = (user: MappedUser) => {
    setCurrentRow(user)
    setOpen('enable')
  }

  const handleViewUser = (user: MappedUser) => {
    setCurrentRow(user)
    setOpen('view')
  }

  return (
    <Dialog open={open === 'disabledUsers'} onOpenChange={() => setOpen(null)}>
      <DialogContent
        className='flex max-h-[80vh] !w-[95vw] !max-w-[95vw] flex-col overflow-hidden'
        style={{ maxWidth: '95vw', width: '95vw' }}
      >
        <DialogHeader>
          <DialogTitle>Usuarios Deshabilitados</DialogTitle>
          <DialogDescription>
            Lista de usuarios que han sido deshabilitados del sistema. Puedes
            habilitarlos nuevamente o eliminarlos permanentemente.
          </DialogDescription>
        </DialogHeader>

        <div className='flex-1 overflow-auto'>
          {disabledUsersLoading ? (
            <div className='flex h-64 items-center justify-center'>
              <div className='text-center'>
                <div className='mx-auto h-12 w-12 animate-spin rounded-full border-b-2 border-gray-900'></div>
                <p className='mt-4 text-sm text-gray-600'>
                  Cargando usuarios deshabilitados...
                </p>
              </div>
            </div>
          ) : disabledUsers.length === 0 ? (
            <div className='py-12 text-center'>
              <div className='mb-4 text-gray-400'>
                <IconUserCheck size={64} className='mx-auto' />
              </div>
              <h3 className='mb-2 text-lg font-semibold text-gray-700'>
                No hay usuarios deshabilitados
              </h3>
              <p className='text-sm text-gray-500'>
                Todos los usuarios están activos en el sistema.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuario</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead>Teléfono</TableHead>
                  <TableHead>Saldo</TableHead>
                  <TableHead>Fecha Creación</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {disabledUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div>
                        <div className='font-medium'>{user.usuario}</div>
                        <div className='text-sm text-gray-500'>
                          @{user.usuario}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          user.rol === 'admin'
                            ? 'destructive'
                            : user.rol === 'provider'
                              ? 'default'
                              : user.rol === 'seller'
                                ? 'secondary'
                                : 'outline'
                        }
                      >
                        {user.rol === 'admin'
                          ? 'Administrador'
                          : user.rol === 'provider'
                            ? 'Proveedor'
                            : user.rol === 'seller'
                              ? 'Vendedor'
                              : 'Registrado'}
                      </Badge>
                    </TableCell>
                    <TableCell>{user.telefono || 'N/A'}</TableCell>
                    <TableCell>S/ {user.saldo.toFixed(2)}</TableCell>
                    <TableCell>
                      {user.fechaCreacion.toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className='flex space-x-2'>
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={() => handleViewUser(user)}
                          title='Ver detalles'
                        >
                          <IconEye size={16} />
                        </Button>
                        <Button
                          variant='ghost'
                          size='sm'
                          className='text-green-600 hover:bg-green-50 hover:text-green-700'
                          onClick={() => handleEnableUser(user)}
                          title='Habilitar usuario'
                        >
                          <IconUserCheck size={16} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
