import { useState } from 'react'
import { IconCheck, IconLoader2, IconTrash, IconX } from '@tabler/icons-react'
import { Button } from '@/components/ui/button'
import type { MappedRecarga } from '../data/types'

interface RecargasBulkActionsProps {
  recargas: MappedRecarga[]
  onAprobar: (ids: number[]) => Promise<void>
  onRechazar: (ids: number[]) => Promise<void>
  onEliminar: (ids: number[]) => Promise<void>
  onDone: () => void
}

export function RecargasBulkActions({
  recargas,
  onAprobar,
  onRechazar,
  onEliminar,
  onDone,
}: RecargasBulkActionsProps) {
  const [isProcessing, setIsProcessing] = useState(false)

  const pendientes = recargas.filter((r) => r.estado === 'pendiente')
  const rechazadas = recargas.filter((r) => r.estado === 'rechazado')

  const run = async (
    action: (ids: number[]) => Promise<void>,
    ids: number[]
  ) => {
    setIsProcessing(true)
    try {
      await action(ids)
      onDone()
    } finally {
      setIsProcessing(false)
    }
  }

  if (pendientes.length === 0 && rechazadas.length === 0) return null

  return (
    <>
      {pendientes.length > 0 && (
        <>
          <Button
            size='sm'
            disabled={isProcessing}
            onClick={() =>
              run(
                onAprobar,
                pendientes.map((r) => r.id)
              )
            }
          >
            {isProcessing ? (
              <IconLoader2 className='mr-2 h-4 w-4 animate-spin' />
            ) : (
              <IconCheck className='mr-2 h-4 w-4' />
            )}
            Aprobar ({pendientes.length})
          </Button>
          <Button
            size='sm'
            variant='destructive'
            disabled={isProcessing}
            onClick={() =>
              run(
                onRechazar,
                pendientes.map((r) => r.id)
              )
            }
          >
            <IconX className='mr-2 h-4 w-4' />
            Rechazar ({pendientes.length})
          </Button>
        </>
      )}
      {rechazadas.length > 0 && (
        <Button
          size='sm'
          variant='destructive'
          disabled={isProcessing}
          onClick={() =>
            run(
              onEliminar,
              rechazadas.map((r) => r.id)
            )
          }
        >
          <IconTrash className='mr-2 h-4 w-4' />
          Eliminar ({rechazadas.length})
        </Button>
      )}
    </>
  )
}
