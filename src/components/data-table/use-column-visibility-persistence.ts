import * as React from 'react'
import type { VisibilityState } from '@tanstack/react-table'

const isVisibilityState = (value: unknown): value is VisibilityState =>
  typeof value === 'object' &&
  value !== null &&
  !Array.isArray(value) &&
  Object.values(value).every((entry) => typeof entry === 'boolean')

/** Descarta JSON corrupto o de otra forma: mejor el estado por defecto. */
function readStoredVisibility(storageKey: string): VisibilityState | null {
  if (typeof window === 'undefined') return null

  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isVisibilityState(parsed) ? parsed : null
  } catch {
    return null
  }
}

interface ColumnVisibilityPersistenceOptions {
  /** Clave en `localStorage`. Sin ella no se persiste nada. */
  storageKey?: string
  /** Estado inicial; lo guardado en `localStorage` tiene prioridad. */
  initialColumnVisibility?: VisibilityState
}

/**
 * Visibilidad de columnas con persistencia opcional en `localStorage`. Sin
 * `storageKey` se comporta como un `useState` normal, para tablas que no
 * necesitan recordar el toggle entre visitas.
 */
export function useColumnVisibilityPersistence({
  storageKey,
  initialColumnVisibility,
}: ColumnVisibilityPersistenceOptions = {}) {
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>(
    () => ({
      ...initialColumnVisibility,
      ...(storageKey ? (readStoredVisibility(storageKey) ?? {}) : {}),
    })
  )

  React.useEffect(() => {
    if (!storageKey) return

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(columnVisibility))
    } catch {
      // Modo privado o cuota llena: la tabla sigue funcionando sin memoria.
    }
  }, [storageKey, columnVisibility])

  return [columnVisibility, setColumnVisibility] as const
}
