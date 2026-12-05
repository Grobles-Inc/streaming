/**
 * Formato de moneda único del sistema. Locale `es-PE`, USD por defecto.
 */
export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency,
  }).format(Number.isFinite(amount) ? amount : 0)
}
