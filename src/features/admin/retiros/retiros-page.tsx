import { useState } from 'react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { DataTable, DataTableStatusFilter } from '@/components/data-table'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { RetiroDetailsModal } from './components/retiro-details-modal'
import { RetirosBulkActions } from './components/retiros-bulk-actions'
import { createRetirosColumns } from './components/retiros-columns'
import { RETIROS_COLUMNS, estadosRetiro } from './data/data'
import type { MappedRetiro } from './data/types'
import { useRetirosTabla } from './hooks/use-retiros-tabla'
import {
  useAprobarRetiro,
  useAprobarRetiros,
  useRechazarRetiro,
  useRechazarRetiros,
} from './queries'

export default function RetirosPage() {
  const [selectedRetiro, setSelectedRetiro] = useState<MappedRetiro | null>(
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
  } = useRetirosTabla()

  const aprobarRetiro = useAprobarRetiro()
  const rechazarRetiro = useRechazarRetiro()
  const aprobarRetiros = useAprobarRetiros()
  const rechazarRetiros = useRechazarRetiros()

  const handleAprobar = async (id: number) => {
    try {
      await aprobarRetiro.mutateAsync(id)
      toast.success('Retiro aprobado exitosamente')
    } catch {
      toast.error('Error al aprobar el retiro')
    }
  }

  const handleRechazar = async (id: number) => {
    try {
      await rechazarRetiro.mutateAsync(id)
      toast.success('Retiro rechazado exitosamente')
    } catch {
      toast.error('Error al rechazar el retiro')
    }
  }

  const handleAprobarSeleccionados = async (ids: number[]) => {
    try {
      await aprobarRetiros.mutateAsync(ids)
      toast.success(`${ids.length} retiro(s) aprobado(s) exitosamente`)
    } catch {
      toast.error('Error al aprobar los retiros seleccionados')
    }
  }

  const handleRechazarSeleccionados = async (ids: number[]) => {
    try {
      await rechazarRetiros.mutateAsync(ids)
      toast.success(`${ids.length} retiro(s) rechazado(s) exitosamente`)
    } catch {
      toast.error('Error al rechazar los retiros seleccionados')
    }
  }

  const handleVerRetiro = (retiro: MappedRetiro) => {
    setSelectedRetiro(retiro)
    setModalOpen(true)
  }

  const columns = createRetirosColumns(
    handleAprobar,
    handleRechazar,
    handleVerRetiro
  )

  return (
    <>
      <Main>
        <PageHeader
          title='Gestión de Retiros'
          description='Administra las solicitudes de retiro de usuarios.'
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
            columnId: RETIROS_COLUMNS.usuario,
            placeholder: 'Buscar por usuario...',
          }}
          filters={(table) => (
            <DataTableStatusFilter
              table={table}
              columnId={RETIROS_COLUMNS.estado}
              options={estadosRetiro}
            />
          )}
          bulkActions={(selected, table) => (
            <RetirosBulkActions
              retiros={selected}
              onAprobar={handleAprobarSeleccionados}
              onRechazar={handleRechazarSeleccionados}
              onDone={() => table.resetRowSelection()}
            />
          )}
          enableRowSelection
          getRowId={(row) => String(row.id)}
          loadingCopy={{
            title: 'Cargando retiros...',
            description: 'Estamos obteniendo las solicitudes de retiro.',
          }}
          emptyCopy={{
            title: 'No hay retiros disponibles',
            description: 'No se encontraron retiros con los filtros actuales.',
          }}
        />
      </Main>

      <RetiroDetailsModal
        retiro={selectedRetiro}
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </>
  )
}
