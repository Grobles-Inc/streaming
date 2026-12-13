import { useEffect, useMemo, useState } from 'react'
import {
  IconCalendar,
  IconFilter,
  IconTrendingDown,
  IconTrendingUp,
  IconX,
} from '@tabler/icons-react'
import { History, Loader2 } from 'lucide-react'
import { useAuth } from '@/stores/authStore'
import { formatCurrency } from '@/lib/currency'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CustomEmpty } from '@/components/custom-empty'
import { useBilleterasContext } from '../context/billeteras-context'
import type {
  GetMovimientosBilleteraAdminParams,
  MovimientoBilleteraRow,
  MovimientoTipo,
} from '../data/types'
import { useMovimientosBilleteraAdmin } from '../queries'

const ITEMS_PER_PAGE = 50

const TIPO_LABELS: Record<MovimientoTipo, string> = {
  recarga: 'Recarga',
  retiro: 'Retiro',
  compra: 'Compra',
  renovacion: 'Renovación',
  gasto_publicacion: 'Publicación',
  reembolso: 'Reembolso',
}

const ESTADOS_POR_TIPO: Record<
  MovimientoTipo,
  { value: string; label: string }[]
> = {
  recarga: [
    { value: 'pendiente', label: 'Pendiente' },
    { value: 'aprobado', label: 'Aprobado' },
    { value: 'rechazado', label: 'Rechazado' },
  ],
  retiro: [
    { value: 'pendiente', label: 'Pendiente' },
    { value: 'aprobado', label: 'Aprobado' },
    { value: 'rechazado', label: 'Rechazado' },
  ],
  compra: [
    { value: 'resuelto', label: 'Resuelto' },
    { value: 'soporte', label: 'Soporte' },
    { value: 'vencido', label: 'Vencido' },
    { value: 'pedido', label: 'Pedido' },
    { value: 'entregado', label: 'Entregado' },
    { value: 'reembolsado', label: 'Reembolsado' },
    { value: 'completado', label: 'Completado' },
  ],
  renovacion: [{ value: 'completado', label: 'Completado' }],
  gasto_publicacion: [{ value: 'completado', label: 'Completado' }],
  reembolso: [{ value: 'completado', label: 'Completado' }],
}

const ESTADO_LABELS: Record<string, string> = {
  aprobado: 'Aprobado',
  pendiente: 'Pendiente',
  rechazado: 'Rechazado',
  resuelto: 'Resuelto',
  soporte: 'Soporte',
  vencido: 'Vencido',
  pedido: 'Pedido',
  entregado: 'Entregado',
  reembolsado: 'Reembolsado',
  completado: 'Completado',
  renovado: 'Renovado',
}

const ESTADO_VARIANTS: Record<
  string,
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  aprobado: 'default',
  resuelto: 'default',
  entregado: 'default',
  completado: 'default',
  renovado: 'default',
  pendiente: 'secondary',
  pedido: 'secondary',
  soporte: 'outline',
  rechazado: 'destructive',
  vencido: 'destructive',
  reembolsado: 'destructive',
}

const CONTRAPARTE_LABELS: Record<'seller' | 'provider', string> = {
  seller: 'Vendedor',
  provider: 'Proveedor',
}

export function BilleterasDialogs() {
  const { open, setOpen, currentRow } = useBilleterasContext()
  const { user } = useAuth()

  const [currentPage, setCurrentPage] = useState(1)
  const [fechaDesde, setFechaDesde] = useState('')
  const [fechaHasta, setFechaHasta] = useState('')
  const [tipoFiltro, setTipoFiltro] = useState<'todos' | MovimientoTipo>(
    'todos'
  )
  const [estadoFiltro, setEstadoFiltro] = useState('todos')

  const billetera = currentRow

  useEffect(() => {
    setFechaDesde('')
    setFechaHasta('')
    setTipoFiltro('todos')
    setEstadoFiltro('todos')
    setCurrentPage(1)
  }, [billetera?.id])

  useEffect(() => {
    setCurrentPage(1)
  }, [open])

  const params = useMemo<GetMovimientosBilleteraAdminParams | null>(() => {
    if (!billetera || user?.rol !== 'admin' || !user.id) return null

    return {
      usuarioId: billetera.usuario_id,
      adminId: user.id,
      tipo: tipoFiltro === 'todos' ? null : tipoFiltro,
      subtipo: null,
      estado: estadoFiltro === 'todos' ? null : estadoFiltro,
      fechaDesde: fechaDesde || null,
      fechaHasta: fechaHasta || null,
      page: currentPage,
      pageSize: ITEMS_PER_PAGE,
    }
  }, [
    billetera,
    tipoFiltro,
    estadoFiltro,
    fechaDesde,
    fechaHasta,
    currentPage,
    user?.rol,
    user?.id,
  ])

  const { data, loading, error } = useMovimientosBilleteraAdmin(params)

  const movimientos = data?.data ?? []
  const total = data?.total ?? 0
  const totalPages = data?.totalPages ?? 0
  const totalPorTipo = data?.totalPorTipo ?? {
    recarga: 0,
    retiro: 0,
    compra: 0,
    renovacion: 0,
    gasto_publicacion: 0,
    reembolso: 0,
  }

  const estadosDisponibles =
    tipoFiltro === 'todos' ? [] : ESTADOS_POR_TIPO[tipoFiltro]

  const hasActiveFilters =
    Boolean(fechaDesde) ||
    Boolean(fechaHasta) ||
    tipoFiltro !== 'todos' ||
    estadoFiltro !== 'todos'

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getTipoLabel = (movimiento: MovimientoBilleteraRow) => {
    if (movimiento.tipo !== 'renovacion') {
      return TIPO_LABELS[movimiento.tipo]
    }

    return movimiento.subtipo === 'producto'
      ? 'Renovación producto'
      : 'Renovación pedido'
  }

  const getEstadoBadge = (estado: string) => {
    return (
      <Badge variant={ESTADO_VARIANTS[estado] ?? 'outline'}>
        {ESTADO_LABELS[estado] ?? estado}
      </Badge>
    )
  }

  const getTipoIcon = (movimiento: MovimientoBilleteraRow) => {
    return movimiento.direccion === 'entrada' ? (
      <IconTrendingUp className='h-4 w-4 text-green-600' />
    ) : (
      <IconTrendingDown className='h-4 w-4 text-red-600' />
    )
  }

  const handleTipoChange = (value: 'todos' | MovimientoTipo) => {
    setTipoFiltro(value)
    setEstadoFiltro('todos')
    setCurrentPage(1)
  }

  const handleEstadoChange = (value: string) => {
    setEstadoFiltro(value)
    setCurrentPage(1)
  }

  const handleFechaDesdeChange = (value: string) => {
    setFechaDesde(value)
    setCurrentPage(1)
  }

  const handleFechaHastaChange = (value: string) => {
    setFechaHasta(value)
    setCurrentPage(1)
  }

  const clearFilters = () => {
    setFechaDesde('')
    setFechaHasta('')
    setTipoFiltro('todos')
    setEstadoFiltro('todos')
    setCurrentPage(1)
  }

  const handleClose = () => {
    setOpen(null)
  }

  if (!billetera || !open) return null

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, total)

  return (
    <Dialog
      open={!!open}
      onOpenChange={(open) => (open ? undefined : handleClose())}
    >
      <DialogContent className='max-h-[95vh] !w-[98vw] !max-w-[98vw] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            Movimientos de Billetera - {billetera.usuario?.usuario}
            <Badge variant='outline' className='ml-2'>
              Saldo: {formatCurrency(billetera.saldo)}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <Card className='mb-6'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <IconFilter className='h-5 w-5' />
              Filtros de Movimientos
              {hasActiveFilters && (
                <Badge variant='secondary' className='ml-2'>
                  Activos
                </Badge>
              )}
            </CardTitle>
            <div className='mt-3 flex flex-wrap gap-2'>
              <Badge variant='outline'>Recargas: {totalPorTipo.recarga}</Badge>
              <Badge variant='outline'>Retiros: {totalPorTipo.retiro}</Badge>
              <Badge variant='outline'>Compras: {totalPorTipo.compra}</Badge>
              <Badge variant='outline'>
                Renovaciones: {totalPorTipo.renovacion}
              </Badge>
              <Badge variant='outline'>
                Publicaciones: {totalPorTipo.gasto_publicacion}
              </Badge>
              <Badge variant='outline'>
                Reembolsos: {totalPorTipo.reembolso}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-1 gap-4 md:grid-cols-4'>
              <div className='space-y-2'>
                <Label htmlFor='fecha-desde'>Desde fecha</Label>
                <div className='relative'>
                  <IconCalendar className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400' />
                  <Input
                    id='fecha-desde'
                    type='date'
                    value={fechaDesde}
                    onChange={(e) => handleFechaDesdeChange(e.target.value)}
                    className='pl-10'
                  />
                </div>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='fecha-hasta'>Hasta fecha</Label>
                <div className='relative'>
                  <IconCalendar className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400' />
                  <Input
                    id='fecha-hasta'
                    type='date'
                    value={fechaHasta}
                    onChange={(e) => handleFechaHastaChange(e.target.value)}
                    className='pl-10'
                  />
                </div>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='tipo-filtro'>Tipo</Label>
                <select
                  id='tipo-filtro'
                  value={tipoFiltro}
                  onChange={(e) =>
                    handleTipoChange(e.target.value as 'todos' | MovimientoTipo)
                  }
                  className='w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none'
                >
                  <option value='todos'>Todos</option>
                  <option value='recarga'>Recargas</option>
                  <option value='retiro'>Retiros</option>
                  <option value='compra'>Compras</option>
                  <option value='renovacion'>Renovaciones</option>
                  <option value='gasto_publicacion'>Publicaciones</option>
                  <option value='reembolso'>Reembolsos</option>
                </select>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='estado-filtro'>Estado</Label>
                <select
                  id='estado-filtro'
                  value={estadoFiltro}
                  onChange={(e) => handleEstadoChange(e.target.value)}
                  disabled={tipoFiltro === 'todos'}
                  className='w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50'
                >
                  <option value='todos'>Todos</option>
                  {estadosDisponibles.map((estado) => (
                    <option key={estado.value} value={estado.value}>
                      {estado.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {hasActiveFilters && (
              <div className='mt-4'>
                <Button
                  variant='outline'
                  onClick={clearFilters}
                  className='flex items-center gap-2'
                >
                  <IconX className='h-4 w-4' />
                  Limpiar Filtros
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className='text-lg'>
              Historial de Movimientos
              <Badge variant='outline' className='ml-2'>
                {total} movimientos
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='overflow-x-auto'>
              <table className='w-full text-left text-sm'>
                <thead>
                  <tr className='border-b bg-gray-50 dark:bg-gray-800'>
                    <th className='px-4 py-3 font-medium'>Tipo</th>
                    <th className='px-4 py-3 font-medium'>ID de Compra</th>
                    <th className='px-4 py-3 font-medium'>Usuario</th>
                    <th className='px-4 py-3 font-medium'>Monto</th>
                    <th className='px-4 py-3 font-medium'>Estado</th>
                    <th className='px-4 py-3 font-medium'>Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className='p-0'>
                        <div className='flex flex-col items-center gap-6 py-10'>
                          <CustomEmpty
                            title='Cargando movimientos...'
                            description='Estamos obteniendo el historial de movimientos.'
                            icon={<Loader2 className='size-10 animate-spin' />}
                          />
                        </div>
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan={6} className='p-0'>
                        <div className='flex flex-col items-center gap-6 py-10'>
                          <CustomEmpty
                            title='Error al cargar movimientos'
                            description={error}
                            icon={<History className='size-10' />}
                          />
                        </div>
                      </td>
                    </tr>
                  ) : movimientos.length === 0 ? (
                    <tr>
                      <td colSpan={6} className='p-0'>
                        <div className='flex flex-col items-center gap-6 py-10'>
                          <CustomEmpty
                            title={
                              hasActiveFilters
                                ? 'Sin resultados'
                                : 'No hay movimientos registrados'
                            }
                            description={
                              hasActiveFilters
                                ? 'No hay movimientos que coincidan con los filtros.'
                                : 'Aún no se han registrado movimientos para esta billetera.'
                            }
                            icon={<History className='size-10' />}
                          />
                        </div>
                      </td>
                    </tr>
                  ) : (
                    movimientos.map((movimiento) => (
                      <tr
                        key={movimiento.id}
                        className='border-b transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50'
                      >
                        <td className='px-4 py-4'>
                          <div className='flex items-start gap-2'>
                            {getTipoIcon(movimiento)}
                            <div className='flex flex-col'>
                              <span className='font-medium'>
                                {getTipoLabel(movimiento)}
                              </span>
                              {movimiento.descripcion && (
                                <span className='text-muted-foreground text-xs'>
                                  {movimiento.descripcion}
                                </span>
                              )}
                              {movimiento.contraparteUsuario &&
                                movimiento.contraparteRol && (
                                  <span className='text-muted-foreground text-xs'>
                                    {
                                      CONTRAPARTE_LABELS[
                                        movimiento.contraparteRol
                                      ]
                                    }
                                    : {movimiento.contraparteUsuario}
                                  </span>
                                )}
                              {movimiento.tipo === 'renovacion' &&
                                movimiento.renovadoPorUsuario &&
                                movimiento.renovadoPorUsuario !==
                                  movimiento.contraparteUsuario && (
                                  <span className='text-muted-foreground text-xs'>
                                    Renovado por:{' '}
                                    {movimiento.renovadoPorUsuario}
                                  </span>
                                )}
                            </div>
                          </div>
                        </td>
                        <td className='px-4 py-4'>
                          {movimiento.referenciaId &&
                            (movimiento.tipo === 'compra' ||
                              (movimiento.tipo === 'renovacion' &&
                                movimiento.subtipo === 'pedido')) ? (
                            <span className='font-mono text-xs text-foreground'>
                              {String(movimiento.referenciaId)}
                            </span>
                          ) : (
                            <span className='text-muted-foreground text-xs'>
                              -
                            </span>
                          )}
                        </td>
                        <td className='px-4 py-4'>
                          {movimiento.contraparteUsuario ? (
                            <span className='font-mono text-xs text-foreground'>
                              {movimiento.contraparteUsuario}
                            </span>
                          ) : (
                            <span className='text-muted-foreground text-xs'>
                              -
                            </span>
                          )}
                        </td>
                        <td className='px-4 py-4'>
                          <span
                            className={`text-lg font-semibold ${
                              movimiento.direccion === 'entrada'
                                ? 'text-green-600'
                                : 'text-red-600'
                            }`}
                          >
                            {movimiento.direccion === 'entrada' ? '+' : '-'}
                            {formatCurrency(movimiento.monto)}
                          </span>
                        </td>
                        <td className='px-4 py-4'>
                          {getEstadoBadge(movimiento.estado)}
                        </td>
                        <td className='px-4 py-4 text-gray-500'>
                          <div className='text-sm'>
                            {formatDate(movimiento.fecha)}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {!loading && totalPages > 1 && (
              <div className='mt-6 flex items-center justify-between border-t pt-4'>
                <Button
                  variant='outline'
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                >
                  Anterior
                </Button>
                <div className='flex items-center gap-2'>
                  <span className='text-sm text-gray-600'>
                    Página {currentPage} de {totalPages}
                  </span>
                  <Badge variant='outline'>
                    {startIndex + 1}-{endIndex} de {total}
                  </Badge>
                </div>
                <Button
                  variant='outline'
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                >
                  Siguiente
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  )
}
