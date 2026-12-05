import { formatCurrency } from '@/lib/currency'
import { Card, CardContent } from '@/components/ui/card'
import type { Billetera } from '../data/types'

interface BilleterasResumenProps {
  billeteras: Billetera[]
}

export function BilleterasResumen({ billeteras }: BilleterasResumenProps) {
  const totalSaldo = billeteras.reduce(
    (sum, billetera) => sum + (Number(billetera.saldo) || 0),
    0
  )
  const conSaldo = billeteras.filter((billetera) => billetera.saldo > 0).length

  const metricas = [
    { label: 'Total saldo', value: formatCurrency(totalSaldo) },
    { label: 'Billeteras con saldo', value: conSaldo },
    { label: 'Total billeteras', value: billeteras.length },
  ]

  return (
    <div className='grid gap-4 md:grid-cols-3'>
      {metricas.map((metrica) => (
        <Card key={metrica.label}>
          <CardContent className='p-4'>
            <p className='text-muted-foreground text-sm'>{metrica.label}</p>
            <p className='text-2xl font-bold'>{metrica.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
