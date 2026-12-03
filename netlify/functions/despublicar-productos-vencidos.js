/**
 * Barrido de productos vencidos, cada 15 minutos.
 *
 * Vive en Netlify (no en el cliente) para que las lecturas del panel del
 * proveedor no hagan SELECT + UPDATE de vencimientos. La lógica está en la RPC
 * `despublicar_productos_vencidos` (supabase/migrations/20261203_...).
 */

export const config = {
  schedule: '*/15 * * * *',
}

export default async function handler() {
  try {
    const supabaseUrl =
      process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !serviceRoleKey) {
      console.error(
        'Faltan SUPABASE_URL/VITE_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en el entorno.',
      )
      return { statusCode: 500 }
    }

    const response = await fetch(
      `${supabaseUrl}/rest/v1/rpc/despublicar_productos_vencidos`,
      {
        method: 'POST',
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          'Content-Type': 'application/json',
        },
        body: '{}',
      },
    )

    if (!response.ok) {
      const detail = await response.text()
      console.error(
        `despublicar_productos_vencidos falló (${response.status}): ${detail}`,
      )
      return { statusCode: 502 }
    }

    const actualizados = await response.json()
    console.log(`Productos despublicados: ${actualizados}`)

    return { statusCode: 200 }
  } catch (error) {
    console.error('Error en despublicar-productos-vencidos:', error)
    return { statusCode: 500 }
  }
}
