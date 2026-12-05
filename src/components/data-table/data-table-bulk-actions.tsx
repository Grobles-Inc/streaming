import { Cross2Icon } from '@radix-ui/react-icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface DataTableBulkActionsProps {
  count: number
  onClear: () => void
  children: React.ReactNode
}

/**
 * Barra de acciones masivas. La selección vive en la página actual cuando la
 * paginación es del servidor, así que el conteo siempre es de esa página.
 */
export function DataTableBulkActions({
  count,
  onClear,
  children,
}: DataTableBulkActionsProps) {
  return (
    <div className='bg-muted/50 flex flex-wrap items-center gap-2 rounded-md p-2'>
      <Badge variant='secondary'>{count} seleccionada(s)</Badge>
      {children}
      <Button
        variant='ghost'
        size='icon'
        className='ml-auto h-8 w-8'
        onClick={onClear}
        title='Limpiar selección'
      >
        <Cross2Icon className='h-4 w-4' />
        <span className='sr-only'>Limpiar selección</span>
      </Button>
    </div>
  )
}
