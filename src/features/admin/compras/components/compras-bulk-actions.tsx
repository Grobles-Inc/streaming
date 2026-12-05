import { useState } from 'react'
import {
  IconCash,
  IconCheck,
  IconChevronDown,
  IconClock,
  IconLoader2,
  IconX,
} from '@tabler/icons-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { EstadoCompra, MappedCompra } from '../data/types'

interface ComprasBulkActionsProps {
  compras: MappedCompra[]
  onCambiarEstado: (ids: number[], estado: EstadoCompra) => Promise<void>
  onDone: () => void
}

export function ComprasBulkActions({
  compras,
  onCambiarEstado,
  onDone,
}: ComprasBulkActionsProps) {
  const [isProcessing, setIsProcessing] = useState(false)

  const modificables = compras.filter((compra) => compra.puedeModificar)
  const paraReembolso = compras.filter(
    (compra) => compra.estado === 'soporte' && compra.montoReembolso > 0
  )

  const run = async (ids: number[], estado: EstadoCompra) => {
    setIsProcessing(true)
    try {
      await onCambiarEstado(ids, estado)
      onDone()
    } finally {
      setIsProcessing(false)
    }
  }

  if (modificables.length === 0 && paraReembolso.length === 0) return null

  return (
    <>
      {modificables.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size='sm' variant='outline' disabled={isProcessing}>
              {isProcessing ? (
                <IconLoader2 className='mr-2 h-4 w-4 animate-spin' />
              ) : null}
              Cambiar estado ({modificables.length})
              <IconChevronDown className='ml-2 h-4 w-4' />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='start'>
            <DropdownMenuItem
              disabled={isProcessing}
              onClick={() =>
                run(
                  modificables.map((c) => c.id),
                  'reembolsado'
                )
              }
            >
              <IconCash className='mr-2 h-4 w-4' />
              Procesar reembolso
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={isProcessing}
              onClick={() =>
                run(
                  modificables.map((c) => c.id),
                  'resuelto'
                )
              }
            >
              <IconCheck className='mr-2 h-4 w-4' />
              Marcar como resuelto
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={isProcessing}
              onClick={() =>
                run(
                  modificables.map((c) => c.id),
                  'vencido'
                )
              }
            >
              <IconX className='mr-2 h-4 w-4' />
              Marcar como vencido
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={isProcessing}
              onClick={() =>
                run(
                  modificables.map((c) => c.id),
                  'soporte'
                )
              }
            >
              <IconClock className='mr-2 h-4 w-4' />
              Enviar a soporte
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {paraReembolso.length > 0 && (
        <Button
          size='sm'
          variant='outline'
          disabled={isProcessing}
          onClick={() =>
            run(
              paraReembolso.map((c) => c.id),
              'reembolsado'
            )
          }
        >
          <IconCash className='mr-2 h-4 w-4' />
          Procesar reembolsos ({paraReembolso.length})
        </Button>
      )}
    </>
  )
}
