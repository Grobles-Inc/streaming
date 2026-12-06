import { useAuth } from '@/stores/authStore'
import { DataTable, DataTableStatusFilter } from '@/components/data-table'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { columns } from './components/columns'
import { RecargarDialog } from './components/recargar-dialog'
import RecargasProvider from './context/recargas-context'
import { RECARGAS_COLUMNS, estados } from './data/data'
import { recargaSchema } from './data/schema'
import { useRecargasByVendedor } from './queries'

export default function Recargas() {
  const { user } = useAuth()
  const {
    data: recargas,
    isLoading,
    refetch,
  } = useRecargasByVendedor(user?.id || '')
  const recargasList =
    recargas?.map((recarga) => recargaSchema.parse(recarga)) ?? []

  return (
    <RecargasProvider>
      <Main>
        <PageHeader
          title='Recargas'
          description='Aquí puedes ver la lista de tus recargas.'
        />

        <DataTable
          data={recargasList}
          columns={columns}
          loading={isLoading}
          onRefresh={() => refetch()}
          isRefreshing={isLoading}
          filters={(table) => (
            <DataTableStatusFilter
              table={table}
              columnId={RECARGAS_COLUMNS.estado}
              options={estados}
            />
          )}
          actions={<RecargarDialog />}
          columnVisibilityStorageKey='vendedor-recargas-columnas'
          getRowId={(row) => String(row.id)}
          loadingCopy={{
            title: 'Cargando recargas...',
            description: 'Estamos obteniendo el listado de recargas.',
          }}
          emptyCopy={{
            title: 'No hay recargas disponibles',
            description: 'No se encontraron recargas con los filtros actuales.',
          }}
        />
      </Main>
    </RecargasProvider>
  )
}
