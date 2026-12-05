import { DataTable, DataTableFacetedFilter } from '@/components/data-table'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { columns } from './components/users-columns'
import { UsersDialogs } from './components/users-dialogs'
import { UsersPrimaryButtons } from './components/users-primary-buttons'
import UsersProvider, { useUsersContext } from './context/users-context'
import { USERS_COLUMNS, userTypes } from './data/data'
import { useUsersTabla } from './hooks/use-users-tabla'

function UsersContent() {
  const { error, refreshUsers } = useUsersContext()

  const {
    rows,
    total,
    isLoading,
    error: tableError,
    refetch,
    pagination,
    sorting,
    columnFilters,
    onPaginationChange,
    onSortingChange,
    onColumnFiltersChange,
  } = useUsersTabla()

  const handleRetry = () => {
    refetch()
    refreshUsers()
  }

  return (
    <>
      <Main>
        <PageHeader
          title='Usuarios'
          description='Gestiona los usuarios y sus roles.'
          actions={<UsersPrimaryButtons />}
        />

        <DataTable
          columns={columns}
          data={rows}
          total={total}
          loading={isLoading}
          error={tableError?.message ?? error}
          onRetry={handleRetry}
          pagination={pagination}
          onPaginationChange={onPaginationChange}
          sorting={sorting}
          onSortingChange={onSortingChange}
          columnFilters={columnFilters}
          onColumnFiltersChange={onColumnFiltersChange}
          // El RPC acepta p_sort_by/p_sort_dir, así que el orden se mantiene
          enableSorting
          onRefresh={handleRetry}
          isRefreshing={isLoading}
          search={{
            columnId: USERS_COLUMNS.usuario,
            placeholder: 'Buscar por usuario',
          }}
          filters={(table) => (
            <DataTableFacetedFilter
              table={table}
              columnId={USERS_COLUMNS.rol}
              title='Rol'
              options={userTypes}
            />
          )}
          getRowId={(row) => String(row.id)}
          loadingCopy={{
            title: 'Cargando usuarios...',
            description: 'Estamos obteniendo el listado de usuarios.',
          }}
          emptyCopy={{
            title: 'No hay usuarios disponibles',
            description: 'No se encontraron usuarios con los filtros actuales.',
          }}
        />
      </Main>

      <UsersDialogs />
    </>
  )
}

export default function Users() {
  return (
    <UsersProvider>
      <UsersContent />
    </UsersProvider>
  )
}
