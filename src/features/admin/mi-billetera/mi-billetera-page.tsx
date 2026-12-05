import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { MiBilleteraContent } from './components/mi-billetera-content'

export default function MiBilleteraPage() {
  return (
    <Main>
      <PageHeader
        title='Mi Billetera'
        description='Gestiona tu billetera como administrador: retiros, comisiones por publicación y comisiones por retiro.'
      />
      <MiBilleteraContent />
    </Main>
  )
}
