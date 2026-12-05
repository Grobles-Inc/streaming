import { IconCreditCard, IconUsers } from '@tabler/icons-react'
import { formatCurrency } from '@/lib/currency'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
// Hooks para obtener datos de otras features
import {
  useBilleteras,
  useRecargas as useRecargasBilleteras,
  useRetiros,
} from '../billeteras/queries'
// Componentes de estadísticas
import { ComprasStats } from '../compras/components/compras-stats'
import { useCompras } from '../compras/hooks/use-compras'
import { EstadisticasRecargasCard } from '../recargas/components/estadisticas-recargas'
import { useRecargas as useRecargasRecargas } from '../recargas/hooks/use-recargas'
import { EstadisticasRetirosCard } from '../retiros/components/estadisticas-retiros'
import { useRetiros as useRetirosRetiros } from '../retiros/hooks/use-retiros'
import { MetricasCard } from './components'
import { EstadisticasProductosCard } from './components/estadisticas-productos'
import { useRecargas, useMetricasGlobales } from './queries'

export default function ReportesGlobalesPage() {
  const { loading: recargasLoading } = useRecargas()
  const { metricas, loading: metricasLoading } = useMetricasGlobales()

  // Hooks para estadísticas de otras features
  const { billeteras } = useBilleteras()
  const { recargas: recargasBilleteras } = useRecargasBilleteras()
  const { retiros } = useRetiros()
  const { estadisticas: estadisticasCompras, loading: loadingCompras } =
    useCompras()
  const { estadisticas: estadisticasRecargas } = useRecargasRecargas()
  const { estadisticas: estadisticasRetiros } = useRetirosRetiros()

  // Calcular estadísticas de billeteras
  const totalSaldo = billeteras.reduce(
    (sum, billetera) => sum + billetera.saldo,
    0
  )
  const recargasPendientes = recargasBilleteras.filter(
    (r) => r.estado === 'pendiente'
  ).length
  const retirosPendientes = retiros.filter(
    (r) => r.estado === 'pendiente'
  ).length

  return (
    <Main>
      <PageHeader
        title='Reportes Globales'
        description='Visualiza métricas generales de usuarios, productos, recargas y retiros.'
      />

      {/* Métricas principales */}
      <MetricasCard metricas={metricas} loading={metricasLoading} />

      <Tabs defaultValue='compras' className='space-y-6'>
        <TabsList className='mb-4'>
          <TabsTrigger value='compras'>Compras</TabsTrigger>
          <TabsTrigger value='productos'>Productos</TabsTrigger>
          <TabsTrigger value='recargas'>Recargas</TabsTrigger>
          <TabsTrigger value='billeteras'>Billeteras</TabsTrigger>
          <TabsTrigger value='retiros'>Retiros</TabsTrigger>
        </TabsList>

        {/* Estadísticas de Productos */}
        <TabsContent value='productos'>
          <EstadisticasProductosCard />
        </TabsContent>

        {/* Estadísticas de Billeteras */}
        <TabsContent value='billeteras'>
          <div className='space-y-6'>
            <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
              <Card>
                <CardContent className='p-4'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='text-muted-foreground text-sm'>
                        Total en Billeteras
                      </p>
                      <p className='text-2xl font-bold'>
                        {formatCurrency(totalSaldo)}
                      </p>
                    </div>
                    <IconCreditCard className='text-muted-foreground h-8 w-8' />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className='p-4'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='text-muted-foreground text-sm'>
                        Total Usuarios
                      </p>
                      <p className='text-2xl font-bold'>{billeteras.length}</p>
                    </div>
                    <IconUsers className='text-muted-foreground h-8 w-8' />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className='p-4'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='text-muted-foreground text-sm'>
                        Recargas Pendientes
                      </p>
                      <p className='text-2xl font-bold'>{recargasPendientes}</p>
                    </div>
                    <Badge variant='secondary' className='text-xs'>
                      Pendientes
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className='p-4'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='text-muted-foreground text-sm'>
                        Retiros Pendientes
                      </p>
                      <p className='text-2xl font-bold'>{retirosPendientes}</p>
                    </div>
                    <Badge variant='secondary' className='text-xs'>
                      Pendientes
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Estadísticas de Compras */}
        <TabsContent value='compras'>
          <div className='space-y-6'>
            <ComprasStats
              estadisticas={estadisticasCompras}
              loading={loadingCompras}
            />
          </div>
        </TabsContent>

        {/* Estadísticas de Recargas */}
        <TabsContent value='recargas'>
          <div className='space-y-6'>
            <EstadisticasRecargasCard
              estadisticas={estadisticasRecargas}
              loading={recargasLoading}
            />
          </div>
        </TabsContent>

        {/* Estadísticas de Retiros */}
        <TabsContent value='retiros'>
          <div className='space-y-6'>
            <EstadisticasRetirosCard
              estadisticas={estadisticasRetiros}
              loading={loadingCompras}
            />
          </div>
        </TabsContent>
      </Tabs>
    </Main>
  )
}
