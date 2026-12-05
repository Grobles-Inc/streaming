import {
  IconUsers,
  IconPackage,
  IconWallet,
  IconTrendingUp,
} from '@tabler/icons-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { MetricasGlobales } from '../data/types'

interface MetricasCardProps {
  metricas: MetricasGlobales | null
  loading: boolean
}

export function MetricasCard({ metricas, loading }: MetricasCardProps) {
  if (loading) {
    return (
      <div className='mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4'>
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className='flex flex-row items-center justify-between pb-2'>
              <div className='h-4 w-24 animate-pulse rounded bg-gray-200' />
              <div className='h-6 w-6 animate-pulse rounded bg-gray-200' />
            </CardHeader>
            <CardContent>
              <div className='h-8 w-16 animate-pulse rounded bg-gray-200' />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!metricas) return null

  return (
    <div className='mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4'>
      <Card>
        <CardHeader className='flex flex-row items-center justify-between pb-2'>
          <CardTitle className='text-sm font-medium'>
            Saldo Total Recargado
          </CardTitle>
          <IconWallet className='text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>
            ${(metricas.montoTotalRecargado || 0).toLocaleString()}
          </div>
          {metricas.recargasArchivadas > 0 && (
            <p className='text-muted-foreground mt-1 text-xs'>
              Incluye $
              {(metricas.montoRecargasArchivadas || 0).toLocaleString()}{' '}
              archivado
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between pb-2'>
          <CardTitle className='text-sm font-medium'>Total Productos</CardTitle>
          <IconPackage className='text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{metricas.totalProductos}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between pb-2'>
          <CardTitle className='text-sm font-medium'>
            Usuarios Registrados
          </CardTitle>
          <IconUsers className='text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{metricas.totalUsuarios}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between pb-2'>
          <CardTitle className='text-sm font-medium'>Total Recargas</CardTitle>
          <IconTrendingUp className='text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{metricas.totalRecargas}</div>
          {metricas.recargasArchivadas > 0 && (
            <p className='text-muted-foreground mt-1 text-xs'>
              Incluye {metricas.recargasArchivadas} archivadas
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
