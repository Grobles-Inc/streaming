import { DEFAULT_CONVERSION } from '@/lib/conversion'
import {
  asBinanceInfo,
  asYapeInfo,
  binanceInfoToJson,
  yapeInfoToJson,
} from '@/lib/recarga-info'
import { supabase } from '@/lib/supabase'
import type {
  ConfiguracionRow,
  MappedConfiguracion,
  HistorialConfiguracion,
} from '../data/types'

export class ConfiguracionService {
  /**
   * Obtiene la configuración más reciente del sistema
   */
  static async getLatestConfiguracion(): Promise<MappedConfiguracion | null> {
    const { data, error } = await supabase
      .from('configuracion')
      .select(
        'banner_images_urls, binance_info, comision, comision_publicacion_producto, conversion, email_soporte, id, mantenimiento, promotions_images, redirect_landing_url, register_link, registro_requiere_aprobacion, signup_mode, updated_at, yape_info'
      )
      // Mismo criterio que getLatestConversion: una fila sin updated_at no
      // debe ganar como "la más reciente".
      .order('updated_at', { ascending: false, nullsFirst: false })
      .order('id', { ascending: false })
      .limit(1)
      .single()

    if (error) {
      console.error('Error fetching latest configuration:', error)
      return null
    }

    return this.mapConfiguracionRow(data)
  }

  /**
   * Obtiene el historial completo de configuraciones
   */
  static async getHistorialConfiguracion(): Promise<HistorialConfiguracion[]> {
    const { data, error } = await supabase
      .from('configuracion')
      .select(
        'banner_images_urls, binance_info, comision, comision_publicacion_producto, conversion, email_soporte, id, mantenimiento, promotions_images, redirect_landing_url, register_link, registro_requiere_aprobacion, signup_mode, updated_at, yape_info'
      )
      .order('updated_at', { ascending: false })

    if (error) {
      console.error('Error fetching configuration history:', error)
      return []
    }

    return data.map((row) => {
      const mapped = this.mapConfiguracionRow(row)
      return { ...mapped, fechaCambio: mapped.updatedAt }
    })
  }

  /**
   * Guarda una nueva configuración (crea una nueva fila para mantener historial)
   */
  static async saveConfiguracion(
    config: Omit<MappedConfiguracion, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<MappedConfiguracion | null> {
    const { data, error } = await supabase
      .from('configuracion')
      .insert({
        mantenimiento: config.mantenimiento,
        email_soporte: config.email_soporte,
        comision: config.comision,
        conversion: config.conversion,
        comision_publicacion_producto: config.comision_publicacion_producto,
        banner_images_urls: config.banner_images_urls ?? null,
        yape_info: config.yape_info ? yapeInfoToJson(config.yape_info) : null,
        binance_info: config.binance_info
          ? binanceInfoToJson(config.binance_info)
          : null,
        redirect_landing_url: config.redirect_landing_url ?? null,
        promotions_images: config.promotions_images ?? null,
      })
      .select()
      .single()

    if (error) {
      console.error('Error saving configuration:', error)
      throw new Error('Error al guardar la configuración')
    }

    return this.mapConfiguracionRow(data)
  }

  /**
   * Obtiene una configuración específica por ID (para restaurar del historial)
   */
  static async getConfiguracionById(
    id: number
  ): Promise<MappedConfiguracion | null> {
    const { data, error } = await supabase
      .from('configuracion')
      .select(
        'banner_images_urls, binance_info, comision, comision_publicacion_producto, conversion, email_soporte, id, mantenimiento, promotions_images, redirect_landing_url, register_link, registro_requiere_aprobacion, signup_mode, updated_at, yape_info'
      )
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching configuration by ID:', error)
      return null
    }

    return this.mapConfiguracionRow(data)
  }

  /**
   * Restaura una configuración del historial (crea una nueva fila con los valores anteriores)
   */
  static async restaurarConfiguracion(
    id: number
  ): Promise<MappedConfiguracion | null> {
    const configAnterior = await this.getConfiguracionById(id)

    if (!configAnterior) {
      throw new Error('Configuración no encontrada')
    }

    return this.saveConfiguracion({
      mantenimiento: configAnterior.mantenimiento,
      email_soporte: configAnterior.email_soporte,
      comision: configAnterior.comision,
      conversion: configAnterior.conversion,
      comision_publicacion_producto:
        configAnterior.comision_publicacion_producto,
      yape_info: configAnterior.yape_info,
      binance_info: configAnterior.binance_info,
      banner_images_urls: configAnterior.banner_images_urls,
      redirect_landing_url: configAnterior.redirect_landing_url,
      promotions_images: configAnterior.promotions_images,
    })
  }

  /**
   * Mapea una fila de la base de datos a la estructura de configuración
   */
  private static mapConfiguracionRow(
    row: ConfiguracionRow
  ): MappedConfiguracion {
    // `updated_at` es la única fecha de la tabla y es nullable en la BD.
    const updatedAt = row.updated_at ? new Date(row.updated_at) : new Date()
    return {
      id: row.id,
      mantenimiento: row.mantenimiento ?? false,
      email_soporte: row.email_soporte,
      comision: row.comision ?? 0,
      conversion: row.conversion ?? DEFAULT_CONVERSION,
      comision_publicacion_producto: row.comision_publicacion_producto,
      banner_images_urls: Array.isArray(row.banner_images_urls)
        ? (row.banner_images_urls as string[])
        : null,
      yape_info: row.yape_info ? asYapeInfo(row.yape_info) : null,
      binance_info: row.binance_info ? asBinanceInfo(row.binance_info) : null,
      redirect_landing_url: row.redirect_landing_url ?? null,
      promotions_images: Array.isArray(row.promotions_images)
        ? (row.promotions_images as string[])
        : null,
      createdAt: updatedAt, // Usamos updated_at como fecha de creación
      updatedAt,
    }
  }

  /**
   * Obtiene configuración por defecto si no existe ninguna
   */
  static getDefaultConfiguracion(): MappedConfiguracion {
    return {
      id: 0,
      mantenimiento: false,
      email_soporte: 'soporte@streaming.com',
      comision: 10,
      conversion: DEFAULT_CONVERSION,
      comision_publicacion_producto: 1.35,
      banner_images_urls: null,
      yape_info: null,
      binance_info: null,
      redirect_landing_url: null,
      promotions_images: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  }
}
