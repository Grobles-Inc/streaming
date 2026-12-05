import { useState, useEffect, type ChangeEvent } from 'react'
import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import YapeQRImage from '@/assets/YapeQR.jpg'
import { DEFAULT_CONVERSION } from '@/lib/conversion'
import { DEFAULT_BINANCE_INFO, DEFAULT_YAPE_INFO } from '@/lib/recarga-info'
import { SupabaseStorageService } from '@/lib/supabase'
import { getProxiedImageUrl } from '@/hooks/use-image-proxy'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Main } from '@/components/layout/main'
import { PurgaContableCard } from './components/purga-contable-card'
import { SignupSettingsCard } from './components/signup-settings-card'
import { useConfiguracion } from './hooks/use-configuracion'

const REDIRECT_LANDING_OPTIONS = [
  { value: '/', label: 'Landing' },
  { value: '/sign-in', label: 'Inicio Sesión' },
] as const

export default function ConfiguracionSistemaPage() {
  const { configuracion, loading, saving, error, saveConfiguracion } =
    useConfiguracion()

  // Estados locales para el formulario
  const [mantenimiento, setMantenimiento] = useState(false)
  const [emailSoporte, setEmailSoporte] = useState('')
  const [comision, setComision] = useState(10)
  const [conversion, setConversion] = useState(DEFAULT_CONVERSION)
  const [comisionPublicacion, setComisionPublicacion] = useState(1.35)

  // Estado para información de recarga (Yape / Binance)
  const [commPhone, setCommPhone] = useState(DEFAULT_YAPE_INFO.comm_phone ?? '')
  const [qrUrl, setQrUrl] = useState<string>('')
  const [yapeNumber, setYapeNumber] = useState(
    DEFAULT_YAPE_INFO.yape_number ?? ''
  )
  const [yapeName, setYapeName] = useState(DEFAULT_YAPE_INFO.yape_name ?? '')
  const [binanceId, setBinanceId] = useState(
    DEFAULT_BINANCE_INFO.binance_id ?? ''
  )
  const [binanceName, setBinanceName] = useState(
    DEFAULT_BINANCE_INFO.binance_name ?? ''
  )
  const [usdtRate, setUsdtRate] = useState(
    String(DEFAULT_BINANCE_INFO.usdt_rate ?? 3.2)
  )
  const [binanceQrUrl, setBinanceQrUrl] = useState<string>('')
  const [uploadingQr, setUploadingQr] = useState(false)
  const [uploadingBinanceQr, setUploadingBinanceQr] = useState(false)
  const [bannerImages, setBannerImages] = useState<string[]>([])
  const [uploadingBanner, setUploadingBanner] = useState(false)
  const [redirectLandingUrl, setRedirectLandingUrl] = useState('')
  const [promotionsImages, setPromotionsImages] = useState<string[]>([])
  const [uploadingPromotions, setUploadingPromotions] = useState(false)

  // Rutas antiguas guardadas a mano que no están en las opciones
  const legacyRedirectLandingUrl =
    redirectLandingUrl &&
    !REDIRECT_LANDING_OPTIONS.some((o) => o.value === redirectLandingUrl)
      ? redirectLandingUrl
      : null

  // Sincronizar estado local con la configuración cargada
  useEffect(() => {
    if (configuracion) {
      setMantenimiento(configuracion.mantenimiento)
      setEmailSoporte(configuracion.email_soporte || '')
      setComision(configuracion.comision)
      setConversion(configuracion.conversion)
      setComisionPublicacion(configuracion.comision_publicacion_producto)

      const yape = configuracion.yape_info
      setCommPhone(yape?.comm_phone ?? DEFAULT_YAPE_INFO.comm_phone ?? '')
      setQrUrl(yape?.qr_url ?? '')
      setYapeNumber(yape?.yape_number ?? DEFAULT_YAPE_INFO.yape_number ?? '')
      setYapeName(yape?.yape_name ?? DEFAULT_YAPE_INFO.yape_name ?? '')

      const binance = configuracion.binance_info
      setBinanceId(binance?.binance_id ?? DEFAULT_BINANCE_INFO.binance_id ?? '')
      setBinanceName(
        binance?.binance_name ?? DEFAULT_BINANCE_INFO.binance_name ?? ''
      )
      setUsdtRate(
        String(binance?.usdt_rate ?? DEFAULT_BINANCE_INFO.usdt_rate ?? 3.2)
      )
      setBinanceQrUrl(binance?.qr_url ?? '')

      setBannerImages(configuracion.banner_images_urls ?? [])
      setRedirectLandingUrl(configuracion.redirect_landing_url ?? '')
      setPromotionsImages(configuracion.promotions_images ?? [])
    }
  }, [configuracion])

  const handleQrUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setUploadingQr(true)
      // Limpieza automática del QR anterior (si existía en el bucket de configuración)
      if (qrUrl) {
        await SupabaseStorageService.deleteConfiguracionImage(qrUrl)
      }
      const url = await SupabaseStorageService.uploadConfiguracionImage(file)
      setQrUrl(url)
      toast.success('QR subido correctamente')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al subir el QR')
    } finally {
      setUploadingQr(false)
      e.target.value = ''
    }
  }

  const handleBinanceQrUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setUploadingBinanceQr(true)
      // Limpieza automática del QR anterior (si existía en el bucket de configuración)
      if (binanceQrUrl) {
        await SupabaseStorageService.deleteConfiguracionImage(binanceQrUrl)
      }
      const url = await SupabaseStorageService.uploadConfiguracionImage(file)
      setBinanceQrUrl(url)
      toast.success('QR de Binance subido correctamente')
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Error al subir el QR de Binance'
      )
    } finally {
      setUploadingBinanceQr(false)
      e.target.value = ''
    }
  }

  const handleBannerUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    try {
      setUploadingBanner(true)
      const urls: string[] = []
      for (const file of files) {
        const url = await SupabaseStorageService.uploadBannerImage(file)
        urls.push(url)
      }
      setBannerImages((prev) => [...prev, ...urls])
      toast.success('Banner(s) subido(s) correctamente')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al subir banner')
    } finally {
      setUploadingBanner(false)
      e.target.value = ''
    }
  }

  const handleBannerDelete = async (url: string) => {
    try {
      await SupabaseStorageService.deleteBannerImage(url)
      setBannerImages((prev) => prev.filter((u) => u !== url))
      toast.success('Banner eliminado')
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Error al eliminar banner'
      )
    }
  }

  const handlePromotionsUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    try {
      setUploadingPromotions(true)
      const urls: string[] = []
      for (const file of files) {
        const url = await SupabaseStorageService.uploadBannerImage(file)
        urls.push(url)
      }
      setPromotionsImages((prev) => [...prev, ...urls])
      toast.success('Promoción(es) subida(s) correctamente')
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Error al subir promoción'
      )
    } finally {
      setUploadingPromotions(false)
      e.target.value = ''
    }
  }

  const handlePromotionsDelete = async (url: string) => {
    try {
      await SupabaseStorageService.deleteBannerImage(url)
      setPromotionsImages((prev) => prev.filter((u) => u !== url))
      toast.success('Promoción eliminada')
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Error al eliminar promoción'
      )
    }
  }

  // Manejar guardado de configuración
  const handleSaveAll = async () => {
    const success = await saveConfiguracion({
      mantenimiento: mantenimiento,
      email_soporte: emailSoporte,
      comision: comision,
      conversion: conversion,
      comision_publicacion_producto: comisionPublicacion,
      yape_info: {
        qr_url: qrUrl || null,
        yape_number: yapeNumber || null,
        yape_name: yapeName || null,
        comm_phone: commPhone || null,
      },
      binance_info: {
        qr_url: binanceQrUrl || null,
        binance_id: binanceId || null,
        binance_name: binanceName || null,
        usdt_rate: Number(usdtRate) || DEFAULT_BINANCE_INFO.usdt_rate,
      },
      banner_images_urls: bannerImages.length ? bannerImages : null,
      redirect_landing_url: redirectLandingUrl.trim() || null,
      promotions_images: promotionsImages.length ? promotionsImages : null,
    })

    if (success) {
      toast.success('Configuración guardada correctamente')
    } else {
      toast.error('Error al guardar la configuración')
    }
  }

  // Verificar si hay cambios pendientes
  const currentYape = configuracion?.yape_info
  const currentBinance = configuracion?.binance_info

  const hasChanges =
    configuracion &&
    (mantenimiento !== configuracion.mantenimiento ||
      emailSoporte !== (configuracion.email_soporte || '') ||
      comision !== configuracion.comision ||
      conversion !== configuracion.conversion ||
      comisionPublicacion !== configuracion.comision_publicacion_producto ||
      commPhone !==
        (currentYape?.comm_phone ?? DEFAULT_YAPE_INFO.comm_phone ?? '') ||
      qrUrl !== (currentYape?.qr_url ?? '') ||
      yapeNumber !==
        (currentYape?.yape_number ?? DEFAULT_YAPE_INFO.yape_number ?? '') ||
      yapeName !==
        (currentYape?.yape_name ?? DEFAULT_YAPE_INFO.yape_name ?? '') ||
      binanceId !==
        (currentBinance?.binance_id ?? DEFAULT_BINANCE_INFO.binance_id ?? '') ||
      binanceName !==
        (currentBinance?.binance_name ??
          DEFAULT_BINANCE_INFO.binance_name ??
          '') ||
      usdtRate !==
        String(
          currentBinance?.usdt_rate ?? DEFAULT_BINANCE_INFO.usdt_rate ?? 3.2
        ) ||
      binanceQrUrl !== (currentBinance?.qr_url ?? '') ||
      JSON.stringify(bannerImages) !==
        JSON.stringify(configuracion.banner_images_urls ?? []) ||
      redirectLandingUrl !== (configuracion.redirect_landing_url ?? '') ||
      JSON.stringify(promotionsImages) !==
        JSON.stringify(configuracion.promotions_images ?? []))

  if (loading) {
    return (
      <Main>
        <div className='mb-2 flex flex-wrap items-center justify-between space-y-2'>
          <div>
            <Skeleton className='h-8 w-64' />
            <Skeleton className='mt-2 h-4 w-96' />
          </div>
        </div>
        <div className='grid gap-6 md:grid-cols-2'>
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className='h-6 w-32' />
                <Skeleton className='h-4 w-48' />
              </CardHeader>
              <CardContent>
                <Skeleton className='mb-4 h-10 w-full' />
                <Skeleton className='h-9 w-20' />
              </CardContent>
            </Card>
          ))}
        </div>
      </Main>
    )
  }

  return (
    <Main>
      <div className='mb-2 flex flex-wrap items-center justify-between space-y-2'>
        <div>
          <h2 className='text-2xl font-bold tracking-tight'>
            Gestión de Configuración del Sistema
          </h2>
          <p className='text-muted-foreground'>
            Administra la configuración general del sistema y comisiones.
          </p>
          {error && <p className='text-destructive mt-1 text-sm'>{error}</p>}
        </div>
        <div className='flex items-center gap-2'>
          <Button
            onClick={handleSaveAll}
            disabled={saving || !hasChanges}
            size='sm'
          >
            {saving ? 'Guardando...' : 'Guardar Cambios'}
          </Button>
        </div>
      </div>

      <div className='grid gap-6 pt-10 md:grid-cols-2 lg:grid-cols-2'>
        {/* Registro de usuarios */}
        <SignupSettingsCard />

        {/* Email de soporte */}
        <Card>
          <CardHeader>
            <CardTitle>Email de Soporte</CardTitle>
            <CardDescription>
              Correo electrónico visible para consultas y soporte.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Input
              value={emailSoporte}
              onChange={(e) => setEmailSoporte(e.target.value)}
              placeholder='soporte@streaming.com'
              type='email'
              disabled={saving}
            />
            <Button
              className='mt-4'
              onClick={handleSaveAll}
              disabled={saving || !hasChanges}
              size='sm'
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </Button>
          </CardContent>
        </Card>

        {/* Comisión global */}
        <Card>
          <CardHeader>
            <CardTitle>Comisión Global (%)</CardTitle>
            <CardDescription>
              Porcentaje de comisión aplicado a los retiros de los usuarios.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='flex items-center gap-4'>
              <Input
                type='text'
                inputMode='decimal'
                value={comision}
                onChange={(e) => {
                  const raw = e.target.value
                  if (raw === '' || !Number.isNaN(Number(raw)))
                    setComision(raw === '' ? 0 : Number(raw))
                }}
                className='w-32'
                disabled={saving}
              />
              <span className='text-muted-foreground text-sm'>%</span>
            </div>
            <Button
              className='mt-4'
              onClick={handleSaveAll}
              disabled={saving || !hasChanges}
              size='sm'
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Fila adicional para conversión y comisión publicación */}
      <div className='mt-6 grid gap-6 md:grid-cols-1 lg:grid-cols-2'>
        {/* Tasa de conversión */}
        <Card>
          <CardHeader>
            <CardTitle>Tasa de Conversión</CardTitle>
            <CardDescription>
              Factor de conversión usado en cálculos del sistema.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='flex items-center gap-4'>
              <Input
                type='text'
                inputMode='decimal'
                value={conversion}
                onChange={(e) => {
                  const raw = e.target.value
                  if (raw === '' || !Number.isNaN(Number(raw)))
                    setConversion(raw === '' ? 0 : Number(raw))
                }}
                className='w-32'
                disabled={saving}
              />
              <span className='text-muted-foreground text-sm'>factor</span>
            </div>
            <Button
              className='mt-4'
              onClick={handleSaveAll}
              disabled={saving || !hasChanges}
              size='sm'
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </Button>
          </CardContent>
        </Card>

        {/* Comisión de publicación */}
        <Card>
          <CardHeader>
            <CardTitle>Comisión Publicación Producto</CardTitle>
            <CardDescription>
              Costo base por 30 días para proveedores sin configuración propia.
              El cobro se escala según la duración del cartel.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='flex items-center gap-4'>
              <Input
                type='text'
                inputMode='decimal'
                value={comisionPublicacion}
                onChange={(e) => {
                  const raw = e.target.value
                  if (raw === '' || !Number.isNaN(Number(raw)))
                    setComisionPublicacion(raw === '' ? 0 : Number(raw))
                }}
                className='w-32'
                disabled={saving}
              />
              <span className='text-muted-foreground text-sm'>COP</span>
            </div>
            <Button
              className='mt-4'
              onClick={handleSaveAll}
              disabled={saving || !hasChanges}
              size='sm'
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Información de recarga (Yape / Binance) */}
      <div className='mt-6 grid gap-6 md:grid-cols-2'>
        <Card>
          <CardHeader>
            <CardTitle>Información de Recarga - Yape</CardTitle>
            <CardDescription>
              QR, número de Yape y teléfono de comunicación visibles en el
              dialog de recarga.
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='space-y-2'>
              <label className='text-sm font-medium'>
                Número de comunicación (WhatsApp)
              </label>
              <Input
                value={commPhone}
                onChange={(e) => setCommPhone(e.target.value)}
                placeholder='51913190401'
                disabled={saving}
              />
            </div>
            <div className='space-y-2'>
              <label className='text-sm font-medium'>Número de Yape</label>
              <Input
                value={yapeNumber}
                onChange={(e) => setYapeNumber(e.target.value)}
                placeholder='+51 913 190 401'
                disabled={saving}
              />
            </div>
            <div className='space-y-2'>
              <label className='text-sm font-medium'>
                Nombre del titular (Yape)
              </label>
              <Input
                value={yapeName}
                onChange={(e) => setYapeName(e.target.value)}
                placeholder='Juan Laura P.'
                disabled={saving}
              />
            </div>
            <div className='space-y-2'>
              <label className='text-sm font-medium'>QR de Yape</label>
              {qrUrl && (
                <img
                  src={getProxiedImageUrl(qrUrl)}
                  alt='QR Yape'
                  loading='lazy'
                  decoding='async'
                  className='h-40 w-40 rounded border object-contain'
                />
              )}
              {!qrUrl && (
                <img
                  src={YapeQRImage}
                  alt='QR Yape por defecto'
                  className='h-40 w-40 rounded border object-contain opacity-70'
                />
              )}
              <Input
                type='file'
                accept='image/*'
                onChange={handleQrUpload}
                disabled={saving || uploadingQr}
              />
              {uploadingQr && (
                <p className='text-muted-foreground text-xs'>Subiendo QR...</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Información de Recarga - Binance</CardTitle>
            <CardDescription>
              Datos de la cuenta Binance y QR mostrados en el dialog de recarga.
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='space-y-2'>
              <label className='text-sm font-medium'>ID de Binance</label>
              <Input
                value={binanceId}
                onChange={(e) => setBinanceId(e.target.value)}
                placeholder='1096171177'
                disabled={saving}
              />
            </div>
            <div className='space-y-2'>
              <label className='text-sm font-medium'>
                Nombre del titular (Binance)
              </label>
              <Input
                value={binanceName}
                onChange={(e) => setBinanceName(e.target.value)}
                placeholder='Melvy L.'
                disabled={saving}
              />
            </div>
            <div className='space-y-2'>
              <label className='text-sm font-medium'>
                Tasa (1 USDT en soles)
              </label>
              <Input
                type='text'
                inputMode='decimal'
                value={usdtRate}
                onChange={(e) => setUsdtRate(e.target.value)}
                disabled={saving}
              />
            </div>
            <div className='space-y-2'>
              <label className='text-sm font-medium'>QR de Binance</label>
              {binanceQrUrl && (
                <img
                  src={getProxiedImageUrl(binanceQrUrl)}
                  alt='QR Binance'
                  loading='lazy'
                  decoding='async'
                  className='h-40 w-40 rounded border object-contain'
                />
              )}
              {!binanceQrUrl && (
                <p className='text-muted-foreground text-xs'>
                  Sin QR configurado
                </p>
              )}
              <Input
                type='file'
                accept='image/*'
                onChange={handleBinanceQrUpload}
                disabled={saving || uploadingBinanceQr}
              />
              {uploadingBinanceQr && (
                <p className='text-muted-foreground text-xs'>Subiendo QR...</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Banners */}
      <div className='mt-6 grid gap-6 md:grid-cols-1'>
        <Card>
          <CardHeader>
            <CardTitle>Banners</CardTitle>
            <CardDescription>
              Imágenes del carrusel mostrado en la landing.
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-2 gap-4 md:grid-cols-4'>
              {bannerImages.map((url) => (
                <div
                  key={url}
                  className='relative overflow-hidden rounded border'
                >
                  <img
                    src={getProxiedImageUrl(url)}
                    alt='Banner'
                    loading='lazy'
                    decoding='async'
                    className='h-32 w-full object-contain'
                  />
                  <Button
                    type='button'
                    variant='destructive'
                    size='sm'
                    className='absolute top-1 right-1'
                    onClick={() => handleBannerDelete(url)}
                    disabled={saving || uploadingBanner}
                  >
                    <Trash2 className='h-4 w-4' />
                  </Button>
                </div>
              ))}
            </div>
            <div className='space-y-2'>
              <Input
                type='file'
                accept='image/*'
                multiple
                onChange={handleBannerUpload}
                disabled={saving || uploadingBanner}
              />
              {uploadingBanner && (
                <p className='text-muted-foreground text-xs'>
                  Subiendo banner(s)...
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Redirección de landing */}
      <div className='mt-6 grid gap-6 md:grid-cols-1'>
        <Card>
          <CardHeader>
            <CardTitle>Redirección de Landing</CardTitle>
            <CardDescription>
              Ruta a la que se redirige a los usuarios al entrar (por ejemplo /
              o /sign-in).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Select
              value={redirectLandingUrl}
              onValueChange={setRedirectLandingUrl}
              disabled={saving}
            >
              <SelectTrigger className='w-full md:w-64'>
                <SelectValue placeholder='Selecciona una ruta' />
              </SelectTrigger>
              <SelectContent>
                {REDIRECT_LANDING_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label} ({option.value})
                  </SelectItem>
                ))}
                {legacyRedirectLandingUrl && (
                  <SelectItem value={legacyRedirectLandingUrl}>
                    {legacyRedirectLandingUrl}
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
            <Button
              className='mt-4'
              onClick={handleSaveAll}
              disabled={saving || !hasChanges}
              size='sm'
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Imágenes de promoción */}
      <div className='mt-6 grid gap-6 md:grid-cols-1'>
        <Card>
          <CardHeader>
            <CardTitle>Imágenes de Promoción</CardTitle>
            <CardDescription>
              Imágenes del carrusel mostrado como modal en la landing.
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-2 gap-4 md:grid-cols-4'>
              {promotionsImages.map((url) => (
                <div
                  key={url}
                  className='relative overflow-hidden rounded border'
                >
                  <img
                    src={getProxiedImageUrl(url)}
                    alt='Promoción'
                    loading='lazy'
                    decoding='async'
                    className='h-32 w-full object-contain'
                  />
                  <Button
                    type='button'
                    variant='destructive'
                    size='sm'
                    className='absolute top-1 right-1'
                    onClick={() => handlePromotionsDelete(url)}
                    disabled={saving || uploadingPromotions}
                  >
                    <Trash2 className='h-4 w-4' />
                  </Button>
                </div>
              ))}
            </div>
            <div className='space-y-2'>
              <Input
                type='file'
                accept='image/*'
                multiple
                onChange={handlePromotionsUpload}
                disabled={saving || uploadingPromotions}
              />
              {uploadingPromotions && (
                <p className='text-muted-foreground text-xs'>
                  Subiendo promoción(es)...
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Purga contable */}
      <div className='mt-6 grid gap-6 md:grid-cols-1'>
        <PurgaContableCard />
      </div>

      {/* Modal de confirmación para modo mantenimiento */}
      {/* <MantenimientoConfirmDialog
          open={showConfirmDialog}
          onOpenChange={setShowConfirmDialog}
          activar={pendingMantenimiento}
          onConfirm={confirmMantenimientoChange}
        /> */}
    </Main>
  )
}
