import {
  IconClock,
  IconCheck,
  IconX,
  IconTrendingUp,
} from '@tabler/icons-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { EstadisticasRecargas } from '../data/types'

interface EstadisticasRecargasProps {
  estadisticas: EstadisticasRecargas | null
  loading?: boolean
}

export function EstadisticasRecargasCard({
  estadisticas,
  loading = false,
}: EstadisticasRecargasProps) {
  if (loading) {
    return (
      <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <div className='h-4 w-24 animate-pulse rounded bg-gray-200' />
              <div className='h-4 w-4 animate-pulse rounded bg-gray-200' />
            </CardHeader>
            <CardContent>
              <div className='mb-2 h-8 w-32 animate-pulse rounded bg-gray-200' />
              <div className='h-3 w-20 animate-pulse rounded bg-gray-200' />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!estadisticas) {
    return (
      <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
        <Card>
          <CardContent className='text-muted-foreground p-6 text-center'>
            No hay datos disponibles
          </CardContent>
        </Card>
      </div>
    )
  }

  const formatMonto = (monto: number) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(monto)
  }

  const porcentajeAprobadas =
    estadisticas.total > 0
      ? ((estadisticas.aprobadas / estadisticas.total) * 100).toFixed(1)
      : '0'

  return (
    <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
      {/* Total de recargas */}
      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Total Recargas</CardTitle>
          <IconTrendingUp className='text-muted-foreground h-4 w-4' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{estadisticas.total}</div>
          <p className='text-muted-foreground text-xs'>
            Monto total: {formatMonto(estadisticas.montoTotal)}
          </p>
        </CardContent>
      </Card>

      {/* Recargas pendientes */}
      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Pendientes</CardTitle>
          <IconClock className='h-4 w-4 text-yellow-600' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold text-yellow-600'>
            {estadisticas.pendientes}
          </div>
          <p className='text-muted-foreground text-xs'>
            Monto: {formatMonto(estadisticas.montoPendiente)}
          </p>
          {estadisticas.pendientes > 0 && (
            <Badge variant='secondary' className='mt-2'>
              Requieren atención
            </Badge>
          )}
        </CardContent>
      </Card>

      {/* Recargas aprobadas */}
      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Aprobadas</CardTitle>
          <IconCheck className='h-4 w-4 text-green-600' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold text-green-600'>
            {estadisticas.aprobadas}
          </div>
          <p className='text-muted-foreground text-xs'>
            Monto: {formatMonto(estadisticas.montoAprobado)}
          </p>
          <p className='text-xs font-medium text-green-600'>
            {porcentajeAprobadas}% del total
          </p>
        </CardContent>
      </Card>

      {/* Recargas rechazadas */}
      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Rechazadas</CardTitle>
          <IconX className='h-4 w-4 text-red-600' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold text-red-600'>
            {estadisticas.rechazadas}
          </div>
          <p className='text-muted-foreground text-xs'>
            Monto: {formatMonto(estadisticas.montoRechazado)}
          </p>
          {estadisticas.rechazadas > 0 && (
            <p className='text-xs text-red-600'>
              {((estadisticas.rechazadas / estadisticas.total) * 100).toFixed(
                1
              )}
              % rechazado
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
