'use client'

import { useEffect, useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/password-input'
import { SelectDropdown } from '@/components/select-dropdown'
import { useUsersContext } from '../context/users-context'
import { userTypes } from '../data/data'
import { MappedUser } from '../data/schema'
import { useProviderConfig, useUpsertProviderConfig } from '../queries'
import type {
  ConfiguracionProveedor,
  UpdateUserData,
} from '../services/users.service'

const formSchema = z
  .object({
    email: z.string().email({ message: 'Email válido requerido.' }),
    usuario: z
      .string()
      .min(3, { message: 'El usuario debe tener al menos 3 caracteres.' }),
    password: z.string().optional(),
    telefono: z.string().min(1, { message: 'El teléfono es requerido.' }),
    codigo_referido: z.string().optional(),
    rol: z.string().min(1, { message: 'El rol es requerido.' }),
    isEdit: z.boolean(),
  })
  .refine(
    (data) => {
      // Solo requerir password para usuarios nuevos
      if (!data.isEdit && (!data.password || data.password.length < 4)) {
        return false
      }
      return true
    },
    {
      message:
        'La contraseña debe tener al menos 4 caracteres para usuarios nuevos.',
      path: ['password'], // Esto indica qué campo mostrar el error
    }
  )
type UserForm = z.infer<typeof formSchema>

interface Props {
  currentRow?: MappedUser
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function UsersActionDialog({ currentRow, open, onOpenChange }: Props) {
  const isEdit = !!currentRow
  const { createUser, updateUser } = useUsersContext()

  const form = useForm<UserForm>({
    resolver: zodResolver(formSchema),
    defaultValues: isEdit
      ? {
          email: currentRow.email,
          usuario: currentRow.usuario,
          password: '', // No mostrar password actual por seguridad
          rol: currentRow.rol,
          telefono: currentRow.telefono || '',
          codigo_referido: currentRow.codigo_referido || '',
          isEdit,
        }
      : {
          email: '',
          usuario: '',
          password: '',
          rol: '',
          telefono: '',
          codigo_referido: '',
          isEdit,
        },
  })

  const [providerConfig, setProviderConfig] = useState<
    Omit<ConfiguracionProveedor, 'usuario_id'>
  >({
    costo_publicacion_30d: 1.35,
    costo_renovacion_30d: 1.35,
    duracion_predeterminada_dias: 30,
  })
  const rolSeleccionado = form.watch('rol')
  const { data: configuracionProveedor, isLoading: loadingProviderConfig } =
    useProviderConfig(
      currentRow?.id ?? '',
      isEdit && currentRow?.rol === 'provider'
    )
  const upsertProviderConfig = useUpsertProviderConfig()

  useEffect(() => {
    if (!configuracionProveedor) return
    setProviderConfig({
      costo_publicacion_30d: configuracionProveedor.costo_publicacion_30d,
      costo_renovacion_30d: configuracionProveedor.costo_renovacion_30d,
      duracion_predeterminada_dias:
        configuracionProveedor.duracion_predeterminada_dias,
    })
  }, [configuracionProveedor])

  const onSubmit = async (values: UserForm) => {
    try {
      if (isEdit && currentRow) {
        // Actualizar usuario (sin password en edición por seguridad)
        const updateData: UpdateUserData = {
          email: values.email,
          usuario: values.usuario,
          telefono: values.telefono,
          codigo_referido: values.codigo_referido || '',
          rol: values.rol as 'admin' | 'provider' | 'seller' | 'moderador',
        }

        // Solo incluir password si se proporcionó una nueva
        if (values.password && values.password.length >= 6) {
          updateData.password = values.password
        }

        const result = await updateUser(currentRow.id, updateData)

        if (result && values.rol === 'provider' && !loadingProviderConfig) {
          await upsertProviderConfig.mutateAsync({
            usuarioId: currentRow.id,
            config: providerConfig,
          })
        }

        if (result) {
          toast.success('Usuario actualizado exitosamente')
          form.reset()
          onOpenChange(false)
        } else {
          toast.error('Error al actualizar usuario')
        }
      } else {
        // Crear usuario
        const result = await createUser({
          // El usuario es la identidad visible; las columnas legacy son NOT NULL.
          nombres: values.usuario,
          apellidos: '',
          email: values.email,
          usuario: values.usuario,
          password: values.password || '',
          telefono: values.telefono,
          codigo_referido: values.codigo_referido || '',
          rol: values.rol as 'admin' | 'provider' | 'seller' | 'moderador',
        })

        if (result) {
          toast.success('Usuario creado exitosamente')
          form.reset()
          onOpenChange(false)
        } else {
          toast.error('Error al crear usuario')
        }
      }
    } catch (error) {
      console.error('Error in user form:', error)
      toast.error(
        isEdit ? 'Error al actualizar usuario' : 'Error al crear usuario'
      )
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(state) => {
        form.reset()
        onOpenChange(state)
      }}
    >
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader className='text-left'>
          <DialogTitle>
            {isEdit ? 'Editar Usuario' : 'Agregar Nuevo Usuario'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Actualiza los datos del usuario aquí. '
              : 'Crea un nuevo usuario aquí. '}
            Haz clic en guardar cuando termines.
          </DialogDescription>
        </DialogHeader>
        <div className='-mr-4 h-[26.25rem] w-full overflow-y-auto py-1 pr-4'>
          <Form {...form}>
            <form
              id='user-form'
              onSubmit={form.handleSubmit(onSubmit)}
              className='space-y-4 p-0.5'
            >
              <FormField
                control={form.control}
                name='email'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-right'>
                      Email
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='email'
                        placeholder='usuario@ejemplo.com'
                        className='col-span-4'
                        autoComplete='email'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='usuario'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-right'>
                      Usuario
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder='usuario123'
                        className='col-span-4'
                        autoComplete='off'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='password'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-right'>
                      {isEdit ? 'Nueva Contraseña' : 'Contraseña'}
                    </FormLabel>
                    <FormControl>
                      <PasswordInput
                        placeholder={
                          isEdit
                            ? 'Dejar vacío para mantener actual'
                            : 'Contraseña'
                        }
                        className='col-span-4'
                        autoComplete='new-password'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='telefono'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-right'>
                      Teléfono
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder='+123456789'
                        className='col-span-4'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='codigo_referido'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-right'>
                      Código Referido
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder='REF123 (opcional)'
                        className='col-span-4'
                        autoComplete='off'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='rol'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-right'>Rol</FormLabel>
                    <SelectDropdown
                      defaultValue={field.value}
                      onValueChange={field.onChange}
                      placeholder='Selecciona un rol'
                      className='col-span-4'
                      items={userTypes.map(({ label, value }) => ({
                        label,
                        value,
                      }))}
                    />
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />

              {rolSeleccionado === 'provider' && (
                <div className='col-span-6 space-y-3 rounded-lg border p-3'>
                  <div>
                    <p className='text-sm font-medium'>
                      Configuración de carteles
                    </p>
                    <p className='text-muted-foreground text-xs'>
                      Costos base por cada 30 días. El cobro se escala según la
                      duración del cartel.
                    </p>
                  </div>

                  <div className='grid grid-cols-6 items-center gap-x-4 gap-y-1'>
                    <label className='col-span-2 text-right text-sm'>
                      Publicación (30 días)
                    </label>
                    <Input
                      type='text'
                      inputMode='decimal'
                      className='col-span-4'
                      value={providerConfig.costo_publicacion_30d}
                      onChange={(event) => {
                        const raw = event.target.value
                        if (raw !== '' && Number.isNaN(Number(raw))) return
                        setProviderConfig((prev) => ({
                          ...prev,
                          costo_publicacion_30d: raw === '' ? 0 : Number(raw),
                        }))
                      }}
                    />
                  </div>

                  <div className='grid grid-cols-6 items-center gap-x-4 gap-y-1'>
                    <label className='col-span-2 text-right text-sm'>
                      Renovación (30 días)
                    </label>
                    <Input
                      type='text'
                      inputMode='decimal'
                      className='col-span-4'
                      value={providerConfig.costo_renovacion_30d}
                      onChange={(event) => {
                        const raw = event.target.value
                        if (raw !== '' && Number.isNaN(Number(raw))) return
                        setProviderConfig((prev) => ({
                          ...prev,
                          costo_renovacion_30d: raw === '' ? 0 : Number(raw),
                        }))
                      }}
                    />
                  </div>

                  <div className='grid grid-cols-6 items-center gap-x-4 gap-y-1'>
                    <label className='col-span-2 text-right text-sm'>
                      Duración por defecto
                    </label>
                    <SelectDropdown
                      isControlled
                      defaultValue={String(
                        providerConfig.duracion_predeterminada_dias
                      )}
                      onValueChange={(value) =>
                        setProviderConfig((prev) => ({
                          ...prev,
                          duracion_predeterminada_dias: Number(value),
                        }))
                      }
                      className='col-span-4'
                      items={[
                        { label: '15 días', value: '15' },
                        { label: '30 días', value: '30' },
                        { label: '6 meses (180 días)', value: '180' },
                      ]}
                    />
                  </div>
                </div>
              )}
            </form>
          </Form>
        </div>
        <DialogFooter>
          <Button
            type='submit'
            form='user-form'
            disabled={rolSeleccionado === 'provider' && loadingProviderConfig}
          >
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
