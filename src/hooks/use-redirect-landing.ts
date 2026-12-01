import { useQuery } from '@tanstack/react-query'
import { useNavigate, useLocation } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { getConfiguracionActual } from '@/features/landing/services'

/**
 * Redirige al usuario a la URL default configurada por el admin
 * (configuracion.redirect_landing_url). Se ejecuta una sola vez por montaje
 * para no bloquear la navegación posterior dentro de la app.
 *
 * @param isAuthenticated - si el usuario ya tiene sesión. Cuando es true y el
 *   default configurado es '/sign-in', se usa '/' en su lugar para no enviar
 *   a un usuario autenticado al login.
 */
export function useRedirectLanding(isAuthenticated = false) {
  const navigate = useNavigate()
  const location = useLocation()
  const hasRedirected = useRef(false)

  const { data: configuracion, isLoading } = useQuery({
    queryKey: ['redirect-landing-url'],
    queryFn: getConfiguracionActual,
    staleTime: 1000 * 60 * 5,
  })

  useEffect(() => {
    if (isLoading || hasRedirected.current) return

    const target = configuracion?.redirect_landing_url
    if (!target) return

    // Usuario autenticado nunca debe aterrizar en /sign-in
    const finalTarget = isAuthenticated && target === '/sign-in' ? '/' : target

    if (location.pathname !== finalTarget) {
      navigate({ to: finalTarget, replace: true })
      hasRedirected.current = true
    }
  }, [isLoading, configuracion?.redirect_landing_url, isAuthenticated, location.pathname, navigate])
}
