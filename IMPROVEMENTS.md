# Image Egress & Query Traffic Improvements

## Executive summary

Supabase **cached egress** was close to its quota. The main causes were:

- Product/category images stored and served at **up to 1600 px** with a **1-hour cache**.
- List/detail views requesting the full image size.
- Landing queries refetching frequently (`10 s` global stale time, a `30 s` polling query).
- Some images bypassing the Netlify proxy and hitting Supabase Storage directly.

This work reduces the bytes served per image, caches uploads for a year, routes images through the cached Netlify proxy, and cuts repeated API traffic. A one-off script is included to optimize **existing** product images.

Expected impact (estimates, depends on source images):

| Scenario | Before | After | Approx. reduction |
|---|---|---|---|
| List view image | up to 1600 px original | 400 px WebP thumb | **85–95 %** |
| Detail/modal image | up to 1600 px original | 800 px WebP medium | **50–75 %** |
| Repeat views | Supabase hit after 1 h cache | 1-year immutable CDN cache | **Near zero** |
| Landing refetches | 10 s stale time + 30 s polling | 60 s global / 5 min landing | **Major reduction** |

These are estimates; the real number depends on image sources and traffic patterns.

---

## Phase 1 — Image upload & delivery

### Upload pipeline

- New uploads generate two WebP variants in the browser:
  - `medium`: max **800 px**, quality 0.78 — saved as the main `imagen_url`.
  - `thumb`: max **400 px** — saved as a sibling `<name>-thumb.webp`.
- Banners use a **1280 px** medium; QR codes remain **uncompressed** on purpose so they stay scannable.
- GIF/SVG files are skipped to avoid breaking animation/vector content.
- Uploads now use `cacheControl: '31536000'` (1 year). Filenames are already unique (`timestamp + random`).
- If thumb generation or upload fails, the main image still uploads (best effort).

### Delivery

- The Netlify `image-proxy` now accepts `?v=thumb` and resolves the `<name>-thumb.webp` sibling.
- **Legacy fallback:** if the thumb does not exist, the proxy serves the original automatically.
- All proxy responses remain cached for 1 year (`immutable`).
- Images that previously bypassed the proxy now go through it:
  - Admin category tables/previews
  - Product edit/upload previews
  - System configuration QR/banners/promotions
  - Seller recharge QR dialogs
  - Provider product form previews
  - Chat user avatars

### Rendering

- List/card/avatar images request the **thumb** variant.
- Detail/modal images keep the **medium** variant.
- List images use `loading="lazy"` and `decoding="async"`.

---

## Phase 2 — Query traffic

- Global TanStack Query `staleTime` raised from **10 s → 60 s**. Mutations still invalidate their queries, so post-write freshness is unchanged.
- Landing product queries (`productos`, `producto por id`, `por categoría`, `configuración`) now have a **5-minute** stale time.
- Removed the **30 s polling** (`refetchInterval`) from the provider balance check; it now uses a 1-minute stale time and is invalidated by mutations.
- The landing expiry check (a SELECT + UPDATE) now runs at most **once every 5 minutes per session**, instead of on every fetch.
- Landing lists render **24 products initially** and expose a **“Cargar más”** button. Category/search filtering still works over the full result set.

Note: this is **client-side incremental rendering**, not server-side pagination, because search and category filtering are currently done in the browser over the full catalog.

---

## Phase 3 — Existing image reprocessing

A one-off script optimizes images already in Storage:

```
scripts/optimize-product-images.ts
```

What it does:

1. Collects candidates per scope:
   - `productos` → `productos.imagen_url` under `productos-images/productos/`.
   - `categorias` → `categorias.imagen_url` under `productos-images/categorias/`.
   - `config` → `configuracion.banner_images_urls` and `promotions_images` in the `banners` bucket (never the QR images).
2. Gets each file’s size with a **HEAD** request (no body download) and processes the **heaviest first**.
3. Downloads each image and generates:
   - `medium` at 800 px WebP (1280 px for banners).
   - `thumb` at 400 px WebP.
4. If the medium is genuinely smaller (or exceeds the target), it uploads **versioned** files:
   - `<name>-opt-v1.webp`
   - `<name>-opt-v1-thumb.webp`
5. Updates the rows that referenced the old URL through the `apply_image_url_updates` RPC (one transaction per batch). A rollback CSV is written under `scripts/.out/` **before** the RPC runs.
6. If the original is already small, it only uploads the missing thumbnail and leaves the URL unchanged.
7. Animated GIFs are converted preserving animation; if the output is not smaller, the file is skipped.

Why versioned filenames: the CDN caches for 1 year. Replacing a file in place would keep serving the cached old bytes. New filenames guarantee cache correctness. Existing `-opt-*` objects are reused, never overwritten.

### Safety

- **Dry-run by default** — it downloads and reports savings but writes nothing.
- **Dry-run still downloads images** to compute savings, so use `--limit` for the first pass on a large catalog.
- `--apply` is required to upload and update the database.
- `--limit=N` caps how many images are processed **per scope**.
- `--scope categorias|productos|config|all` selects what to reprocess (default `all`).
- Originals are never deleted or overwritten.
- Requires `SUPABASE_SERVICE_ROLE_KEY`, which must never be exposed to the client or committed.

### Usage

```bash
# 1. Report only
SUPABASE_SERVICE_ROLE_KEY=... bun run optimize-images

# 2. Apply one scope, capped for a first batch
SUPABASE_SERVICE_ROLE_KEY=... bun run optimize-images --scope categorias --apply
SUPABASE_SERVICE_ROLE_KEY=... bun run optimize-images --scope productos --limit=50 --apply

# 3. Apply the rest
SUPABASE_SERVICE_ROLE_KEY=... bun run optimize-images --apply
```

Recommended rollout: deploy the app changes first, then run the dry-run, then `--apply` in small batches while watching the Supabase egress graph.

---

## Files changed

**Core storage/image logic**

- `src/lib/image-compress.ts`
- `src/lib/supabase.ts`
- `src/hooks/use-image-proxy.ts`
- `netlify/functions/image-proxy.js`

**Query traffic**

- `src/main.tsx`
- `src/features/landing/queries/index.ts`
- `src/features/landing/queries/productos.ts`
- `src/features/landing/services/productos.ts`
- `src/features/proveedor/productos/queries/index.ts`

**Rendering / proxied images**

- `src/features/landing/home/index.tsx`
- `src/features/landing/home/categoria-card.tsx`
- `src/features/landing/categorias/components/producto-card.tsx`
- `src/features/landing/categorias/components/products-by-category.tsx`
- `src/features/admin/productos/components/productos-columns.tsx`
- `src/features/admin/productos/components/producto-imagen-selector.tsx`
- `src/features/admin/categorias/components/*`
- `src/features/admin/configuracion-sistema/configuracion-sistema-page.tsx`
- `src/features/vendedor/recargas/components/recargar-dialog.tsx`
- `src/features/proveedor/productos/components/producto-form.tsx`
- `src/features/chats/components/new-chat.tsx`

**Tooling**

- `scripts/optimize-product-images.ts` (new)
- `netlify/functions/despublicar-productos-vencidos.js` (new, scheduled every 15 min)
- `supabase/migrations/20261203_aplicar_actualizacion_imagenes.sql` (new RPC)
- `supabase/migrations/20261203_despublicar_productos_vencidos.sql` (new RPC)
- `package.json` / `bun.lock` (`sharp` added as a dev dependency, `optimize-images` script)

---

## Verification

1. Upload a product image; confirm two objects exist:
   - `.../<base>.webp`
   - `.../<base>-thumb.webp`
2. Open the landing; the Network tab should show `image-proxy/...?v=thumb` with `Cache-Control: max-age=31536000`.
3. Confirm legacy images still render (proxy thumb 404 → original fallback).
4. Confirm the provider balance request no longer fires every 30 s.
5. Confirm the landing shows 24 cards and “Cargar más” reveals the rest.
6. Run the reprocess script in dry-run and review the estimated savings before applying.
7. Run `bunx tsc -b`, `bun run lint`, `bun run format:check`, `bun run knip`.

---

## Limitations / follow-ups

- **Existing images are not smaller until the reprocess script runs.** Until then, list views fall back to the original for those images.
- **Default category images are not in the database.** URLs hardcoded in code (`IMAGENES_CATEGORIAS_PREDEFINIDAS`) are outside the script's scopes and would need their own pass.
- **Search is still client-side.** True server-side pagination would require an RPC that handles search + category + limit/offset.
- **Verify Storage RLS policies allow the `-thumb` sibling path.** It keeps the same folder/depth as the original, so folder-based policies should be unaffected.
- **`sharp` is a dev dependency** used only by the script; it is not bundled into the frontend.
- The provider expiry sweep now runs server-side (`despublicar_productos_vencidos`, scheduled Netlify function). The landing still has its own throttled sweep every 5 minutes and could call the same RPC later.

---

## Success metrics

Watch for 24–48 hours after deployment and after the reprocess run:

- **Supabase → Storage → Cached Egress** trend.
- **Netlify function bandwidth** for `image-proxy`.
- Landing Network tab: image response sizes (should be tens of KB, not hundreds).
- Number of product/catalog requests per session (should drop).
