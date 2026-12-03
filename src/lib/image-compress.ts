/**
 * Compresión de imágenes en el cliente antes de subirlas a Storage.
 *
 * Genera dos variantes WebP:
 * - `medium`: la imagen que se guarda como URL principal (detalle).
 * - `thumb`: una miniatura para listados y tarjetas.
 *
 * Reduce los bytes almacenados y, por lo tanto, el egreso de Supabase en cada
 * lectura en frío (la CDN solo absorbe las lecturas repetidas).
 *
 * Todo es best-effort: si algo falla se devuelve el archivo original, nunca se
 * bloquea la subida.
 */

/** Lado mayor por defecto de la variante `medium`. */
const DEFAULT_MEDIUM_DIMENSION = 800

/** Lado mayor de la miniatura usada en listados. */
const THUMB_DIMENSION = 400

/** Calidad del encoder WebP (0-1). */
const DEFAULT_QUALITY = 0.78

/** Archivos por debajo de este tamaño no se re-encodan si ya tienen el tamaño. */
const MIN_SIZE_TO_PROCESS = 150 * 1024

/** Tipos que no deben re-encodarse (animación o transparencia vectorial). */
const SKIPPED_TYPES = ['image/gif', 'image/svg+xml']

export interface ImageVariantOptions {
  /** Lado mayor de la variante `medium`. */
  mediumMaxDimension?: number
  /** Calidad del encoder WebP (0-1). */
  quality?: number
}

export interface ImageVariants {
  /** Variante principal que se guarda como URL de la imagen. */
  medium: File
  /** Miniatura para listados, o `null` si no aporta. */
  thumb: File | null
}

function replaceExtension(name: string, extension: string): string {
  const dot = name.lastIndexOf('.')
  const base = dot > 0 ? name.slice(0, dot) : name
  return `${base}.${extension}`
}

function toBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality)
  })
}

async function renderVariant(
  bitmap: ImageBitmap,
  file: File,
  maxDimension: number,
  quality: number,
): Promise<File> {
  const { width, height } = bitmap
  const maxSide = Math.max(width, height)
  const scale = Math.min(1, maxDimension / maxSide)

  // Ya tiene el tamaño objetivo: solo se re-encoda si el formato no es WebP.
  if (scale === 1) {
    if (file.type === 'image/webp' || file.size < MIN_SIZE_TO_PROCESS) {
      return file
    }
  }

  const targetWidth = Math.round(width * scale)
  const targetHeight = Math.round(height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = targetWidth
  canvas.height = targetHeight

  const context = canvas.getContext('2d')
  if (!context) return file

  context.drawImage(bitmap, 0, 0, targetWidth, targetHeight)

  const blob = await toBlob(canvas, 'image/webp', quality)

  // Navegadores sin soporte WebP devuelven el blob en otro formato.
  if (!blob || blob.type !== 'image/webp') return file
  if (blob.size >= file.size) return file

  return new File([blob], replaceExtension(file.name, 'webp'), {
    type: 'image/webp',
  })
}

/**
 * Devuelve un `medium` y un `thumb` listos para subir. El `medium` se reescala
 * a `mediumMaxDimension` y el `thumb` a 400 px, ambos re-encodados a WebP
 * cuando el navegador lo soporta y el resultado es más pequeño.
 */
export async function compressImageVariants(
  file: File,
  options: ImageVariantOptions = {},
): Promise<ImageVariants> {
  if (!file.type.startsWith('image/')) return { medium: file, thumb: null }
  if (SKIPPED_TYPES.includes(file.type)) return { medium: file, thumb: null }

  let bitmap: ImageBitmap | null = null

  try {
    const mediumMaxDimension =
      options.mediumMaxDimension ?? DEFAULT_MEDIUM_DIMENSION
    const quality = options.quality ?? DEFAULT_QUALITY

    bitmap = await createImageBitmap(file)
    const decoded = bitmap
    const maxSide = Math.max(decoded.width, decoded.height)

    const medium = await renderVariant(
      decoded,
      file,
      mediumMaxDimension,
      quality,
    )

    const thumbCandidate =
      maxSide > THUMB_DIMENSION
        ? await renderVariant(decoded, file, THUMB_DIMENSION, quality)
        : file

    return {
      medium,
      thumb: thumbCandidate === file ? null : thumbCandidate,
    }
  } catch (error) {
    console.warn('No se pudo comprimir la imagen, se sube el original:', error)
    return { medium: file, thumb: null }
  } finally {
    bitmap?.close()
  }
}
