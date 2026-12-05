import { createFileRoute } from '@tanstack/react-router'
import { requireRole } from '@/utils/role-guard'
import { CategoriasPage } from '@/features/admin/categorias'

export const Route = createFileRoute('/_authenticated/admin/categories/')({
  component: () => <CategoriasPage />,
  beforeLoad: () => requireRole(['admin']),
})
