import type { EstadoCompra } from './types'

/**
 * Transiciones de estado permitidas para una compra:
 *
 * - soporte → reembolsado, resuelto
 * - reembolsado → resuelto
 * - resuelto → soporte
 * - vencido → resuelto
 * - pedido_entregado → soporte, resuelto
 */
export function puedeCambiarAEstado(
  estadoActual: EstadoCompra,
  estadoNuevo: EstadoCompra
): boolean {
  switch (estadoActual) {
    case 'soporte':
      return ['reembolsado', 'resuelto'].includes(estadoNuevo)
    case 'reembolsado':
      return estadoNuevo === 'resuelto'
    case 'resuelto':
      return estadoNuevo === 'soporte'
    case 'vencido':
      return estadoNuevo === 'resuelto'
    case 'pedido_entregado':
      return ['soporte', 'resuelto'].includes(estadoNuevo)
    default:
      return false
  }
}
