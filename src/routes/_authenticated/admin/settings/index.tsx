import { createFileRoute } from '@tanstack/react-router'
import { requireRole } from '@/utils/role-guard'
import { ConfiguracionSistemaPage } from '@/features/admin/configuracion-sistema'

export const Route = createFileRoute('/_authenticated/admin/settings/')({
  component: () => <ConfiguracionSistemaPage />,
  beforeLoad: () => requireRole(['admin']),
})
