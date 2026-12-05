import { useState } from 'react'
import { IconCheck, IconLoader2, IconX } from '@tabler/icons-react'
import { Button } from '@/components/ui/button'
import type { MappedRetiro } from '../data/types'

interface RetirosBulkActionsProps {
  retiros: MappedRetiro[]
  onAprobar: (ids: number[]) => Promise<void>
  onRechazar: (ids: number[]) => Promise<void>
  onDone: () => void
}

export function RetirosBulkActions({
  retiros,
  onAprobar,
  onRechazar,
  onDone,
}: RetirosBulkActionsProps) {
  const [isProcessing, setIsProcessing] = useState(false)

  const pendientes = retiros.filter((r) => r.estado === 'pendiente')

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

  if (pendientes.length === 0) return null

  const ids = pendientes.map((r) => r.id)

  return (
    <>
      <Button
        size='sm'
        disabled={isProcessing}
        onClick={() => run(onAprobar, ids)}
      >
        {isProcessing ? (
          <IconLoader2 className='mr-2 h-4 w-4 animate-spin' />
        ) : (
          <IconCheck className='mr-2 h-4 w-4' />
        )}
        Aprobar ({ids.length})
      </Button>
      <Button
        size='sm'
        variant='destructive'
        disabled={isProcessing}
        onClick={() => run(onRechazar, ids)}
      >
        <IconX className='mr-2 h-4 w-4' />
        Rechazar ({ids.length})
      </Button>
    </>
  )
}
