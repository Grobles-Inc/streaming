import { useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { DataTable, DataTableStatusFilter } from '@/components/data-table'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { CompraDetailsModal } from './components/compra-details-modal'
import { ComprasBulkActions } from './components/compras-bulk-actions'
import { createComprasColumns } from './components/compras-columns'
import { COMPRAS_COLUMNS, estadosCompra } from './data/data'
import { puedeCambiarAEstado } from './data/transiciones'
import type { EstadoCompra, MappedCompra } from './data/types'
import { useComprasTabla } from './hooks/use-compras-tabla'
import { useCambiarEstadoCompra, useCambiarEstadoMasivo } from './queries'

export function ComprasPage() {
  const [selectedCompra, setSelectedCompra] = useState<MappedCompra | null>(
    null
  )
  const [showDetailsModal, setShowDetailsModal] = useState(false)

  const {
    rows,
    total,
    totalSoporte,
    isLoading,
    error,
    refetch,
    pagination,
    columnFilters,
    globalFilter,
    onPaginationChange,
    onColumnFiltersChange,
    onGlobalFilterChange,
  } = useComprasTabla()

  const cambiarEstado = useCambiarEstadoCompra()
  const cambiarEstadoMasivo = useCambiarEstadoMasivo()

  const handleMarcarResuelto = useCallback(
    async (id: number) => {
      try {
        await cambiarEstado.mutateAsync({ id, estado: 'resuelto' })
        toast.success('Compra marcada como resuelta', {
          description:
            'El estado de la compra ha sido actualizado correctamente.',
        })
      } catch {
        toast.error('Error al actualizar el estado', {
          description: 'No se pudo actualizar el estado de la compra.',
        })
      }
    },
    [cambiarEstado]
  )

  const handleMarcarVencido = useCallback(
    async (id: number) => {
      try {
        await cambiarEstado.mutateAsync({ id, estado: 'vencido' })
        toast.success('Compra marcada como vencida', {
          description:
            'El estado de la compra ha sido actualizado correctamente.',
        })
      } catch {
        toast.error('Error al actualizar el estado', {
          description: 'No se pudo actualizar el estado de la compra.',
        })
      }
    },
    [cambiarEstado]
  )

  const handleEnviarASoporte = useCallback(
    async (id: number) => {
      try {
        await cambiarEstado.mutateAsync({ id, estado: 'soporte' })
        toast.success('Compra enviada a soporte', {
          description:
            'El estado de la compra ha sido actualizado correctamente.',
        })
      } catch {
        toast.error('Error al actualizar el estado', {
          description: 'No se pudo actualizar el estado de la compra.',
        })
      }
    },
    [cambiarEstado]
  )

  const handleProcesarReembolso = useCallback(
    async (id: number) => {
      try {
        const result = await cambiarEstado.mutateAsync({
          id,
          estado: 'reembolsado',
        })
        toast.success('Reembolso procesado', {
          description: result.reembolsoProcessed
            ? `Se ha reembolsado $. ${result.reembolsoAmount?.toFixed(2)} al usuario.`
            : 'El estado de la compra ha sido actualizado correctamente.',
        })
      } catch {
        toast.error('Error al procesar reembolso', {
          description: 'No se pudo procesar el reembolso.',
        })
      }
    },
    [cambiarEstado]
  )

  const handleVerDetalles = useCallback((compra: MappedCompra) => {
    setSelectedCompra(compra)
    setShowDetailsModal(true)
  }, [])

  const columns = useMemo(
    () =>
      createComprasColumns(
        handleMarcarResuelto,
        handleMarcarVencido,
        handleEnviarASoporte,
        handleProcesarReembolso,
        handleVerDetalles
      ),
    [
      handleMarcarResuelto,
      handleMarcarVencido,
      handleEnviarASoporte,
      handleProcesarReembolso,
      handleVerDetalles,
    ]
  )

  // La selección vive en la página actual, así que solo se aplican los cambios
  // a las compras visibles que pueden pasar al estado pedido.
  const handleCambiarEstadoMasivo = useCallback(
    async (ids: number[], estado: EstadoCompra) => {
      const comprasValidas = rows.filter(
        (compra) =>
          ids.includes(compra.id) && puedeCambiarAEstado(compra.estado, estado)
      )

      if (comprasValidas.length === 0) {
        toast.error(
          'Ninguna de las compras seleccionadas puede cambiar a este estado'
        )
        return
      }

      if (comprasValidas.length < ids.length) {
        toast.warning(
          `Solo ${comprasValidas.length} de ${ids.length} compras pueden cambiar a este estado`
        )
      }

      const result = await cambiarEstadoMasivo.mutateAsync({
        ids: comprasValidas.map((compra) => compra.id),
        estado,
      })

      if (result.success > 0) {
        toast.success(`${result.success} compras actualizadas exitosamente`)
      }
    },
    [rows, cambiarEstadoMasivo]
  )

  return (
    <Main>
      <PageHeader
        title='Gestión de Compras'
        description='Administra todas las compras, edita estados y procesa reembolsos.'
        badge={
          totalSoporte > 0 ? (
            <Badge variant='secondary'>{totalSoporte} en soporte</Badge>
          ) : undefined
        }
      />

      <DataTable
        data={rows}
        columns={columns}
        total={total}
        loading={isLoading}
        error={error}
        onRetry={() => refetch()}
        isRefreshing={isLoading}
        onRefresh={() => refetch()}
        pagination={pagination}
        onPaginationChange={onPaginationChange}
        columnFilters={columnFilters}
        onColumnFiltersChange={onColumnFiltersChange}
        globalFilter={globalFilter}
        onGlobalFilterChange={onGlobalFilterChange}
        search={{
          global: true,
          placeholder: 'Buscar por cliente, producto, proveedor...',
        }}
        filters={(table) => (
          <DataTableStatusFilter
            table={table}
            columnId={COMPRAS_COLUMNS.estado}
            options={estadosCompra}
          />
        )}
        bulkActions={(selected, table) => (
          <ComprasBulkActions
            compras={selected}
            onCambiarEstado={handleCambiarEstadoMasivo}
            onDone={() => table.resetRowSelection()}
          />
        )}
        enableRowSelection
        getRowId={(row) => String(row.id)}
        initialColumnVisibility={{
          nombreCliente: false,
          stockProductoId: false,
          emailCuenta: false,
          fechaActualizacion: false,
          fechaExpiracion: false,
          fechaCreacion: false,
        }}
        tableClassName='min-w-[1200px]'
        loadingCopy={{
          title: 'Cargando compras...',
          description: 'Estamos obteniendo las compras.',
        }}
        emptyCopy={{
          title: 'No hay compras disponibles',
          description: 'No se encontraron compras con los filtros actuales.',
        }}
      />

      <CompraDetailsModal
        compra={selectedCompra}
        open={showDetailsModal}
        onOpenChange={setShowDetailsModal}
      />
    </Main>
  )
}
