/**
 * Extrae el mensaje de un error sin asumir su forma: los servicios del
 * proyecto lanzan tanto `Error` como objetos `{ error }` / `{ message }` de
 * Supabase o de las Netlify Functions.
 */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === 'object') {
    if ('error' in error && typeof error.error === 'string' && error.error) {
      return error.error
    }
    if (
      'message' in error &&
      typeof error.message === 'string' &&
      error.message
    ) {
      return error.message
    }
  }

  if (typeof error === 'string' && error) {
    return error
  }

  return fallback
}
