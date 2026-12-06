import { IconPlus } from '@tabler/icons-react'
import { AlertTriangle } from 'lucide-react'
import { useAuth } from '@/stores/authStore'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/data-table'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { ProductoFormDialog } from './components/producto-form'
import { columns } from './components/productos-columns'
import { ProductosFilters } from './components/productos-filters'
import { PRODUCTOS_COLUMNS } from './data/data'
import { productoCompleteSchema } from './data/schema'
import { useProductosByProveedor } from './queries'

export function ProductosPage() {
  const { user } = useAuth()
  const {
    data: productos,
    isLoading,
    error,
    refetch,
  } = useProductosByProveedor(user?.id ?? '')
  const productList =
    productos?.map((producto) => productoCompleteSchema.parse(producto)) ?? []

  if (error) {
    return (
      <Main>
        <Alert variant='destructive'>
          <AlertTriangle className='h-4 w-4' />
          <AlertDescription>
            Error al cargar los productos. Por favor, intenta nuevamente.
          </AlertDescription>
        </Alert>
      </Main>
    )
  }

  return (
    <Main>
      <PageHeader
        title='Productos'
        description='Gestiona tus productos desde este panel de administración de productos.'
        actions={
          <ProductoFormDialog
            trigger={
              <Button>
                <IconPlus className='mr-2 h-4 w-4' />
                Nuevo Producto
              </Button>
            }
          />
        }
      />

      <DataTable
        columns={columns}
        data={productList}
        loading={isLoading}
        onRefresh={() => refetch()}
        isRefreshing={isLoading}
        search={{
          columnId: PRODUCTOS_COLUMNS.nombre,
          placeholder: 'Buscar productos...',
        }}
        filters={(table) => <ProductosFilters table={table} />}
        columnVisibilityStorageKey='proveedor-productos-columnas'
        getRowId={(row) => String(row.id)}
        loadingCopy={{
          title: 'Cargando productos...',
          description: 'Estamos obteniendo el listado de productos.',
        }}
        emptyCopy={{
          title: 'No hay productos disponibles',
          description: 'No se encontraron productos con los filtros actuales.',
        }}
      />
    </Main>
  )
}
