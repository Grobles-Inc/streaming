import { useAuth } from '@/stores/authStore'
import { DataTable } from '@/components/data-table'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { columns } from './components/columns'
import { referidoSchema } from './data/schema'
import { useReferidos } from './queries'

export default function Referidos() {
  const { user } = useAuth()
  const { data: referidos, isLoading, refetch } = useReferidos(user?.id || '')
  const referidosList =
    referidos?.map((referido) => referidoSchema.parse(referido)) ?? []

  return (
    <Main>
      <PageHeader
        title='Referidos'
        description='Usuarios que se han registrado a través de tu código de referido.'
      />

      <DataTable
        data={referidosList}
        columns={columns}
        loading={isLoading}
        onRefresh={() => refetch()}
        isRefreshing={isLoading}
        search={{ columnId: 'usuario', placeholder: 'Buscar referido...' }}
        columnVisibilityStorageKey='vendedor-referidos-columnas'
        getRowId={(row) => String(row.id)}
        loadingCopy={{
          title: 'Cargando referidos...',
          description: 'Estamos obteniendo el listado de tus referidos.',
        }}
        emptyCopy={{
          title: 'No hay referidos disponibles',
          description: 'No se encontraron referidos con los filtros actuales.',
        }}
      />
    </Main>
  )
}
