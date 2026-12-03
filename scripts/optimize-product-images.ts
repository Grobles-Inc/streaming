#!/usr/bin/env bun
/**
 * Reprocesa las imágenes existentes en Supabase Storage.
 *
 * Scopes (`--scope`):
 * - `categorias`: `categorias.imagen_url` dentro de
 *   `productos-images/categorias/`.
 * - `productos`: `productos.imagen_url` dentro de
 *   `productos-images/productos/`.
 * - `config`: `configuracion.banner_images_urls` y
 *   `configuracion.promotions_images`, en el bucket `banners`. Los QR
 *   (`yape_info.qr_url`, `binance_info.qr_url`) se omiten a propósito: el WebP
 *   con pérdida arruina el escaneo.
 * - `all` (default): los tres anteriores.
 *
 * Por cada imagen genera `<base>-opt-v1.webp` (800 px; 1280 px en banners) y
 * `<base>-opt-v1-thumb.webp` (400 px). Nunca borra ni sobrescribe el original:
 * si el destino ya existe se reutiliza y solo se actualiza la fila, así que
 * repetir una corrida interrumpida no falla.
 *
 * Uso:
 *   bun scripts/optimize-product-images.ts                    # dry-run
 *   bun scripts/optimize-product-images.ts --scope productos
 *   bun scripts/optimize-product-images.ts --scope config --limit 20
 *   bun scripts/optimize-product-images.ts --apply
 *
 * Requiere en el entorno:
 *   SUPABASE_URL (o VITE_SUPABASE_URL)
 *   SUPABASE_SERVICE_ROLE_KEY
 *
 * La service role key nunca debe exponerse en el cliente ni committearse.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { createClient } from '@supabase/supabase-js'
import sharp, { type Metadata } from 'sharp'

const IMAGES_BUCKET = 'productos-images'
const BANNERS_BUCKET = 'banners'
const MEDIUM_DIMENSION = 800
const BANNER_DIMENSION = 1280
const THUMB_DIMENSION = 400
const QUALITY = 78
const VERSION = 'v1'
const PAGE_SIZE = 1000
const CACHE_CONTROL = '31536000'
const STORAGE_MARKER = '/storage/v1/object/public/'

const SCOPES = ['categorias', 'productos', 'config'] as const
type Scope = (typeof SCOPES)[number]

type TableName = 'productos' | 'categorias' | 'configuracion'
type ColumnName = 'imagen_url' | 'banner_images_urls' | 'promotions_images'

interface CandidateRow {
  id: number
  url: string
}

interface Candidate {
  scope: Scope
  table: TableName
  column: ColumnName
  bucket: string
  path: string
  sampleUrl: string
  rows: CandidateRow[]
  size: number
}

interface UpdateItem {
  tabla: TableName
  id: number
  columna: ColumnName
  old_url: string
  new_url: string
}

interface ReportRow {
  archivo: string
  actual: string
  nuevo: string
  ahorro: string
  accion: string
  nota: string
}

interface SkippedItem {
  path: string
  reason: string
}

const { values } = parseArgs({
  options: {
    apply: { type: 'boolean', default: false },
    scope: { type: 'string', default: 'all' },
    limit: { type: 'string' },
  },
  allowPositionals: false,
})

const apply = Boolean(values.apply)
const limit = values.limit ? Number(values.limit) : Number.POSITIVE_INFINITY

if (!Number.isFinite(limit) || limit <= 0) {
  console.error('--limit debe ser un número mayor a 0')
  process.exit(1)
}

const scopeArg = values.scope ?? 'all'
const scopes: Scope[] =
  scopeArg === 'all'
    ? [...SCOPES]
    : SCOPES.includes(scopeArg as Scope)
      ? [scopeArg as Scope]
      : []

if (scopes.length === 0) {
  console.error(`--scope debe ser all o uno de: ${SCOPES.join(', ')}`)
  process.exit(1)
}

const supabaseUrl = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    'Faltan SUPABASE_URL/VITE_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en el entorno.',
  )
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
})

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

/** Separa bucket y path de una URL pública de Storage. */
function parseStorageUrl(url: string): { bucket: string, path: string } | null {
  const index = url.indexOf(STORAGE_MARKER)
  if (index === -1) return null

  const rest = url.slice(index + STORAGE_MARKER.length).split('?')[0]
  const slash = rest.indexOf('/')
  if (slash <= 0 || slash === rest.length - 1) return null

  return { bucket: rest.slice(0, slash), path: rest.slice(slash + 1) }
}

function publicUrl(bucket: string, path: string): string {
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}

/** Hermano del archivo con sufijo `-thumb`, misma extensión. */
function thumbPathFor(path: string): string {
  const dot = path.lastIndexOf('.')
  return dot > 0
    ? `${path.slice(0, dot)}-thumb${path.slice(dot)}`
    : `${path}-thumb`
}

function optimizedPaths(originalPath: string): {
  mediumPath: string
  thumbPath: string
} {
  const slash = originalPath.lastIndexOf('/')
  const directory = slash === -1 ? '' : originalPath.slice(0, slash + 1)
  const name =
    slash === -1 ? originalPath : originalPath.slice(slash + 1)
  const dot = name.lastIndexOf('.')
  const base = dot > 0 ? name.slice(0, dot) : name
  const mediumPath = `${directory}${base}-opt-${VERSION}.webp`

  return { mediumPath, thumbPath: thumbPathFor(mediumPath) }
}

function isAlreadyOptimized(path: string): boolean {
  return path.includes('-opt-') || path.includes('-thumb.')
}

async function remoteSize(url: string): Promise<number> {
  try {
    const response = await fetch(url, { method: 'HEAD' })
    if (!response.ok) return 0
    const length = response.headers.get('content-length')
    return length ? Number(length) : 0
  } catch {
    return 0
  }
}

async function objectExists(bucket: string, path: string): Promise<boolean> {
  try {
    const response = await fetch(publicUrl(bucket, path), { method: 'HEAD' })
    return response.ok
  } catch {
    return false
  }
}

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length)
  let next = 0

  async function worker(): Promise<void> {
    while (true) {
      const index = next++
      if (index >= items.length) return
      results[index] = await fn(items[index])
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, () => worker()),
  )

  return results
}

async function readMetadata(buffer: Buffer): Promise<Metadata | null> {
  try {
    return await sharp(buffer).metadata()
  } catch {
    return null
  }
}

async function convertToWebp(
  original: Buffer,
  width: number,
  animated: boolean,
): Promise<{ buffer: Buffer | null, error?: string }> {
  try {
    let pipeline = sharp(original, { animated })
    if (!animated) pipeline = pipeline.rotate()
    const buffer = await pipeline
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toBuffer()

    return { buffer }
  } catch (error) {
    return {
      buffer: null,
      error: error instanceof Error ? error.message : String(error),
    }
  }
}

async function download(
  bucket: string,
  path: string,
): Promise<Buffer | null> {
  const { data, error } = await supabase.storage.from(bucket).download(path)
  if (error || !data) return null
  return Buffer.from(await data.arrayBuffer())
}

async function upload(
  bucket: string,
  path: string,
  buffer: Buffer,
): Promise<void> {
  const { error } = await supabase.storage.from(bucket).upload(path, buffer, {
    contentType: 'image/webp',
    cacheControl: CACHE_CONTROL,
    upsert: false,
  })

  if (error) throw error
}

/**
 * Candidatas de `productos`/`categorias`: agrupa filas que comparten la misma
 * URL para descargar y convertir cada imagen una sola vez.
 */
async function collectImagenUrlCandidates(
  scope: 'productos' | 'categorias',
): Promise<Candidate[]> {
  const prefix = `${scope}/`
  const grouped = new Map<string, Candidate>()
  let from = 0

  while (true) {
    const { data, error } = await supabase
      .from(scope)
      .select('id, imagen_url')
      .not('imagen_url', 'is', null)
      .order('id', { ascending: true })
      .range(from, from + PAGE_SIZE - 1)

    if (error) throw error
    if (!data || data.length === 0) break

    for (const row of data as { id: number, imagen_url: string }[]) {
      const parsed = parseStorageUrl(row.imagen_url)
      if (!parsed) continue
      if (parsed.bucket !== IMAGES_BUCKET) continue
      if (!parsed.path.startsWith(prefix)) continue
      if (isAlreadyOptimized(parsed.path)) continue

      const key = `${parsed.bucket}/${parsed.path}`
      const existing = grouped.get(key)

      if (existing) {
        existing.rows.push({ id: row.id, url: row.imagen_url })
      } else {
        grouped.set(key, {
          scope,
          table: scope,
          column: 'imagen_url',
          bucket: parsed.bucket,
          path: parsed.path,
          sampleUrl: row.imagen_url,
          rows: [{ id: row.id, url: row.imagen_url }],
          size: 0,
        })
      }
    }

    if (data.length < PAGE_SIZE) break
    from += PAGE_SIZE
  }

  return [...grouped.values()]
}

/** Candidatas de `configuracion`: banners y promociones (nunca los QR). */
async function collectConfigCandidates(): Promise<Candidate[]> {
  const grouped = new Map<string, Candidate>()

  const { data, error } = await supabase
    .from('configuracion')
    .select('id, banner_images_urls, promotions_images')

  if (error) throw error

  const rows = (data ?? []) as {
    id: number
    banner_images_urls: unknown
    promotions_images: unknown
  }[]

  for (const row of rows) {
    const columns: { column: ColumnName, value: unknown }[] = [
      { column: 'banner_images_urls', value: row.banner_images_urls },
      { column: 'promotions_images', value: row.promotions_images },
    ]

    for (const { column, value } of columns) {
      if (!Array.isArray(value)) continue

      for (const entry of value) {
        if (typeof entry !== 'string') continue

        const parsed = parseStorageUrl(entry)
        if (!parsed) continue
        if (parsed.bucket !== BANNERS_BUCKET) continue
        if (isAlreadyOptimized(parsed.path)) continue

        const key = `${column}:${parsed.bucket}/${parsed.path}`
        const existing = grouped.get(key)

        if (existing) {
          existing.rows.push({ id: row.id, url: entry })
        } else {
          grouped.set(key, {
            scope: 'config',
            table: 'configuracion',
            column,
            bucket: parsed.bucket,
            path: parsed.path,
            sampleUrl: entry,
            rows: [{ id: row.id, url: entry }],
            size: 0,
          })
        }
      }
    }
  }

  return [...grouped.values()]
}

function csvCell(value: string | number): string {
  return `"${String(value).replace(/"/g, '""')}"`
}

function toCsv(items: UpdateItem[]): string {
  const header = 'tabla,id,columna,old_url,new_url'
  const lines = items.map((item) =>
    [item.tabla, item.id, item.columna, item.old_url, item.new_url]
      .map(csvCell)
      .join(','),
  )

  return [header, ...lines].join('\n') + '\n'
}

async function main(): Promise<void> {
  console.log(`Modo: ${apply ? 'APLICAR' : 'dry-run (sin escrituras)'}`)
  console.log(`Scopes: ${scopes.join(', ')}`)
  if (Number.isFinite(limit)) {
    console.log(`Límite por scope: ${limit}`)
  }
  console.log('')

  const candidates: Candidate[] = []

  if (scopes.includes('categorias')) {
    candidates.push(...(await collectImagenUrlCandidates('categorias')))
  }
  if (scopes.includes('productos')) {
    candidates.push(...(await collectImagenUrlCandidates('productos')))
  }
  if (scopes.includes('config')) {
    candidates.push(...(await collectConfigCandidates()))
  }

  // HEAD sin descargar el cuerpo, para poder priorizar por peso.
  await mapWithConcurrency(candidates, 10, async (candidate) => {
    candidate.size = await remoteSize(candidate.sampleUrl)
  })

  const selected: Candidate[] = []
  for (const scope of scopes) {
    selected.push(
      ...candidates
        .filter((candidate) => candidate.scope === scope)
        .sort((a, b) => b.size - a.size)
        .slice(0, limit),
    )
  }

  selected.sort((a, b) => b.size - a.size)

  if (selected.length === 0) {
    console.log(`Candidatas: ${candidates.length}. Nada para reprocesar.`)
    return
  }

  console.log(`Candidatas: ${candidates.length} · se procesan ${selected.length}`)
  console.log('')

  const report: ReportRow[] = []
  const skipped: SkippedItem[] = []
  const updates: UpdateItem[] = []

  let originalBytes = 0
  let mediumBytes = 0
  let thumbBytes = 0
  let uploadedMedium = 0
  let uploadedThumb = 0
  let mediumCount = 0
  let thumbOnlyCount = 0
  let unchangedCount = 0
  let updatedRows = 0

  for (let index = 0; index < selected.length; index++) {
    const candidate = selected[index]
    const label = `[${index + 1}/${selected.length}] ${candidate.path}`

    try {
      const original = await download(candidate.bucket, candidate.path)
      if (!original) {
        skipped.push({
          path: candidate.path,
          reason: 'no se pudo descargar',
        })
        console.warn(`${label} · omitida (no se pudo descargar)`)
        continue
      }

      const metadata = await readMetadata(original)
      if (!metadata) {
        skipped.push({
          path: candidate.path,
          reason: 'formato no soportado',
        })
        console.warn(`${label} · omitida (formato no soportado)`)
        continue
      }

      if (!metadata.width || !metadata.height || metadata.format === 'svg') {
        skipped.push({
          path: candidate.path,
          reason: 'svg o sin dimensiones',
        })
        console.warn(`${label} · omitida (svg o sin dimensiones)`)
        continue
      }

      const isAnimated = (metadata.pages ?? 1) > 1
      const dimension =
        candidate.bucket === BANNERS_BUCKET
          ? BANNER_DIMENSION
          : MEDIUM_DIMENSION

      const mediumResult = await convertToWebp(
        original,
        dimension,
        isAnimated,
      )
      const medium = mediumResult.buffer

      if (!medium) {
        const detail = mediumResult.error ?? 'error desconocido'
        skipped.push({
          path: candidate.path,
          reason: isAnimated
            ? `animada (sharp: ${detail})`
            : `sharp: ${detail}`,
        })
        console.warn(`${label} · omitida (sharp: ${detail})`)
        continue
      }

      if (isAnimated && medium.length >= original.length) {
        skipped.push({
          path: candidate.path,
          reason: 'animada (sin ahorro)',
        })
        console.warn(`${label} · omitida (animada sin ahorro)`)
        continue
      }

      const exceedsTarget =
        metadata.width > dimension || metadata.height > dimension
      const savesBytes = medium.length + 1024 < original.length
      const needsNewMedium = exceedsTarget || savesBytes
      const needsThumb =
        Math.max(metadata.width, metadata.height) > THUMB_DIMENSION

      if (!needsNewMedium && !needsThumb) {
        unchangedCount++
        report.push({
          archivo: candidate.path,
          actual: formatBytes(original.length),
          nuevo: formatBytes(original.length),
          ahorro: '0.0%',
          accion: 'sin cambios',
          nota: 'ya es pequeña',
        })
        continue
      }

      let thumb: Buffer | null = null
      if (needsThumb) {
        const thumbResult = await convertToWebp(
          original,
          THUMB_DIMENSION,
          isAnimated,
        )

        if (!thumbResult.buffer) {
          const detail = thumbResult.error ?? 'error desconocido'
          skipped.push({
            path: candidate.path,
            reason: `miniatura (sharp: ${detail})`,
          })
          console.warn(`${label} · omitida (miniatura: ${detail})`)
          continue
        }

        thumb = thumbResult.buffer
      }

      if (needsNewMedium) {
        const paths = optimizedPaths(candidate.path)
        const newUrl = publicUrl(candidate.bucket, paths.mediumPath)

        // Con `upsert: false`, un destino ya creado por una corrida anterior
        // se adopta en lugar de fallar: solo se actualiza la fila.
        const mediumAlreadyExists = apply
          ? await objectExists(candidate.bucket, paths.mediumPath)
          : false
        const thumbAlreadyExists =
          apply && thumb
            ? await objectExists(candidate.bucket, paths.thumbPath)
            : false

        originalBytes += original.length
        mediumBytes += medium.length
        if (thumb) thumbBytes += thumb.length

        if (apply) {
          if (!mediumAlreadyExists) {
            await upload(candidate.bucket, paths.mediumPath, medium)
            uploadedMedium++
          }
          if (thumb && !thumbAlreadyExists) {
            await upload(candidate.bucket, paths.thumbPath, thumb)
            uploadedThumb++
          }
        }

        for (const row of candidate.rows) {
          updates.push({
            tabla: candidate.table,
            id: row.id,
            columna: candidate.column,
            old_url: row.url,
            new_url: newUrl,
          })
        }

        const savedPct = (
          (1 - medium.length / original.length) *
          100
        ).toFixed(1)
        const notes: string[] = []
        if (!thumb) notes.push('sin miniatura')
        if (mediumAlreadyExists) notes.push('destino existente reutilizado')

        mediumCount++
        report.push({
          archivo: candidate.path,
          actual: formatBytes(original.length),
          nuevo: formatBytes(medium.length),
          ahorro: `${savedPct}%`,
          accion: apply ? 'medium + thumb' : 'medium + thumb (dry-run)',
          nota: notes.join(' · '),
        })

        console.log(
          `${label} · ${formatBytes(original.length)} -> ${formatBytes(
            medium.length,
          )}${apply ? '' : ' (dry-run)'}`,
        )
        continue
      }

      // El original ya es pequeño: solo falta la miniatura que piden las
      // vistas de listado (el proxy la busca como hermano del original).
      if (thumb) {
        const thumbPath = thumbPathFor(candidate.path)
        const thumbAlreadyExists = apply
          ? await objectExists(candidate.bucket, thumbPath)
          : false

        thumbBytes += thumb.length
        thumbOnlyCount++

        if (apply && !thumbAlreadyExists) {
          await upload(candidate.bucket, thumbPath, thumb)
          uploadedThumb++
        }

        report.push({
          archivo: candidate.path,
          actual: formatBytes(original.length),
          nuevo: formatBytes(original.length),
          ahorro: '0.0%',
          accion: apply ? 'solo miniatura' : 'solo miniatura (dry-run)',
          nota: thumbAlreadyExists ? 'miniatura existente reutilizada' : '',
        })

        console.log(`${label} · miniatura solamente${apply ? '' : ' (dry-run)'}`)
      }
    } catch (error) {
      skipped.push({
        path: candidate.path,
        reason: error instanceof Error ? error.message : String(error),
      })
      console.error(
        `${label} · error: ${error instanceof Error ? error.message : error}`,
      )
    }
  }

  if (report.length > 0) {
    console.log('')
    console.table(report)
  }

  if (skipped.length > 0) {
    console.log('')
    console.log('Omitidas:')
    for (const item of skipped) {
      console.log(`- ${item.path} · ${item.reason}`)
    }
  }

  const saved = originalBytes - mediumBytes
  const savedPct =
    originalBytes > 0
      ? ((saved / originalBytes) * 100).toFixed(1)
      : '0.0'

  console.log('')
  console.log('Resumen')
  console.log(`- Medium reprocesado: ${mediumCount}`)
  console.log(`- Solo miniatura: ${thumbOnlyCount}`)
  console.log(`- Sin cambios: ${unchangedCount}`)
  console.log(`- Omitidas: ${skipped.length}`)
  console.log(`- Subidas: ${uploadedMedium} medium · ${uploadedThumb} thumb`)
  console.log(
    `- Bytes originales (reemplazos): ${formatBytes(originalBytes)}`,
  )
  console.log(`- Bytes nuevos medium: ${formatBytes(mediumBytes)}`)
  console.log(`- Ahorro estimado: ${formatBytes(saved)} (${savedPct}%)`)
  console.log(
    `- Bytes de miniaturas (vistas de listado): ${formatBytes(thumbBytes)}`,
  )
  console.log(`- Cambios de fila preparados: ${updates.length}`)

  if (!apply) {
    console.log('')
    console.log('No se escribió nada. Ejecuta con --apply para aplicar.')
    return
  }

  if (updates.length === 0) {
    console.log('')
    console.log('Nada que actualizar en la base de datos.')
    return
  }

  const outDir = path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    '.out',
  )
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const csvPath = path.join(outDir, `rollback-${stamp}.csv`)

  await mkdir(outDir, { recursive: true })
  await writeFile(csvPath, toCsv(updates))
  console.log('')
  console.log(`Rollback: ${csvPath}`)

  const { data, error } = await supabase.rpc('apply_image_url_updates', {
    p_updates: updates,
  })

  if (error) throw error

  updatedRows = Number(data ?? 0)
  console.log(
    `Filas actualizadas: ${updatedRows} de ${updates.length} cambios`,
  )
}

main().catch((error) => {
  console.error('Error fatal:', error)
  process.exit(1)
})
