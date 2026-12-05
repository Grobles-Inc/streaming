import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  AlertCircleIcon,
  ImageIcon,
  LoaderIcon,
  UploadIcon,
  WalletIcon,
  XIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/stores/authStore'
import { SupabaseStorageService } from '@/lib/supabase'
import { useFileUpload } from '@/hooks/use-file-upload'
import { getProxiedImageUrl } from '@/hooks/use-image-proxy'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { useBilleteraByUsuario } from '@/features/proveedor/billetera/queries'
import {
  productoSchema,
  type DuracionCartel,
  type ProductoFormData,
} from '../data/schema'
import {
  useCategorias,
  useCreateProducto,
  useUpdateProducto,
  useConfiguracionSistema,
  useConfiguracionProveedor,
} from '../queries'
import { Categoria } from '../services'

interface ProductoFormDialogProps {
  trigger: React.ReactNode
  defaultValues?: Partial<ProductoFormData>
  title?: string
  description?: string
  productId?: string // Para edición
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function ProductoFormDialog({
  trigger,
  defaultValues,
  title = 'Nuevo Producto',
  description = 'Completa la información para agregar un nuevo producto.',
  productId,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
}: ProductoFormDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Usar estado controlado si se proporciona, sino usar estado interno
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen
  const setOpen = controlledOnOpenChange || setInternalOpen
  const { data: categorias = [], isLoading: loadingCategorias } =
    useCategorias()
  const { mutate: createProducto, isPending: isCreating } = useCreateProducto()
  const { mutate: updateProducto, isPending: isUpdating } = useUpdateProducto()
  const { user } = useAuth()

  // Hooks para obtener información de comisión y saldo
  const { data: configuracion, isLoading: loadingConfiguracion } =
    useConfiguracionSistema()
  const { data: configuracionProveedor } = useConfiguracionProveedor(
    user?.id ?? ''
  )
  const { data: billetera, isLoading: loadingBilletera } =
    useBilleteraByUsuario(user?.id ?? '')

  const isPending = isCreating || isUpdating || isSubmitting
  const isEditing = !!productId

  // Información de comisión
  const comisionPublicacion =
    configuracion?.comision_publicacion_producto || 1.35
  const saldoFormateado = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(billetera?.saldo || 0)

  const comisionFormateada = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(comisionPublicacion)

  const maxSizeMB = 2
  const maxSize = maxSizeMB * 1024 * 1024 // 2MB default

  const [
    { files, isDragging, errors },
    {
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      openFileDialog,
      removeFile,
      getInputProps,
      clearFiles,
    },
  ] = useFileUpload({
    accept: 'image/svg+xml,image/png,image/jpeg,image/jpg,image/gif',
    maxSize,
  })
  const previewUrl = files[0]?.preview || null

  const form = useForm<ProductoFormData>({
    resolver: zodResolver(productoSchema),
    defaultValues: {
      nombre: '',
      imagen_url: '',
      renovable: false,
      disponibilidad: 'en_stock',
      estado: 'borrador',
      descripcion: '',
      descripcion_completa: '',
      categoria_id: '',
      condiciones: '',
      informacion: '',
      solicitud: '',
      precio_vendedor: 0,
      precio_publico: 0,
      precio_renovacion: 0,
      deshabilitar_boton_comprar: false,
      muestra_disponibilidad_stock: false,
      tiempo_uso: 0,
      duracion_cartel_dias: 30,
      nuevo: false,
      ...defaultValues,
    },
  })

  useEffect(() => {
    if (!isEditing && configuracionProveedor?.duracion_predeterminada_dias) {
      form.setValue(
        'duracion_cartel_dias',
        configuracionProveedor.duracion_predeterminada_dias as DuracionCartel
      )
    }
  }, [configuracionProveedor, form, isEditing])

  const handleSubmit = async (data: ProductoFormData) => {
    if (!user) {
      console.error('❌ ProductoForm: No hay usuario autenticado')
      return
    }

    // Prevenir doble envío
    if (isSubmitting) {
      return
    }

    setIsSubmitting(true)

    try {
      // Para edición, proceder normalmente sin cobrar comisión
      if (isEditing) {
        await procesarFormularioEdicion(data)
        return
      }

      // Para creación, simplemente crear como borrador (sin comisión)
      await procesarFormularioCreacion(data)
    } finally {
      setIsSubmitting(false)
    }
  }

  const procesarFormularioCreacion = async (data: ProductoFormData) => {
    try {
      // 1. Subir imagen si es necesario
      let imageUrl = data.imagen_url || ''
      if (files[0]?.file instanceof File) {
        setIsUploadingImage(true)
        try {
          imageUrl = await SupabaseStorageService.uploadProductImage(
            files[0].file,
            user!.id
          )
        } catch (error) {
          console.error('❌ Error al subir imagen:', error)
          toast.error('Error al subir imagen')
          return
        } finally {
          setIsUploadingImage(false)
        }
      }

      // 2. Preparar datos del producto (como borrador)
      const productoData = {
        ...data,
        imagen_url: imageUrl,
        proveedor_id: user!.id,
        estado: 'borrador' as const, // Crear como borrador
        // La columna es NOT NULL sin default, aunque el formulario la deje vacía.
        precio_renovacion: data.precio_renovacion ?? 0,
        stock_de_productos: [],
      }

      // 3. Crear producto sin comisión (usar el hook original)
      createProducto(productoData, {
        onSuccess: () => {
          form.reset()
          clearFiles()
          setOpen(false)
        },
      })
    } catch (error) {
      console.error('❌ Error en procesarFormularioCreacion:', error)
      toast.error('Error al procesar la solicitud')
    }
  }

  const procesarFormularioEdicion = async (data: ProductoFormData) => {
    let imageUrl = data.imagen_url || ''

    if (files[0]?.file instanceof File) {
      setIsUploadingImage(true)
      try {
        imageUrl = await SupabaseStorageService.uploadProductImage(
          files[0].file,
          user!.id
        )
      } catch (error) {
        console.error('❌ Error al subir imagen:', error)
        setIsUploadingImage(false)
        return
      }
      setIsUploadingImage(false)
    }

    const productoData = {
      ...data,
      imagen_url: imageUrl,
    }

    updateProducto(
      {
        id: parseInt(productId!, 10),
        updates: productoData,
      },
      {
        onSuccess: () => {
          form.reset()
          clearFiles()
          setOpen(false)
        },
      }
    )
  }

  const handleOpenChange = (newOpen: boolean) => {
    // Si se está cerrando el modal, resetear estados
    if (!newOpen) {
      setIsSubmitting(false)
    }
    setOpen(newOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className='flex max-h-[90vh] flex-col overflow-hidden sm:max-w-3xl'>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className='flex-1 overflow-y-auto pr-2'>
          {/* Información de borrador - Solo para creación */}
          {!isEditing && !loadingConfiguracion && (
            <div className='mb-4 rounded-lg border border-orange-200 bg-orange-50 p-3'>
              <div className='mb-2 flex items-center gap-2'>
                <WalletIcon className='h-4 w-4 text-orange-600' />
                <span className='text-sm font-medium text-orange-800'>
                  Crear como borrador
                </span>
              </div>
              <div className='text-sm text-orange-700'>
                El producto se guardará como{' '}
                <span className='font-semibold'>borrador</span> sin costo.
                Podrás publicarlo después desde la tabla de productos cobrando
                la comisión de {comisionFormateada}.
              </div>
            </div>
          )}

          {/* Información del saldo actual - Solo mostrar para referencia */}
          {!loadingBilletera && billetera && (
            <div className='bg-muted mb-4 rounded-lg p-3'>
              <div className='flex items-center gap-2'>
                <WalletIcon className='text-muted-foreground h-4 w-4' />
                <span className='text-muted-foreground text-sm'>
                  Saldo actual:{' '}
                  <span className='text-foreground font-semibold'>
                    {saldoFormateado}
                  </span>
                </span>
              </div>
            </div>
          )}

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className='grid grid-cols-1 gap-6 pb-4 md:grid-cols-2'
            >
              {/* Columna 1 */}
              <div className='space-y-4'>
                <FormField
                  control={form.control}
                  name='nombre'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder={
                            'Nombre del producto\nPuedes usar saltos de línea'
                          }
                          rows={2}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='imagen_url'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Imagen del Producto</FormLabel>
                      <FormControl>
                        <div className='flex flex-col gap-2'>
                          <div className='relative'>
                            {/* Drop area */}
                            <div
                              onDragEnter={handleDragEnter}
                              onDragLeave={handleDragLeave}
                              onDragOver={handleDragOver}
                              onDrop={handleDrop}
                              data-dragging={isDragging || undefined}
                              className='border-input data-[dragging=true]:bg-accent/50 has-[input:focus]:border-ring has-[input:focus]:ring-ring/50 relative flex min-h-52 flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed p-4 transition-colors has-[input:focus]:ring-[3px]'
                            >
                              <input
                                {...getInputProps()}
                                className='sr-only'
                                aria-label='Upload image file'
                              />
                              {isUploadingImage ? (
                                <div className='flex flex-col items-center justify-center'>
                                  <LoaderIcon className='size-8 animate-spin' />
                                  <p className='mt-2 text-sm'>
                                    Subiendo imagen...
                                  </p>
                                </div>
                              ) : previewUrl ? (
                                <div className='absolute inset-0 flex items-center justify-center p-4'>
                                  <img
                                    src={previewUrl}
                                    alt={
                                      files[0]?.file?.name || 'Uploaded image'
                                    }
                                    className='mx-auto max-h-full rounded object-contain'
                                  />
                                </div>
                              ) : field.value ? (
                                <div className='absolute inset-0 flex items-center justify-center p-4'>
                                  <img
                                    src={getProxiedImageUrl(field.value)}
                                    alt='Imagen del producto'
                                    loading='lazy'
                                    decoding='async'
                                    className='mx-auto max-h-full rounded object-contain'
                                  />
                                </div>
                              ) : (
                                <div className='flex flex-col items-center justify-center px-4 py-3 text-center'>
                                  <div
                                    className='bg-background mb-2 flex size-11 shrink-0 items-center justify-center rounded-full border'
                                    aria-hidden='true'
                                  >
                                    <ImageIcon className='size-4 opacity-60' />
                                  </div>
                                  <p className='mb-1.5 text-sm font-medium'>
                                    Arrastre su imagen aquí
                                  </p>
                                  <p className='text-muted-foreground text-xs'>
                                    SVG, PNG, JPG o GIF (max. {maxSizeMB}MB)
                                  </p>
                                  <Button
                                    type='button'
                                    variant='outline'
                                    className='mt-4'
                                    onClick={openFileDialog}
                                  >
                                    <UploadIcon
                                      className='-ms-1 size-4 opacity-60'
                                      aria-hidden='true'
                                    />
                                    Seleccionar imagen
                                  </Button>
                                </div>
                              )}
                            </div>

                            {(previewUrl || field.value) && (
                              <div className='absolute top-4 right-4'>
                                <button
                                  type='button'
                                  className='focus-visible:border-ring focus-visible:ring-ring/50 z-50 flex size-8 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white transition-[color,box-shadow] outline-none hover:bg-black/80 focus-visible:ring-[3px]'
                                  onClick={() => {
                                    if (files[0]?.id) {
                                      removeFile(files[0].id)
                                    }
                                    field.onChange('')
                                  }}
                                  aria-label='Remove image'
                                >
                                  <XIcon
                                    className='size-4'
                                    aria-hidden='true'
                                  />
                                </button>
                              </div>
                            )}
                          </div>

                          {errors.length > 0 && (
                            <div
                              className='text-destructive flex items-center gap-1 text-xs'
                              role='alert'
                            >
                              <AlertCircleIcon className='size-3 shrink-0' />
                              <span>{errors[0]}</span>
                            </div>
                          )}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='categoria_id'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Categoría</FormLabel>
                      <Select
                        value={field.value ?? ''}
                        onValueChange={field.onChange}
                        disabled={loadingCategorias}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder='Selecciona una categoría' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categorias.map((cat: Categoria) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.nombre}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='disponibilidad'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Disponibilidad</FormLabel>
                      <Select
                        value={field.value ?? ''}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder='Selecciona disponibilidad' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value='en_stock'>En stock</SelectItem>
                          <SelectItem value='a_pedido'>A pedido</SelectItem>
                          <SelectItem value='activacion'>Activación</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='precio_vendedor'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Precio vendedor</FormLabel>
                      <FormControl>
                        <Input
                          type='text'
                          inputMode='decimal'
                          placeholder='0.00'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='precio_publico'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Precio público</FormLabel>
                      <FormControl>
                        <Input
                          type='text'
                          inputMode='decimal'
                          placeholder='0.00'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='precio_renovacion'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Precio renovación</FormLabel>
                      <FormControl>
                        <Input
                          type='text'
                          inputMode='decimal'
                          placeholder='0.00'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='tiempo_uso'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tiempo de uso (días)</FormLabel>
                      <FormControl>
                        <Input
                          type='text'
                          inputMode='numeric'
                          placeholder='30'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='duracion_cartel_dias'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duración del cartel</FormLabel>
                      <Select
                        value={String(field.value)}
                        onValueChange={(value) => field.onChange(Number(value))}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder='Selecciona duración' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value='15'>15 días</SelectItem>
                          <SelectItem value='30'>30 días</SelectItem>
                          <SelectItem value='180'>
                            6 meses (180 días)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Columna 2 */}
              <div className='space-y-4'>
                <FormField
                  control={form.control}
                  name='descripcion'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descripción corta</FormLabel>
                      <FormControl>
                        <Textarea placeholder='Descripción corta' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='descripcion_completa'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descripción completa</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder='Descripción completa'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='condiciones'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Condiciones de uso</FormLabel>
                      <FormControl>
                        <Textarea placeholder='Condiciones de uso' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='informacion'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Información de producto</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder='Información adicional'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='solicitud'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Detalle solicitud</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder='Detalle de solicitud'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Switches en la columna derecha para aprovechar el espacio */}
                <div className='space-y-4 pt-4'>
                  <h4 className='text-foreground text-sm font-medium'>
                    Configuración del Producto
                  </h4>
                  <div className='grid grid-cols-1 gap-4'>
                    <FormField
                      control={form.control}
                      name='renovable'
                      render={({ field }) => (
                        <FormItem className='flex flex-row items-center justify-between rounded-lg border p-3'>
                          <div className='space-y-0.5'>
                            <FormLabel className='text-sm font-medium'>
                              ¿Es renovable?
                            </FormLabel>
                            <div className='text-muted-foreground text-xs'>
                              El producto puede ser renovado
                            </div>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name='nuevo'
                      render={({ field }) => (
                        <FormItem className='flex flex-row items-center justify-between rounded-lg border p-3'>
                          <div className='space-y-0.5'>
                            <FormLabel className='text-sm font-medium'>
                              ¿Es nuevo?
                            </FormLabel>
                            <div className='text-muted-foreground text-xs'>
                              Marcar como producto nuevo
                            </div>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name='estado'
                      render={({ field }) => (
                        <FormItem className='flex flex-row items-center justify-between rounded-lg border p-3'>
                          <div className='space-y-0.5'>
                            <FormLabel className='text-sm font-medium'>
                              Estado de publicación
                            </FormLabel>
                            <div className='text-muted-foreground text-xs'>
                              Selecciona el estado del producto
                            </div>
                          </div>
                          <FormControl>
                            <Select
                              value={field.value ?? 'borrador'}
                              onValueChange={field.onChange}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder='Selecciona estado' />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value='borrador'>
                                  Borrador
                                </SelectItem>
                                <SelectItem value='publicado'>
                                  Publicado
                                </SelectItem>
                                <SelectItem value='pendiente'>
                                  Pendiente
                                </SelectItem>
                                <SelectItem value='oculto'>Oculto</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              {/* Campos adicionales que ocupan toda la fila */}
              <div className='space-y-4 md:col-span-2'>
                <h4 className='text-foreground text-sm font-medium'>
                  Configuración Avanzada
                </h4>
                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  <FormField
                    control={form.control}
                    name='deshabilitar_boton_comprar'
                    render={({ field }) => (
                      <FormItem className='flex flex-row items-center justify-between rounded-lg border p-3'>
                        <div className='space-y-0.5'>
                          <FormLabel className='text-sm font-medium'>
                            Deshabilitar botón comprar
                          </FormLabel>
                          <div className='text-muted-foreground text-xs'>
                            El botón de compra estará deshabilitado
                          </div>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='muestra_disponibilidad_stock'
                    render={({ field }) => (
                      <FormItem className='flex flex-row items-center justify-between rounded-lg border p-3'>
                        <div className='space-y-0.5'>
                          <FormLabel className='text-sm font-medium'>
                            Muestra disponibilidad stock
                          </FormLabel>
                          <div className='text-muted-foreground text-xs'>
                            Mostrar información de stock público
                          </div>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className='md:col-span-2'>
                <Button type='submit' disabled={isPending} className='w-full'>
                  {isPending
                    ? isEditing
                      ? 'Actualizando...'
                      : 'Guardando borrador...'
                    : isEditing
                      ? 'Actualizar producto'
                      : 'Guardar como borrador'}
                </Button>

                {/* Mensaje adicional para creación */}
                {!isEditing && (
                  <p className='text-muted-foreground mt-2 text-center text-xs'>
                    El producto se guardará sin costo. Podrás publicarlo después
                    cobrando {comisionFormateada}
                  </p>
                )}
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
