import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { DollarSign, Minus, Plus, Wallet } from 'lucide-react'
import { useAuth } from '@/stores/authStore'
import { formatCurrency } from '@/lib/currency'
import { useConversionRate } from '@/hooks/use-conversion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DataTable, DataTableFacetedFilter } from '@/components/data-table'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { AgregarFondosModal } from './components/agregar-fondos-modal'
import { columns } from './components/billetera-columns'
import { RetirarFondosModal } from './components/retirar-fondos-modal'
import { BILLETERA_COLUMNS, tiposTransaccion } from './data/data'
import { useBilleteraByUsuario, useHistorialTransacciones } from './queries'

export default function BilleterasPage() {
  const [agregarModalOpen, setAgregarModalOpen] = useState(false)
  const [retirarModalOpen, setRetirarModalOpen] = useState(false)

  const { user } = useAuth()
  const queryClient = useQueryClient()

  const { data: billetera, refetch: refetchBilletera } = useBilleteraByUsuario(
    user?.id || ''
  )
  const {
    data: transacciones = [],
    isLoading: isLoadingTransacciones,
    refetch: refetchTransacciones,
  } = useHistorialTransacciones(user?.id || '')
  const { conversion: tasaConversion } = useConversionRate()

  if (!user) {
    return (
      <Main>
        <div className='flex h-64 items-center justify-center'>
          <p className='text-muted-foreground'>
            Debe iniciar sesión para acceder a su billetera
          </p>
        </div>
      </Main>
    )
  }

  const saldoEnDolares = billetera?.saldo || 0
  const saldoEnSoles = saldoEnDolares * tasaConversion
  const transaccionesPendientes = transacciones.filter(
    (t) => t.estado === 'pendiente'
  ).length

  const handleRefresh = () => {
    refetchBilletera()
    refetchTransacciones()
  }

  const handleAgregarFondos = async () => {
    // Refrescar los datos después de agregar fondos
    await queryClient.invalidateQueries({ queryKey: ['billetera'] })
    await queryClient.invalidateQueries({ queryKey: ['recargas'] })
    await queryClient.invalidateQueries({ queryKey: ['historial-completo'] })
  }

  const handleRetirarFondos = async () => {
    // Refrescar los datos después de retirar fondos
    await queryClient.invalidateQueries({ queryKey: ['billetera'] })
    await queryClient.invalidateQueries({ queryKey: ['retiros'] })
    await queryClient.invalidateQueries({ queryKey: ['historial-completo'] })
  }

  return (
    <Main>
      <PageHeader
        title='Billetera'
        description='Gestiona tus fondos y transacciones.'
        actions={
          <>
            <Button variant='outline' onClick={() => setRetirarModalOpen(true)}>
              <Minus className='h-4 w-4' />
              Retirar Fondos
            </Button>
            <Button onClick={() => setAgregarModalOpen(true)}>
              <Plus className='h-4 w-4' />
              Agregar Fondos
            </Button>
          </>
        }
      />

      <div className='mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Usuario</CardTitle>
            <Wallet className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{user.usuario}</div>
            <p className='text-muted-foreground text-xs'>{user.email}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Saldo Actual</CardTitle>
            <DollarSign className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {formatCurrency(saldoEnDolares, 'USD')}
            </div>
            <p className='text-muted-foreground text-xs'>
              Equivale a {formatCurrency(saldoEnSoles, 'PEN')}
            </p>
            <p className='text-muted-foreground text-xs'>
              {transaccionesPendientes} transacciones pendientes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Tasa de Conversión
            </CardTitle>
            <DollarSign className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-xl font-bold'>
              {formatCurrency(tasaConversion, 'PEN')}
            </div>
            <p className='text-muted-foreground text-xs'>= $1.00 USD</p>
          </CardContent>
        </Card>
      </div>

      <DataTable
        columns={columns}
        data={transacciones}
        loading={isLoadingTransacciones}
        onRefresh={handleRefresh}
        isRefreshing={isLoadingTransacciones}
        search={{
          columnId: BILLETERA_COLUMNS.id,
          placeholder: 'Buscar por ID...',
        }}
        filters={(table) => (
          <DataTableFacetedFilter
            table={table}
            columnId={BILLETERA_COLUMNS.tipo}
            title='Tipo'
            options={tiposTransaccion}
          />
        )}
        columnVisibilityStorageKey='proveedor-billetera-columnas'
        loadingCopy={{
          title: 'Cargando movimientos...',
          description: 'Estamos obteniendo el historial de transacciones.',
        }}
        emptyCopy={{
          title: 'No hay movimientos disponibles',
          description:
            'No se encontraron transacciones con los filtros actuales.',
        }}
      />

      <AgregarFondosModal
        open={agregarModalOpen}
        onOpenChange={setAgregarModalOpen}
        onSubmit={handleAgregarFondos}
      />

      <RetirarFondosModal
        open={retirarModalOpen}
        onOpenChange={setRetirarModalOpen}
        onSubmit={handleRetirarFondos}
        saldoDisponible={billetera?.saldo || 0}
      />
    </Main>
  )
}
