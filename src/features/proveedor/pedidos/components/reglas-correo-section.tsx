import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type {
  AccionReglaCorreo,
  ReglaCorreo,
  ReglaCorreoPayload,
} from '../data/types'
import { useGuardarReglasCorreo, useReglasCorreo } from '../queries'

const MAX_REGLAS = 50
const MIN_PATRON = 2
const MAX_PATRON = 100
// Caracteres de control: la base también los rechaza, esto solo evita el viaje.
// eslint-disable-next-line no-control-regex -- el rango son caracteres de control a propósito
const CARACTERES_CONTROL = /[\u0000-\u001F\u007F]/

const ACCIONES: { value: AccionReglaCorreo; label: string }[] = [
  { value: 'codigo', label: 'Entregar código' },
  { value: 'enlace', label: 'Entregar enlace' },
  { value: 'bloquear', label: 'Bloquear' },
]

const esAccionValida = (accion: string): accion is AccionReglaCorreo =>
  ACCIONES.some((opcion) => opcion.value === accion)

/** La base guarda `accion` como texto; un valor desconocido no entrega nada. */
const toPayload = (reglas: ReglaCorreo[]): ReglaCorreoPayload[] =>
  reglas.map((regla) => ({
    patron: regla.patron,
    accion: esAccionValida(regla.accion) ? regla.accion : 'bloquear',
  }))

const validarPatron = (patron: string): string | null => {
  const valor = patron.trim()
  if (valor.length < MIN_PATRON) {
    return `El patrón debe tener al menos ${MIN_PATRON} caracteres`
  }
  if (valor.length > MAX_PATRON) {
    return `El patrón no puede superar los ${MAX_PATRON} caracteres`
  }
  if (CARACTERES_CONTROL.test(valor)) {
    return 'El patrón no puede incluir caracteres de control'
  }
  return null
}

interface ReglasCorreoSectionProps {
  stockProductoId: number
  plataforma: string | null
  /**
   * `usuarios.id` del proveedor dueño de la cuenta (auth custom, sin JWT). Si
   * no coincide con la sesión no se carga ni se muestra el editor: la política
   * RLS solo deja leer las propias.
   */
  usuarioId: string | null
  /** Avisa de cambios sin guardar para confirmar antes de cambiar de plataforma. */
  onDirtyChange: (dirty: boolean) => void
}

/**
 * Reglas de correo de la plataforma: el asunto del correo se compara contra los
 * patrones en orden y la primera coincidencia gana. Un correo que no coincide
 * con ninguna regla se bloquea, así que una lista vacía no entrega nada.
 *
 * El guardado es un paso aparte del guardado IMAP y reemplaza el set completo
 * vía `guardar_reglas_correo`.
 */
export function ReglasCorreoSection({
  stockProductoId,
  plataforma,
  usuarioId,
  onDirtyChange,
}: ReglasCorreoSectionProps) {
  const habilitado = !!usuarioId && !!plataforma
  const {
    data: reglasGuardadas,
    isLoading,
    isError,
    error,
  } = useReglasCorreo(usuarioId, plataforma, habilitado)
  const guardar = useGuardarReglasCorreo()

  const [reglas, setReglas] = useState<ReglaCorreoPayload[]>([])
  const [errores, setErrores] = useState<(string | null)[]>([])
  const [sucio, setSucio] = useState(false)
  const [errorGuardado, setErrorGuardado] = useState<string | null>(null)
  const [guardadas, setGuardadas] = useState<number | null>(null)

  useEffect(() => {
    onDirtyChange(sucio)
  }, [sucio, onDirtyChange])

  // Al cambiar de plataforma (o después de guardar) se hidrata desde la base:
  // nunca se mezclan las reglas de dos plataformas.
  useEffect(() => {
    if (!habilitado || isLoading) return
    setReglas(toPayload(reglasGuardadas ?? []))
    setErrores([])
    setSucio(false)
    setErrorGuardado(null)
  }, [habilitado, isLoading, plataforma, reglasGuardadas])

  // El resultado del guardado (y su error) se limpia al cambiar de plataforma.
  useEffect(() => {
    setGuardadas(null)
    setErrorGuardado(null)
  }, [plataforma])

  if (!plataforma) return null

  if (!usuarioId) {
    return (
      <div className='space-y-2'>
        <Label>Reglas de correo</Label>
        <p className='text-muted-foreground text-xs'>
          Solo el proveedor dueño de esta cuenta puede ver y editar sus reglas
          de correo.
        </p>
      </div>
    )
  }

  const deshabilitado = guardar.isPending

  function agregarRegla() {
    if (reglas.length >= MAX_REGLAS) return
    setReglas([...reglas, { patron: '', accion: 'codigo' }])
    setErrores([...errores, null])
    setSucio(true)
  }

  function actualizarPatron(index: number, patron: string) {
    setReglas(
      reglas.map((regla, i) => (i === index ? { ...regla, patron } : regla))
    )
    setErrores(errores.map((item, i) => (i === index ? null : item)))
    setSucio(true)
  }

  function actualizarAccion(index: number, accion: AccionReglaCorreo) {
    setReglas(
      reglas.map((regla, i) => (i === index ? { ...regla, accion } : regla))
    )
    setSucio(true)
  }

  function moverRegla(index: number, delta: -1 | 1) {
    const destino = index + delta
    if (destino < 0 || destino >= reglas.length) return
    const siguiente = [...reglas]
    const [movida] = siguiente.splice(index, 1)
    siguiente.splice(destino, 0, movida)
    const erroresSiguientes = [...errores]
    const [errorMovido] = erroresSiguientes.splice(index, 1)
    erroresSiguientes.splice(destino, 0, errorMovido)
    setReglas(siguiente)
    setErrores(erroresSiguientes)
    setSucio(true)
  }

  function eliminarRegla(index: number) {
    setReglas(reglas.filter((_, i) => i !== index))
    setErrores(errores.filter((_, i) => i !== index))
    setSucio(true)
  }

  function onGuardar() {
    if (!usuarioId || !plataforma) return
    // Locales al closure: `usuarioId`/`plataforma` ya están acotados.
    const duenioId = usuarioId
    const plataformaActual = plataforma
    const nuevosErrores = reglas.map((regla) => validarPatron(regla.patron))
    setErrores(nuevosErrores)
    if (nuevosErrores.some((mensaje) => mensaje !== null)) {
      toast.error('Revisa los patrones marcados antes de guardar')
      return
    }

    setErrorGuardado(null)
    guardar.mutate(
      {
        usuarioId: duenioId,
        stockProductoId,
        plataforma: plataformaActual,
        // El trim se hace acá: la base recibe el patrón ya limpio.
        reglas: reglas.map((regla) => ({
          patron: regla.patron.trim(),
          accion: regla.accion,
        })),
      },
      {
        onSuccess: (count) => {
          setSucio(false)
          setGuardadas(count)
          if (count === 0) {
            toast.warning(
              'Sin reglas: esta plataforma no entregará ningún correo hasta que agregues una'
            )
            return
          }
          toast.success(
            count === 1 ? 'Se guardó 1 regla' : `Se guardaron ${count} reglas`
          )
        },
        onError: (mutationError) => {
          // Mensaje de la base tal cual; no se interpreta el código de error.
          setErrorGuardado(
            mutationError.message || 'No se pudieron guardar las reglas'
          )
        },
      }
    )
  }

  return (
    <div className='space-y-3'>
      <div className='flex items-center justify-between'>
        <Label>Reglas de correo</Label>
        <span className='text-muted-foreground text-xs'>
          {reglas.length}/{MAX_REGLAS}
        </span>
      </div>
      <p className='text-muted-foreground text-xs'>
        Se evalúan en orden: la primera regla que coincida con el asunto gana.
        Un correo que no coincide con ninguna regla se bloquea.
      </p>

      {isLoading ? (
        <div className='flex items-center justify-center py-4'>
          <Loader2 className='size-4 animate-spin' />
        </div>
      ) : isError ? (
        <p className='text-destructive text-sm'>
          No se pudieron cargar las reglas.{' '}
          {error instanceof Error ? error.message : ''}
        </p>
      ) : (
        <>
          {reglas.length === 0 && (
            <p className='text-sm'>
              Esta plataforma no tiene reglas. Mientras no agregues al menos
              una, no se entregará ningún correo de esta cuenta y la obtención
              de código no tendrá efecto.
            </p>
          )}

          <div className='space-y-2'>
            {reglas.map((regla, index) => (
              <div key={index} className='space-y-2 rounded-md border p-2'>
                <div className='flex items-start gap-2'>
                  <div className='flex-1 space-y-1'>
                    <Input
                      value={regla.patron}
                      onChange={(e) => actualizarPatron(index, e.target.value)}
                      placeholder='Texto del asunto, ej. código de verificación'
                      disabled={deshabilitado}
                      aria-invalid={!!errores[index]}
                      aria-label={`Patrón de la regla ${index + 1}`}
                    />
                    {errores[index] && (
                      <p className='text-destructive text-xs'>
                        {errores[index]}
                      </p>
                    )}
                  </div>
                  <div className='flex flex-col gap-1'>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      className='size-7'
                      onClick={() => moverRegla(index, -1)}
                      disabled={deshabilitado || index === 0}
                      aria-label='Subir regla'
                      title='Subir'
                    >
                      <ArrowUp className='size-4' />
                    </Button>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      className='size-7'
                      onClick={() => moverRegla(index, 1)}
                      disabled={deshabilitado || index === reglas.length - 1}
                      aria-label='Bajar regla'
                      title='Bajar'
                    >
                      <ArrowDown className='size-4' />
                    </Button>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      className='size-7'
                      onClick={() => eliminarRegla(index)}
                      disabled={deshabilitado}
                      aria-label='Eliminar regla'
                      title='Eliminar'
                    >
                      <Trash2 className='size-4' />
                    </Button>
                  </div>
                </div>
                <Select
                  value={regla.accion}
                  onValueChange={(value) => {
                    if (!esAccionValida(value)) return
                    actualizarAccion(index, value)
                  }}
                  disabled={deshabilitado}
                >
                  <SelectTrigger size='sm' className='w-full'>
                    <SelectValue placeholder='Selecciona una acción' />
                  </SelectTrigger>
                  <SelectContent>
                    {ACCIONES.map((accion) => (
                      <SelectItem key={accion.value} value={accion.value}>
                        {accion.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>

          <div className='flex items-center justify-between gap-2'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={agregarRegla}
              disabled={deshabilitado || reglas.length >= MAX_REGLAS}
            >
              <Plus className='size-4' />
              Agregar regla
            </Button>
            <Button
              type='button'
              size='sm'
              onClick={onGuardar}
              disabled={deshabilitado || !sucio}
            >
              {deshabilitado && <Loader2 className='size-4 animate-spin' />}
              {deshabilitado ? 'Guardando…' : 'Guardar reglas'}
            </Button>
          </div>

          {guardadas !== null && (
            <p className='text-muted-foreground text-xs'>
              {guardadas === 1
                ? 'La base confirmó 1 regla guardada.'
                : `La base confirmó ${guardadas} reglas guardadas.`}
            </p>
          )}
          {errorGuardado && (
            <p className='text-destructive text-sm'>{errorGuardado}</p>
          )}
        </>
      )}
    </div>
  )
}
