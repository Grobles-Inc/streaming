import { createFileRoute } from '@tanstack/react-router'
import { requireRole } from '@/utils/role-guard'
import Users from '@/features/users'

export const Route = createFileRoute('/_authenticated/admin/users/')({
  component: Users,
  beforeLoad: () => requireRole(['admin']),
})
