import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Legend,
} from 'recharts'
import { useAuthStore } from '@/stores/authStore'
import { useComprasByVendedor } from '../../compras/queries'
import { useRecargasByVendedor } from '../../recargas/queries'

export function ResumenBarChart() {
  const { user } = useAuthStore()
  const { data: recargas } = useRecargasByVendedor(user?.id ?? '')
  const { data: compras } = useComprasByVendedor(user?.id ?? '')
  if (!user?.id) {
    return null
  }
  const totalRecargas =
    recargas?.reduce((acc, recarga) => acc + recarga.monto, 0) || 0
  const totalCompras = compras?.count || 0
  const data = [
    {
      name: 'Resumen',
      recargas: totalRecargas,
      compras: totalCompras,
    },
  ]
  return (
    <ResponsiveContainer width='100%' height={350}>
      <BarChart data={data}>
        <XAxis
          dataKey='name'
          stroke='#888888'
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke='#888888'
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `$${value}`}
        />
        <Legend />
        <Bar
          dataKey='recargas'
          fill='#10b981'
          radius={[4, 4, 0, 0]}
          name='Recargas'
        />
        <Bar
          dataKey='compras'
          fill='#ef4444'
          radius={[4, 4, 0, 0]}
          name='Compras'
        />
      </BarChart>
    </ResponsiveContainer>
  )
}
