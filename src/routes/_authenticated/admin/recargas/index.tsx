import { createFileRoute } from '@tanstack/react-router'
import { RecargasPage } from '@/features/admin/recargas'

export const Route = createFileRoute('/_authenticated/admin/recargas/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <RecargasPage />
}
