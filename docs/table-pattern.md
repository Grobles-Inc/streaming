# Patrón de tablas

Una sola implementación de tabla vive en `src/components/data-table/`. Ninguna
feature copia toolbar, paginación, filtros facetados ni cabeceras: todo eso se
compone desde el kit.

## Capas

```
data/data.ts        → X_COLUMNS (ids de columna) + opciones de filtro
components/*-columns.tsx → definición de columnas (ColumnDef)
hooks/use-*-tabla.ts     → dueño del estado (paginación, orden, filtros, búsqueda)
<feature>-page.tsx       → compone <DataTable> y sus slots
```

La feature **no** crea `data-table.tsx`, `data-table-toolbar.tsx`,
`data-table-pagination.tsx`, `data-table-view-options.tsx`,
`data-table-faceted-filter.tsx` ni `data-table-column-header.tsx`. Si aparece
uno de esos archivos dentro de `src/features/`, es una copia a borrar.

## El contrato es el `columnId`

El id de columna es el único acuerdo entre tres piezas:

1. la columna (`accessorKey` o `id` en `columns.tsx`),
2. el filtro (`<DataTableFacetedFilter columnId={...} />`),
3. el hook, que traduce ese id al parámetro del RPC (`search`, `estado`, `rol`…).

Por eso los ids viven en un objeto exportado por la feature:

```ts
// data/data.ts
export const RECARGAS_COLUMNS = { usuario: 'usuario', estado: 'estado' } as const
```

Y los filtros nunca conocen nombres de columna por su cuenta: si el `columnId`
no existe, `DataTableFacetedFilter` **no renderiza nada** (falla visible, nunca
un filtro silencioso que no filtra).

## Server-side vs client-side

| | client-side | server-side |
|---|---|---|
| Cuándo | la feature ya tiene todas las filas | hay RPC con paginación/filtros |
| Prop que lo activa | — | `total` (número distinto de `undefined`) |
| Estado | lo maneja el kit | lo maneja el hook (`use-*-tabla.ts`) |
| Orden | activado | desactivado salvo `enableSorting` |
| Conteos de facetas | visibles | ocultos (serían solo de la página actual) |
| Selección | del dataset | solo de la página actual |

En server-side la página pasa `pagination`, `sorting`, `columnFilters`,
`globalFilter` y sus handlers ya resueltos por el hook.

## Slots del toolbar

El `DataTable` no conoce la feature; recibe piezas:

- `search`: `{ global: true, placeholder }` o `{ columnId, placeholder }`.
- `globalFilterFn`: solo cuando la búsqueda cruza campos anidados que no son
  columna (p. ej. compras del vendedor).
- `filters`: `ReactNode` o `(table) => ReactNode`. Si las opciones son
  dinámicas (categorías, productos), van en un componente aparte que use la
  query (`productos-filters.tsx`, `pedidos-filters.tsx`).
- `actions`: botones propios (crear, notificaciones, recargar).
- `bulkActions`: `(selectedRows) => ReactNode`; la barra y el conteo los pone el
  kit. Toda acción destructiva pasa por `ConfirmDialog`, nunca por
  `window.confirm`.
- `onRefresh` / `isRefreshing`: invalidación de la query de la feature.

## Columnas

- Cabecera ordenable: `DataTableColumnHeader` **del kit**.
- Filtro facetado: la columna necesita un `filterFn` real. El default
  `includesString` solo sirve para strings; para arrays de valores (enums
  multi-selección) o columnas que guardan objetos, declararlo:

```ts
filterFn: (row, _columnId, value: string[]) => value.includes(row.getValue('estado'))
```

```ts
// columna que expone un objeto: se filtra por su id
filterFn: (row, _columnId, value: string[]) =>
  value.includes(String(row.original.categorias?.id))
```

- Filtros de un solo valor: `multiple={false}` (guarda `string`); los que el RPC
  recibe como array, `multiple` (default, guarda `string[]`).
- Visibilidad inicial: `initialColumnVisibility`, no `initialState`.

## Tamaño de página

`PAGE_SIZE_OPTIONS = [20, 50, 100, 200]` en `src/components/data-table/constants.ts`.
Una feature puede pasar `initialPageSize` o `pageSizeOptions`, pero no
reimplementar el selector.

## Checklist para una tabla nueva

1. `data/data.ts`: `X_COLUMNS` + opciones de filtro.
2. `components/x-columns.tsx`: columnas con `DataTableColumnHeader` del kit.
3. Si es server-side: `hooks/use-x-tabla.ts` con el mapeo id → parámetro del RPC.
4. Página: `PageHeader` + `<DataTable>` y sus slots.
5. Nada de `data-table-*.tsx` dentro de la feature.
