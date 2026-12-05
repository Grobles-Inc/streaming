import { useState } from 'react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { DataTable, DataTableStatusFilter } from '@/components/data-table'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { RecargaDetailsModal } from './components/recarga-details-modal'
import { RecargasBulkActions } from './components/recargas-bulk-actions'
import { createRecargasColumns } from './components/recargas-columns'
import { RECARGAS_COLUMNS, estadosRecarga } from './data/data'
import type { MappedRecarga } from './data/types'
import { useRecargasTabla } from './hooks/use-recargas-tabla'
import {
  useAprobarRecarga,
  useAprobarRecargas,
  useEliminarRecarga,
  useEliminarRecargas,
  useRechazarRecarga,
  useRechazarRecargas,
} from './queries'

export default function RecargasPage() {
  const [selectedRecarga, setSelectedRecarga] = useState<MappedRecarga | null>(
    null
  )
  const [modalOpen, setModalOpen] = useState(false)

  const {
    rows,
    total,
    totalPendientes,
    isLoading,
    error,
    refetch,
    pagination,
    columnFilters,
    onPaginationChange,
    onColumnFiltersChange,
  } = useRecargasTabla()

  const aprobarRecarga = useAprobarRecarga()
  const rechazarRecarga = useRechazarRecarga()
  const eliminarRecarga = useEliminarRecarga()
  const aprobarRecargas = useAprobarRecargas()
  const rechazarRecargas = useRechazarRecargas()
  const eliminarRecargas = useEliminarRecargas()

  const handleAprobar = async (id: string) => {
    try {
      await aprobarRecarga.mutateAsync(parseInt(id))
      toast.success('Recarga aprobada exitosamente')
    } catch {
      toast.error('Error al aprobar la recarga')
    }
  }

  const handleRechazar = async (id: string) => {
    try {
      await rechazarRecarga.mutateAsync(parseInt(id))
      toast.success('Recarga rechazada exitosamente')
    } catch {
      toast.error('Error al rechazar la recarga')
    }
  }

  const handleEliminar = async (id: string) => {
    try {
      await eliminarRecarga.mutateAsync(parseInt(id))
      toast.success('Recarga eliminada exitosamente')
    } catch {
      toast.error('Error al eliminar la recarga')
    }
  }

  const handleAprobarSeleccionadas = async (ids: number[]) => {
    try {
      await aprobarRecargas.mutateAsync(ids)
      toast.success(`${ids.length} recarga(s) aprobada(s) exitosamente`)
    } catch {
      toast.error('Error al aprobar las recargas seleccionadas')
    }
  }

  const handleRechazarSeleccionadas = async (ids: number[]) => {
    try {
      await rechazarRecargas.mutateAsync(ids)
      toast.success(`${ids.length} recarga(s) rechazada(s) exitosamente`)
    } catch {
      toast.error('Error al rechazar las recargas seleccionadas')
    }
  }

  const handleEliminarSeleccionadas = async (ids: number[]) => {
    try {
      await eliminarRecargas.mutateAsync(ids)
      toast.success(`${ids.length} recarga(s) eliminada(s) exitosamente`)
    } catch {
      toast.error('Error al eliminar las recargas seleccionadas')
    }
  }

  const handleVerRecarga = (recarga: MappedRecarga) => {
    setSelectedRecarga(recarga)
    setModalOpen(true)
  }

  const columns = createRecargasColumns(
    handleAprobar,
    handleRechazar,
    handleEliminar,
    handleVerRecarga
  )

  return (
    <>
      <Main>
        <PageHeader
          title='Gestión de Recargas'
          description='Administra las solicitudes de recarga de usuarios.'
          badge={
            totalPendientes > 0 ? (
              <Badge variant='secondary'>{totalPendientes} pendiente(s)</Badge>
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
          search={{
            columnId: RECARGAS_COLUMNS.usuario,
            placeholder: 'Buscar por usuario...',
          }}
          filters={(table) => (
            <DataTableStatusFilter
              table={table}
              columnId={RECARGAS_COLUMNS.estado}
              options={estadosRecarga}
            />
          )}
          bulkActions={(selected, table) => (
            <RecargasBulkActions
              recargas={selected}
              onAprobar={handleAprobarSeleccionadas}
              onRechazar={handleRechazarSeleccionadas}
              onEliminar={handleEliminarSeleccionadas}
              onDone={() => table.resetRowSelection()}
            />
          )}
          enableRowSelection
          getRowId={(row) => String(row.id)}
          loadingCopy={{
            title: 'Cargando recargas...',
            description: 'Estamos obteniendo las solicitudes de recarga.',
          }}
          emptyCopy={{
            title: 'No hay recargas disponibles',
            description: 'No se encontraron recargas con los filtros actuales.',
          }}
        />
      </Main>

      <RecargaDetailsModal
        recarga={selectedRecarga}
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </>
  )
}
