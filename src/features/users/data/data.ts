import {
  IconCash,
  IconUsersGroup,
  IconUserShield,
  IconUser,
} from '@tabler/icons-react'

/**
 * Ids de columna de la tabla de usuarios. Son el contrato compartido entre
 * `components/users-columns.tsx`, los filtros del toolbar y
 * `hooks/use-users-tabla.ts`, que los traduce a parámetros del RPC.
 */
export const USERS_COLUMNS = {
  usuario: 'usuario',
  rol: 'rol',
} as const

export const callTypes = new Map<string, string>([
  ['active', 'bg-teal-100/30 text-teal-900 dark:text-teal-200 border-teal-200'],
  ['inactive', 'bg-neutral-300/40 border-neutral-300'],
  ['invited', 'bg-sky-200/40 text-sky-900 dark:text-sky-100 border-sky-300'],
  [
    'suspended',
    'bg-destructive/10 dark:bg-destructive/50 text-destructive dark:text-primary border-destructive/10',
  ],
])

export const userTypes = [
  {
    label: 'Administrador',
    value: 'admin',
    icon: IconUserShield,
  },
  {
    label: 'Proveedor',
    value: 'provider',
    icon: IconUsersGroup,
  },
  {
    label: 'Vendedor',
    value: 'seller',
    icon: IconCash,
  },
  {
    label: 'Registrado',
    value: 'registered',
    icon: IconUser,
  },
  {
    label: 'Moderador',
    value: 'moderador',
    icon: IconUserShield,
  },
] as const
