'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useProviderConfig, useUpsertProviderConfig } from '../queries'

interface ProveedorConfiguracionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  usuarioId: string
}

export function ProveedorConfiguracionDialog({
  open,
  onOpenChange,
  usuarioId,
}: ProveedorConfiguracionDialogProps) {
  const [pending, setPending] = useState(false)
  const [duracionSeleccionada, setDuracionSeleccionada] = useState<number | null>(null)
  const upsertProviderConfig = useUpsertProviderConfig()

  const { data: configuracion } = useProviderConfig(usuarioId, !!open)

  // Inicializar con el valor actual del proveedor al abrir el dialog
  const duracionInicial = configuracion?.duracion_predeterminada_dias ?? 30

  if (open && duracionSeleccionada === null) {
    setDuracionSeleccionada(duracionInicial)
  }

  const opciones = [
    { value: 30, label: '30 días' },
    { value: 60, label: '60 días' },
    { value: 365, label: 'Sin caducidad (1 año)' },
  ] as const

  const handleSave = async () => {
    if (!configuracion || duracionSeleccionada === null) return

    setPending(true)
    try {
      await upsertProviderConfig.mutateAsync({
        usuarioId,
        config: {
          costo_publicacion_30d: configuracion.costo_publicacion_30d,
          costo_renovacion_30d: configuracion.costo_renovacion_30d,
          duracion_predeterminada_dias: duracionSeleccionada,
        },
      })

      // Sincronizar retroactivamente la duración a todos los productos del proveedor
      const { error: rpcError } = await supabase.rpc(
        'sincronizar_duracion_cartel_proveedor',
        { p_usuario_id: usuarioId }
      )

      if (rpcError) {
        console.error('Error sincronizando duración de cartel:', rpcError)
        toast.error(
          'Configuración guardada, pero no se pudo sincronizar con productos existentes'
        )
        setPending(false)
        return
      }

      toast.success('Duración de carteles actualizada y sincronizada')
      onOpenChange(false)
    } catch {
      toast.error('Error al guardar la configuración')
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Configurar duración carteles</DialogTitle>
          <DialogDescription>
            Selecciona la duración predeterminada del cartel para todos los
            productos de este proveedor.
          </DialogDescription>
        </DialogHeader>
        <div className='space-y-4 p-4'>
          <div className='space-y-2'>
            <label className='text-sm font-medium'>
              Duración predeterminada
            </label>
            <Select
              value={String(duracionSeleccionada ?? duracionInicial)}
              onValueChange={(value) =>
                setDuracionSeleccionada(Number(value))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder='Selecciona duración' />
              </SelectTrigger>
              <SelectContent>
                {opciones.map((op) => (
                  <SelectItem key={op.value} value={String(op.value)}>
                    {op.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button
            type='button'
            variant='outline'
            onClick={() => {
              onOpenChange(false)
              setDuracionSeleccionada(null)
            }}
          >
            Cancelar
          </Button>
          <Button
            type='button'
            onClick={handleSave}
            disabled={pending}
          >
            {pending ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
