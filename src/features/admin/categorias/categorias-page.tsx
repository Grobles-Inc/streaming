import { useState } from 'react'
import { IconPlus } from '@tabler/icons-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { CategoriaModal, CategoriasTableDnd } from './components'
import { CategoriaFilters } from './components/categoria-filters'
import type { Categoria } from './data/types'
import { useCategorias } from './queries'

export default function CategoriasPage() {
  const [editandoCategoria, setEditandoCategoria] = useState<Categoria | null>(
    null
  )
  const [categoriasFiltradas, setCategoriasFiltradas] = useState<
    Categoria[] | null
  >(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [porEliminar, setPorEliminar] = useState<Categoria | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const {
    categorias,
    loading: loadingCategorias,
    error: errorCategorias,
    createCategoria,
    updateCategoria,
    updateCategoriasOrden,
    moveToFirst,
    moveToLast,
    deleteCategoria,
    refetch,
  } = useCategorias()

  const handleSubmitCategoria = async (data: {
    nombre: string
    descripcion: string
    imagen_url: string
  }) => {
    try {
      if (isEditing && editandoCategoria) {
        await updateCategoria(editandoCategoria.id, data)
      } else {
        await createCategoria(data)
      }
      setModalOpen(false)
      setEditandoCategoria(null)
      setIsEditing(false)
    } catch {
      toast.error('No se pudo guardar la categoría')
    }
  }

  const handleNuevaCategoria = () => {
    setEditandoCategoria(null)
    setIsEditing(false)
    setModalOpen(true)
  }

  const handleEditCategoria = (categoria: Categoria) => {
    setEditandoCategoria(categoria)
    setIsEditing(true)
    setModalOpen(true)
  }

  const confirmarEliminar = async () => {
    if (!porEliminar) return
    setIsDeleting(true)
    try {
      await deleteCategoria(porEliminar.id)
      toast.success('Categoría eliminada')
      setPorEliminar(null)
    } catch {
      toast.error('No se pudo eliminar la categoría')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleReorderCategorias = async (reorderedCategorias: Categoria[]) => {
    try {
      await updateCategoriasOrden(reorderedCategorias)
    } catch {
      toast.error('No se pudo reordenar las categorías')
    }
  }

  // `null` significa "sin filtro", así una búsqueda sin resultados muestra
  // una lista vacía en lugar de todas las categorías.
  const categoriasAMostrar = categoriasFiltradas ?? categorias

  return (
    <Main>
      <PageHeader
        title='Gestión de Categorías y Productos'
        description='Gestiona las categorías de servicios y sus productos asociados.'
        actions={
          <Button onClick={handleNuevaCategoria}>
            <IconPlus className='mr-2 h-4 w-4' />
            Nueva categoría
          </Button>
        }
      />

      <CategoriaFilters
        categorias={categorias}
        onFilter={setCategoriasFiltradas}
        className='mb-4'
      />

      <CategoriasTableDnd
        categorias={categoriasAMostrar}
        isLoading={loadingCategorias}
        error={errorCategorias}
        onRetry={() => refetch()}
        onEdit={handleEditCategoria}
        onDelete={setPorEliminar}
        onReorder={handleReorderCategorias}
        onMoveToFirst={moveToFirst}
        onMoveToLast={moveToLast}
      />

      <CategoriaModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        categoria={editandoCategoria}
        onSubmit={handleSubmitCategoria}
        isEditing={isEditing}
      />

      <ConfirmDialog
        open={!!porEliminar}
        onOpenChange={(open) => {
          if (!open) setPorEliminar(null)
        }}
        title='Eliminar categoría'
        desc={`¿Seguro que querés eliminar "${porEliminar?.nombre ?? ''}"? Esta acción no se puede deshacer.`}
        destructive
        isLoading={isDeleting}
        confirmText='Eliminar'
        handleConfirm={confirmarEliminar}
      />
    </Main>
  )
}
