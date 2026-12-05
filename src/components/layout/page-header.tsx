import { cn } from '@/lib/utils'

interface PageHeaderProps {
  title: string
  description?: React.ReactNode
  badge?: React.ReactNode
  actions?: React.ReactNode
  className?: string
}

/**
 * Encabezado único de las páginas del sistema: mismo tamaño, mismo espaciado y
 * las acciones siempre alineadas a la derecha.
 */
export function PageHeader({
  title,
  description,
  badge,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        'mb-6 flex flex-wrap items-start justify-between gap-2',
        className
      )}
    >
      <div>
        <h2 className='flex items-center gap-2 text-2xl font-bold tracking-tight'>
          {title}
          {badge}
        </h2>
        {description && (
          <p className='text-muted-foreground text-sm'>{description}</p>
        )}
      </div>
      {actions && (
        <div className='flex flex-wrap items-center gap-2'>{actions}</div>
      )}
    </div>
  )
}
