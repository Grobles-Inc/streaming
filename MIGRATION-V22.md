# Migration V22 — image egress and product expiry

Merged in `67a69cf` (PR #15). Both migrations are applied. The image
reprocessing script has **not** run in `--apply` mode, so no Storage objects and
no `imagen_url` values have changed yet.

Nothing here is measured. "Expected" states the mechanism and direction; the
"Check" column is what proves it. Record the real numbers in section 6 once the
script runs and a day of traffic has passed.

---

## 1. Before / after

### 1.1 Catalog stock queries

| | |
|---|---|
| Before | `useStockProductosIds` had no `enabled`. Every `ProductoCard` mounted `ComprarProductoModal`, and the modal called the hook on render, so each card fired `stock_productos?producto_id=eq.{id}` on page load. The current catalog page renders 24 cards → 24 requests per page, per visit. |
| After | The hook runs only while the modal is open (`enabled: open && !!productoId`, 60 s stale). The pre-submit check uses `productos.stock_de_productos` already in the payload; the server RPC still picks the account with `SKIP LOCKED` and remains the authority. |
| Expected | Requests scale with purchase intent, not catalog size. A browse-only session: 24 → 0 per page. Each modal open: 0 (already fetched by every card) → 1. |
| Check | DevTools Network, filter `stock_productos`. Load the landing: zero. Open one card: exactly one. |

### 1.2 Provider expired-products sweep

| | |
|---|---|
| Before | `useProductosByProveedor` had `staleTime: 30_000` and called `getProductosByProveedorConVerificacion`, which ran a SELECT of expired published products plus an UPDATE to `borrador` on **every** read. An open provider panel produced a sweep every 30 seconds. |
| After | The wrapper delegates to `getProductosByProveedorId`; stale time is 5 minutes. The sweep is `despublicar_productos_vencidos`, invoked by `netlify/functions/despublicar-productos-vencidos.js` every 15 minutes — 96 runs/day for the whole database, independent of how many providers are browsing. |
| Expected | One SELECT per panel load instead of SELECT + UPDATE every 30 s. |
| Check | Network, provider products page: only the products SELECT. Function logs: `Productos despublicados: N`. |

### 1.3 Image payloads

| | |
|---|---|
| Before | Originals uploaded at full resolution. Lists downloaded those originals through the proxy. No thumbnails anywhere. |
| After (once `--apply` runs) | `{base}-opt-v1.webp` at 800 px (1280 px for banners) and `{base}-opt-v1-thumb.webp` at 400 px, quality 78. Rows point at the medium URL. Originals are never deleted or overwritten; existing `-opt` targets are adopted instead of re-uploaded. |
| Expected | Lists fetch the 400 px sibling; the medium serves detail surfaces. Thumb is roughly a quarter of the 800 px linear size. Actual byte savings come from the dry-run table, not from this document. |
| Check | `bun scripts/optimize-product-images.ts` (dry-run) prints `actual / nuevo / ahorro` per file. Then `curl -sI` on one medium and one thumb URL: 200, `image/webp`, `max-age=31536000`. |

### 1.4 Thumb variants in list surfaces

| | |
|---|---|
| Before | Admin category tables (`categorias-table`, `categorias-table-dnd`, `productos-por-categoria`, `imagen-selector`) and the chat picker rendered the original. |
| After | They request `?v=thumb`. Legacy rows without a `-thumb` sibling fall back to the original inside `image-proxy`, with a 200 and a separate cache entry. |
| Expected | No visual change before reprocessing; smaller responses after it. |
| Check | Network: `?v=thumb` requests on those screens. Legacy images still render. |

### 1.5 Cache behaviour

| | |
|---|---|
| Before | Proxy responses: `public, max-age=31536000, immutable` plus `CDN-Cache-Control` and `Netlify-CDN-Cache-Control`. |
| After | Unchanged. Function responses are edge-cached per full path, so `?v=thumb` and the original are separate entries. |
| Not done | `s-maxage` and `stale-while-revalidate` on the proxy headers (optional, tracked as follow-up). |

---

## 2. Deterministic changes

These follow from the diff, not from measurement:

- 24 → 0 stock requests per catalog page for browse-only sessions.
- 0 → 1 stock request per opened purchase modal.
- Provider expiry sweep: from once per 30 s per open panel to 96 runs/day globally.
- Provider products read: SELECT + UPDATE → SELECT only.
- `staleTime` on the provider products query: 30 s → 5 min.

---

## 3. Needs measurement

| Metric | Where from | Baseline | After |
|---|---|---|---|
| Bytes per list image | dry-run table | original size | medium size |
| Thumb bytes | dry-run summary | — | `Bytes de miniaturas` |
| Total savings | dry-run summary | — | `Ahorro estimado` |
| Supabase cached egress | Supabase → Storage graph | pre-deploy | 24–48 h after `--apply` |
| Netlify function bandwidth | Netlify → Functions | pre-deploy | 24–48 h after `--apply` |

Record the dry-run totals here when you run it.

---

## 4. Rollout state

| Item | State |
|---|---|
| Merge to `main` | `67a69cf` |
| Deploy | Netlify production build from `main` (verify the deploy lists `67a69cf`) |
| Migrations | `20261203_aplicar_actualizacion_imagenes.sql`, `20261203_despublicar_productos_vencidos.sql` — applied |
| Types | `src/types/public.types.ts` regenerated (`ef92a47`) |
| Image reprocessing | **Not applied.** No `-opt-*` objects, no `imagen_url` changes |
| Scheduled function | Deployed with production only; first run at the next quarter hour in UTC |
| Proxy header tuning | Not done |

---

## 5. Verification

1. Landing: zero `stock_productos?producto_id=eq.*` on load; one per modal open.
2. Provider products page: products SELECT only.
3. Admin category and chat lists: `?v=thumb`, images render.
4. Expiry:

```sql
select count(*) filter (where estado = 'publicado' and fecha_expiracion < now()) as pendientes,
       count(*) filter (where estado = 'publicado') as publicados
  from public.productos;
```

`pendientes` should sit at 0 across two consecutive 15-minute windows.

5. Function logs: `Productos despublicados: N` once per quarter hour.
   Failure signatures: `Faltan SUPABASE_URL/...` (env not visible),
   `falló (404)` (URL/token mismatch).
6. Dry-run: `SUPABASE_SERVICE_ROLE_KEY=... bun scripts/optimize-product-images.ts`.
   `config` candidates should be non-zero when banners or promotions exist.

---

## 6. Rollback

- **Code:** revert `67a69cf`. The previous proxy ignores `?v`, so thumb requests
  degrade to originals rather than 404.
- **Image URLs:** every `--apply` batch writes
  `scripts/.out/rollback-{timestamp}.csv` (`tabla,id,columna,old_url,new_url`)
  before the RPC. Replaying each pair restores the previous URL.
- **Storage:** delete the `-opt-*` objects if needed. Originals were never
  modified or removed.
- **Expiry:** the sweep only sets `estado = 'borrador'` and `updated_at`, so rows
  can be republished. To disable it:

```sql
select cron.unschedule('despublicar-productos-vencidos');
drop function if exists public.despublicar_productos_vencidos();
```

---

## 7. Known windows and limits

- **Transient stale expiry:** expiry is now cron-only, so between deploys and the
  first successful invocation, expired products can still show as published.
- **No thumbs until the script runs:** list views fall back to originals, so there
  is no visual change but also no byte saving yet.
- **Animated GIFs:** converted preserving animation; skipped when the WebP is not
  smaller.
- **Default category images hardcoded in code** (`IMAGENES_CATEGORIAS_PREDEFINIDAS`)
  are outside the script's scopes.
- **Landing expiry check:** the landing still runs its own throttled sweep (once
  per 5 minutes per session); it is separate from the provider fix and could call
  the same RPC later.
