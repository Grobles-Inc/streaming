// Componentes principales
export { ProductosPage } from './productos-page'
export { ProductoDetailsModal } from './components/producto-details-modal'

// Hooks
export { useProductos } from './hooks/use-productos'

// Tipos y schemas
export type * from './data/types'
export {
  estadoProductoSchema,
  disponibilidadProductoSchema,
  filtroProductoSchema,
  updateProductoSchema,
  mapSupabaseProductoToComponent,
} from './data/schema'

// Servicios
export { ProductosService } from './services/productos.service'
