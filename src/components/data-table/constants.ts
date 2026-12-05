/** Tamaños de página disponibles en todas las tablas del sistema. */
export const PAGE_SIZE_OPTIONS = [20, 50, 100, 200] as const

/** Página inicial por defecto (el RPC devuelve 50 filas por defecto). */
export const DEFAULT_PAGE_SIZE = 50

/** Retraso de la búsqueda para no disparar una request por cada tecla. */
export const SEARCH_DEBOUNCE_MS = 400
