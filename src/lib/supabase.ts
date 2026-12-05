import { createClient } from '@supabase/supabase-js'
import { compressImageVariants } from '@/lib/image-compress'
import { getProxiedImageUrl } from '@/hooks/use-image-proxy'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL!
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY!

/** Los nombres son únicos (timestamp + random), así que se cachean 1 año. */
const CACHE_CONTROL = '31536000'

/**
 * Ruta de la miniatura: hermano del original, con sufijo `-thumb`.
 * `productos/u/1.webp` -> `productos/u/1-thumb.webp` (misma carpeta/profundidad).
 */
function getThumbPath(filePath: string): string {
  const slash = filePath.lastIndexOf('/')
  const directory = slash === -1 ? '' : filePath.slice(0, slash + 1)
  const name = slash === -1 ? filePath : filePath.slice(slash + 1)
  const dot = name.lastIndexOf('.')
  const base = dot > 0 ? name.slice(0, dot) : name
  const extension = dot > 0 ? name.slice(dot) : ''
  return `${directory}${base}-thumb${extension}`
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})

// Servicio para subir archivos a Supabase Storage
export class SupabaseStorageService {
  /**
   * Obtiene la URL optimizada de una imagen (con proxy de Netlify para reducir egreso de Supabase)
   */
  static getOptimizedImageUrl(imageUrl: string): string {
    return getProxiedImageUrl(imageUrl)
  }

  /**
   * Sube el original optimizado y su miniatura, y retorna la URL del original.
   */
  private static async uploadImage(params: {
    bucket: string
    directory: string
    file: File
    mediumMaxDimension?: number
  }): Promise<string> {
    const { medium, thumb } = await compressImageVariants(params.file, {
      mediumMaxDimension: params.mediumMaxDimension,
    })
    const extension = medium.name.split('.').pop() ?? 'webp'
    const baseName = `${Date.now()}-${Math.random().toString(36).substring(2)}`
    const mediumPath = `${params.directory}/${baseName}.${extension}`

    const { data, error } = await supabase.storage
      .from(params.bucket)
      .upload(mediumPath, medium, {
        cacheControl: CACHE_CONTROL,
        upsert: false,
      })

    if (error) {
      console.error('Error subiendo imagen:', error)
      throw new Error(`Error al subir imagen: ${error.message}`)
    }

    if (thumb) {
      const { error: thumbError } = await supabase.storage
        .from(params.bucket)
        .upload(getThumbPath(mediumPath), thumb, {
          cacheControl: CACHE_CONTROL,
          upsert: false,
        })

      // La miniatura es opcional: si falla, la imagen sigue sirviéndose.
      if (thumbError) {
        console.warn('No se pudo subir la miniatura:', thumbError.message)
      }
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(params.bucket).getPublicUrl(data.path)

    return publicUrl
  }

  private static async removeImage(
    bucket: string,
    filePath: string
  ): Promise<void> {
    const { error } = await supabase.storage.from(bucket).remove([filePath])
    if (error) throw new Error(`Error al eliminar imagen: ${error.message}`)

    // Best-effort: las imágenes antiguas no tienen miniatura.
    const { error: thumbError } = await supabase.storage
      .from(bucket)
      .remove([getThumbPath(filePath)])

    if (thumbError) {
      console.warn('No se pudo eliminar la miniatura:', thumbError.message)
    }
  }

  /**
   * Sube una imagen al bucket de productos y retorna la URL optimizada
   */
  static async uploadProductImage(file: File, userId: string): Promise<string> {
    return SupabaseStorageService.uploadImage({
      bucket: 'productos-images',
      directory: `productos/${userId}`,
      file,
    })
  }

  /**
   * Elimina una imagen del storage
   */
  static async deleteProductImage(imageUrl: string): Promise<void> {
    try {
      // Extraer el path de la URL
      const url = new URL(imageUrl)
      const pathMatch = url.pathname.match(
        /\/storage\/v1\/object\/public\/productos-images\/(.+)/
      )

      if (!pathMatch) {
        throw new Error('URL de imagen inválida')
      }

      const filePath = pathMatch[1]

      await SupabaseStorageService.removeImage('productos-images', filePath)
    } catch (error) {
      console.error('Error procesando eliminación de imagen:', error)
      // No lanzamos error para no bloquear operaciones si la eliminación falla
    }
  }

  /**
   * Sube una imagen al bucket de categorías
   */
  static async uploadCategoryImage(
    file: File,
    userId: string
  ): Promise<string> {
    return SupabaseStorageService.uploadImage({
      bucket: 'productos-images',
      directory: `categorias/${userId}`,
      file,
    })
  }

  /**
   * Sube una imagen al bucket de configuración (QR de recarga)
   */
  static async uploadConfiguracionImage(file: File): Promise<string> {
    // Sin compresión: se usa para códigos QR y el WebP con pérdida arruina el
    // escaneo.
    const fileExtension = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExtension}`
    const filePath = `recargas/${fileName}`

    const { data, error } = await supabase.storage
      .from('configuracion')
      .upload(filePath, file, {
        cacheControl: CACHE_CONTROL,
        upsert: false,
      })

    if (error) {
      console.error('Error subiendo imagen:', error)
      throw new Error(`Error al subir imagen: ${error.message}`)
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from('configuracion').getPublicUrl(data.path)

    return publicUrl
  }

  /**
   * Elimina una imagen del storage de configuración
   */
  static async deleteConfiguracionImage(imageUrl: string): Promise<void> {
    try {
      const url = new URL(imageUrl)
      const pathMatch = url.pathname.match(
        /\/storage\/v1\/object\/public\/configuracion\/(.+)/
      )

      if (!pathMatch) {
        throw new Error('URL de imagen inválida')
      }

      const filePath = pathMatch[1]

      const { error } = await supabase.storage
        .from('configuracion')
        .remove([filePath])

      if (error) {
        console.error('Error eliminando imagen:', error)
      }
    } catch (error) {
      console.error('Error procesando eliminación de imagen:', error)
    }
  }

  /**
   * Elimina una imagen de categoría del storage
   */
  static async deleteCategoryImage(imageUrl: string): Promise<void> {
    try {
      // Extraer el path de la URL
      const url = new URL(imageUrl)
      const pathMatch = url.pathname.match(
        /\/storage\/v1\/object\/public\/productos-images\/(.+)/
      )

      if (!pathMatch) {
        throw new Error('URL de imagen inválida')
      }

      const filePath = pathMatch[1]

      await SupabaseStorageService.removeImage('productos-images', filePath)
    } catch (error) {
      console.error('Error procesando eliminación de imagen:', error)
      // No lanzamos error para no bloquear operaciones si la eliminación falla
    }
  }

  /**
   * Sube una imagen al bucket de banners y retorna la URL pública
   */
  static async uploadBannerImage(file: File): Promise<string> {
    return SupabaseStorageService.uploadImage({
      bucket: 'banners',
      directory: 'banners',
      file,
      mediumMaxDimension: 1280,
    })
  }

  /**
   * Elimina una imagen del bucket de banners
   */
  static async deleteBannerImage(imageUrl: string): Promise<void> {
    try {
      const url = new URL(imageUrl)
      const pathMatch = url.pathname.match(
        /\/storage\/v1\/object\/public\/banners\/(.+)/
      )

      if (!pathMatch) {
        throw new Error('URL de imagen inválida')
      }

      const filePath = pathMatch[1]

      await SupabaseStorageService.removeImage('banners', filePath)
    } catch (error) {
      console.error('Error procesando eliminación de banner:', error)
    }
  }
}
