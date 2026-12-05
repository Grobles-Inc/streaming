import { Loader2 } from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useProductoById } from '../queries'

type ComprasProductoDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  id: number
}

export default function ComprasProductoDialog({
  open,
  onOpenChange,
  id,
}: ComprasProductoDialogProps) {
  const { data: producto, isLoading } = useProductoById(id)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {isLoading ? (
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cargando...</DialogTitle>
          </DialogHeader>
          <div className='flex h-full items-center justify-center'>
            <Loader2 className='h-4 w-4 animate-spin' />
          </div>
        </DialogContent>
      ) : (
        <DialogContent className='w-full max-w-md'>
          <DialogHeader className='flex flex-col gap-3'>
            <DialogTitle>{producto?.nombre.toUpperCase()}</DialogTitle>
            <DialogDescription>{producto?.nombre}</DialogDescription>
          </DialogHeader>
          <div className='flex justify-between'>
            <span className='mb-1 font-semibold text-gray-500'>
              Proveedor: {producto?.usuarios?.usuario}
            </span>
            <span className='text-2xl font-bold'>
              ${producto?.precio_publico.toFixed(2)}
            </span>
          </div>

          {/* Accordion for Product Information */}
          <Accordion type='single' collapsible className='w-full'>
            <AccordionItem value='detalles'>
              <AccordionTrigger>Detalles del producto</AccordionTrigger>
              <AccordionContent>
                <p className='text-muted-foreground text-sm'>
                  {producto?.descripcion}
                </p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value='informacion'>
              <AccordionTrigger>Información adicional</AccordionTrigger>
              <AccordionContent>
                <p className='text-muted-foreground text-sm'>
                  {producto?.informacion}
                </p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value='condiciones'>
              <AccordionTrigger>Condiciones de uso</AccordionTrigger>
              <AccordionContent>
                <p className='text-muted-foreground text-sm'>
                  {producto?.condiciones}
                </p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          {/* Plan Selector (Read-only) */}
          <div className='mb-4'>
            <div className='mb-4 font-semibold'>Tiempo de compra</div>

            <label className='border-primary bg-secondary flex flex-1 cursor-not-allowed items-start gap-3 rounded-lg border p-4 transition-colors'>
              <input
                type='radio'
                name='plan'
                value={producto?.tiempo_uso}
                checked={!!producto?.tiempo_uso}
                className='accent-primary mt-1'
              />
              <div>
                <span className='font-semibold text-white dark:text-black'>
                  {producto?.tiempo_uso} días
                </span>
                <div className='text-xs text-white/50 dark:text-black/50'>
                  Acceso por {producto?.tiempo_uso} días.
                </div>
              </div>
            </label>
          </div>
        </DialogContent>
      )}
    </Dialog>
  )
}
