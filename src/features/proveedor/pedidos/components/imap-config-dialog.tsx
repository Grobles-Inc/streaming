import { useEffect, useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/stores/authStore'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { ConfirmDialog } from '@/components/confirm-dialog'
import type { ImapConfigGuardada } from '../data/types'
import {
  useImapConfigGuardada,
  usePlataformas,
  useProveedorStockProducto,
  useSaveImapConfig,
} from '../queries'
import { CreatePlataformaModal } from './create-plataforma-modal'
import { ReglasCorreoSection } from './reglas-correo-section'

const formSchema = z.object({
  email: z.string().email('Email inválido'),
  host: z.string().min(1, 'El host es requerido'),
  port: z.coerce
    .number()
    .min(1, 'Puerto inválido')
    .max(65535, 'Puerto inválido'),
  usuario: z.string().min(1, 'El usuario es requerido'),
  // Vacía = reusa la que ya está en Vault (nunca se recuperó al cliente).
  password: z.string(),
  ssl: z.boolean(),
  plataforma: z.string().min(1, 'Selecciona una plataforma'),
})

type FormData = z.infer<typeof formSchema>

/** Valor centinela del <Select>: no es una plataforma, abre el alta. */
const NUEVA_PLATAFORMA = '__nueva_plataforma__'

interface ImapConfigDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  stockProductoId: number
  /** Email de la cuenta del pedido, usado para prefillear el formulario. */
  email: string | null
  /** Estado IMAP ya guardado de la cuenta (viene de la fila del pedido). */
  estado: {
    configurado: boolean
    plataforma: string | null
    host: string | null
    port: number | null
    usuario: string | null
    ssl: boolean
  }
}

const getInitialValues = (
  estado: ImapConfigDialogProps['estado'],
  email: string | null,
  config: ImapConfigGuardada | null | undefined
): FormData => ({
  email: config?.email ?? email ?? '',
  host: config?.host ?? estado.host ?? 'imap.gmail.com',
  port: config?.port ?? estado.port ?? 993,
  usuario: config?.usuario ?? estado.usuario ?? email ?? '',
  // Siempre vacía: la guardada no se puede leer.
  password: '',
  ssl: config?.ssl ?? (estado.configurado ? estado.ssl : true),
  plataforma: config?.plataforma ?? estado.plataforma ?? '',
})

/**
 * Configuración IMAP de la cuenta de stock de un pedido. La connection se
 * verifica server-side antes de guardar y el password solo existe en Vault:
 * nunca se recupera ni se muestra, por eso el campo es opcional (vacío =
 * se conserva la contraseña guardada).
 *
 * Si la cuenta ya tiene config, el formulario se precarga desde `imap_configs`
 * y se guarda con el mismo endpoint (upsert por `stock_producto_id`).
 */
export function ImapConfigDialog({
  open,
  onOpenChange,
  stockProductoId,
  email,
  estado,
}: ImapConfigDialogProps) {
  const { user } = useAuth()
  // Auth custom: la identidad es `usuarios.id` (store + localStorage), nunca un
  // `auth.uid()`. El fallback cubre el store sin hidratar, que es de donde sale
  // el id que ya usan los RPC y las functions.
  const userId = user?.id ?? localStorage.getItem('currentUserId')
  const saveConfig = useSaveImapConfig()
  const { data: plataformas = [], isLoading: plataformasLoading } =
    usePlataformas()
  const { data: configGuardada, isLoading: configGuardadaLoading } =
    useImapConfigGuardada(stockProductoId, open && estado.configurado)
  // Dueño de la cuenta de stock: solo él ve y edita las reglas de correo.
  const { data: proveedorId, isLoading: proveedorLoading } =
    useProveedorStockProducto(stockProductoId, open)
  const [showCreatePlataforma, setShowCreatePlataforma] = useState(false)
  // Cambios sin guardar en las reglas de la plataforma actual.
  const [reglasDirty, setReglasDirty] = useState(false)
  // Plataforma elegida que espera confirmación para descartar esas reglas.
  const [plataformaPendiente, setPlataformaPendiente] = useState<string | null>(
    null
  )

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: getInitialValues(estado, email, configGuardada),
  })

  // Precarga: con la config guardada cuando llega, y limpia al cerrar. Si el
  // usuario ya escribió algo, no se pisa.
  useEffect(() => {
    if (open && form.formState.isDirty) return
    form.reset(getInitialValues(estado, email, configGuardada))
    // `estado`/`email` cambian de identidad en cada render del padre.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, configGuardada])

  useEffect(() => {
    if (!open) {
      setShowCreatePlataforma(false)
      setReglasDirty(false)
      setPlataformaPendiente(null)
    }
  }, [open])

  const plataformaSeleccionada = form.watch('plataforma')
  // Sin Supabase Auth el dueño se compara contra `usuarios.id`. Si la fila del
  // stock no es visible (RLS con auth custom) se asume dueño: los listados ya
  // vienen filtrados por `proveedor_id` y la base es la que valida al guardar.
  const esDuenio = !!userId && (!proveedorId || proveedorId === userId)

  /** Cambio de plataforma: pide confirmación si hay reglas sin guardar. */
  function onSelectPlataforma(value: string) {
    if (value === NUEVA_PLATAFORMA) {
      setShowCreatePlataforma(true)
      return
    }
    if (reglasDirty) {
      setPlataformaPendiente(value)
      return
    }
    form.setValue('plataforma', value, {
      shouldValidate: true,
      shouldDirty: true,
    })
  }

  function confirmarCambioPlataforma() {
    if (plataformaPendiente) {
      form.setValue('plataforma', plataformaPendiente, {
        shouldValidate: true,
        shouldDirty: true,
      })
    }
    setReglasDirty(false)
    setPlataformaPendiente(null)
  }

  function onSubmit(data: FormData) {
    if (!userId) {
      toast.error('Sesión requerida')
      return
    }
    const { password, ...resto } = data
    saveConfig.mutate(
      {
        input: {
          ...resto,
          // Vacía = reusar el secreto de Vault.
          ...(password ? { password } : {}),
          stock_producto_id: stockProductoId,
        },
        userId,
      },
      { onSuccess: () => onOpenChange(false) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[85vh] overflow-y-auto sm:max-w-[520px]'>
        <DialogHeader>
          <DialogTitle>Configurar IMAP</DialogTitle>
          <DialogDescription>
            Conecta el correo de esta cuenta para obtener códigos de
            verificación automáticamente. La conexión se verifica antes de
            guardar.
          </DialogDescription>
        </DialogHeader>
        {configGuardadaLoading ? (
          <div className='flex items-center justify-center py-10'>
            <Loader2 className='size-5 animate-spin' />
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
              <FormField
                control={form.control}
                name='email'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder='cuenta@ejemplo.com' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='plataforma'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Plataforma</FormLabel>
                    <Select
                      onValueChange={onSelectPlataforma}
                      value={field.value}
                      disabled={plataformasLoading}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue
                            placeholder={
                              plataformasLoading
                                ? 'Cargando plataformas…'
                                : 'Selecciona una plataforma'
                            }
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {plataformas.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.label}
                          </SelectItem>
                        ))}
                        <SelectSeparator />
                        <SelectItem value={NUEVA_PLATAFORMA}>
                          + Nueva plataforma
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {plataformaSeleccionada &&
                (proveedorLoading ? (
                  <div className='flex items-center justify-center py-4'>
                    <Loader2 className='size-4 animate-spin' />
                  </div>
                ) : (
                  <ReglasCorreoSection
                    stockProductoId={stockProductoId}
                    plataforma={plataformaSeleccionada}
                    usuarioId={esDuenio && userId ? userId : null}
                    onDirtyChange={setReglasDirty}
                  />
                ))}
              <div className='grid grid-cols-2 gap-4'>
                <FormField
                  control={form.control}
                  name='host'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Host</FormLabel>
                      <FormControl>
                        <Input placeholder='imap.gmail.com' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='port'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Puerto</FormLabel>
                      <FormControl>
                        <Input
                          type='text'
                          inputMode='numeric'
                          placeholder='993'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name='usuario'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Usuario</FormLabel>
                    <FormControl>
                      <Input placeholder='usuario IMAP' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='password'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {estado.configurado
                        ? 'Nueva contraseña (opcional)'
                        : 'Contraseña / App password'}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='password'
                        placeholder={
                          estado.configurado
                            ? 'Dejar en blanco para mantener la contraseña guardada'
                            : '••••••••'
                        }
                        autoComplete='new-password'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                    {estado.configurado && (
                      <p className='text-muted-foreground text-xs'>
                        Hay una configuración guardada para esta cuenta. La
                        contraseña no se muestra por seguridad; solo se usa la
                        que escribas aquí.
                      </p>
                    )}
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='ssl'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>SSL / TLS</FormLabel>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className='flex justify-end gap-2'>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => onOpenChange(false)}
                >
                  Cancelar
                </Button>
                <Button type='submit' disabled={saveConfig.isPending}>
                  {saveConfig.isPending && (
                    <Loader2 className='size-4 animate-spin' />
                  )}
                  {saveConfig.isPending ? 'Verificando…' : 'Guardar'}
                </Button>
              </div>
            </form>
          </Form>
        )}
      </DialogContent>
      <ConfirmDialog
        open={!!plataformaPendiente}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setPlataformaPendiente(null)
        }}
        title='Cambiar de plataforma'
        desc='Las reglas de correo de la plataforma actual tienen cambios sin guardar y se descartarán. ¿Deseas continuar?'
        confirmText='Descartar y cambiar'
        destructive
        handleConfirm={confirmarCambioPlataforma}
      />
      <CreatePlataformaModal
        open={showCreatePlataforma}
        onOpenChange={setShowCreatePlataforma}
        onCreated={(plataforma) => {
          // Si había reglas sin guardar, también se confirma el descarte.
          if (reglasDirty) {
            setPlataformaPendiente(plataforma.id)
            return
          }
          form.setValue('plataforma', plataforma.id, {
            shouldValidate: true,
            shouldDirty: true,
          })
        }}
      />
    </Dialog>
  )
}
