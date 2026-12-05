import { DataTable, DataTableFacetedFilter } from '@/components/data-table'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { BilleterasDialogs } from './components/billeteras-dialogs'
import { BilleterasResumen } from './components/billeteras-resumen'
import { columns } from './components/columns'
import BilleterasProvider from './context/billeteras-context'
import { BILLETERAS_COLUMNS, rolesBilletera } from './data/data'
import { useBilleteras } from './queries'

export default function BilleterasPage() {
  const { billeteras, loading, error, refetch } = useBilleteras()

  return (
    <BilleterasProvider>
      <Main>
        <PageHeader
          title='Gestión de Billeteras'
          description='Consulta saldos, usuarios y movimientos de todas las billeteras.'
        />

        <div className='space-y-4'>
          <BilleterasResumen billeteras={billeteras} />

          <DataTable
            data={billeteras}
            columns={columns}
            loading={loading}
            error={error}
            onRetry={() => refetch()}
            isRefreshing={loading}
            onRefresh={() => refetch()}
            search={{
              columnId: BILLETERAS_COLUMNS.nombre,
              placeholder: 'Buscar por usuario o email...',
            }}
            filters={(table) => (
              <DataTableFacetedFilter
                table={table}
                columnId={BILLETERAS_COLUMNS.rol}
                title='Rol'
                options={rolesBilletera}
              />
            )}
            getRowId={(row) => row.id}
            loadingCopy={{
              title: 'Cargando billeteras...',
              description: 'Estamos obteniendo los saldos de los usuarios.',
            }}
            emptyCopy={{
              title: 'No hay billeteras disponibles',
              description:
                'No se encontraron billeteras con los filtros actuales.',
            }}
          />
        </div>
      </Main>
      <BilleterasDialogs />
    </BilleterasProvider>
  )
}
