import {
  IconAdjustments,
  IconArrowBigDownLines,
  IconArrowBigUpLines,
  IconArtboard,
  IconBuildingStore,
  IconChartBar,
  IconPackages,
  IconShoppingCart,
  IconStack3,
  IconStackPop,
  IconTags,
  IconUsers,
  IconVersions,
  IconWallet,
} from '@tabler/icons-react'
import {
  type NavGroup,
  type NavItem,
  type NavLink,
  type SidebarData,
  type UserRole,
} from '../types'

// Utility function to check if user has access to a navigation item
export const hasRoleAccess = (
  userRole: UserRole,
  allowedRoles?: UserRole[]
): boolean => {
  if (!allowedRoles || allowedRoles.length === 0) {
    return true // If no roles specified, everyone has access
  }
  return allowedRoles.includes(userRole)
}

// Filter navigation items based on user role
export const filterNavItemsByRole = (
  items: NavItem[],
  userRole: UserRole
): NavItem[] => {
  return items
    .filter((item) => {
      // Check if the item itself has role restrictions
      if (!hasRoleAccess(userRole, item.roles)) {
        return false
      }

      // If it's a collapsible item with sub-items, filter those too
      if (item.items) {
        const filteredSubItems = item.items.filter((subItem) =>
          hasRoleAccess(userRole, subItem.roles)
        )
        return filteredSubItems.length > 0
      }

      return true
    })
    .map((item) => {
      // If it's a collapsible item, filter its sub-items
      if (item.items) {
        return {
          ...item,
          items: item.items.filter((subItem) =>
            hasRoleAccess(userRole, subItem.roles)
          ),
        }
      }
      return item
    })
}

// Filter navigation groups based on user role
export const filterNavGroupsByRole = (
  groups: NavGroup[],
  userRole: UserRole
): NavGroup[] => {
  return groups
    .filter((group) => {
      // Check if the group itself has role restrictions
      if (!hasRoleAccess(userRole, group.roles)) {
        return false
      }

      // Filter items within the group
      const filteredItems = filterNavItemsByRole(group.items, userRole)
      return filteredItems.length > 0
    })
    .map((group) => ({
      ...group,
      items: filterNavItemsByRole(group.items, userRole),
    }))
}

// Base navigation configuration
const baseNavGroups: NavGroup[] = [
  {
    title: 'Tienda',
    roles: ['admin', 'registered', 'seller', 'provider'],
    items: [
      {
        title: 'Ir a la Tienda',
        shortTitle: 'Tienda',
        url: '/',
        icon: IconBuildingStore,
        roles: ['admin', 'registered', 'seller', 'provider'],
      },
    ],
  },
  {
    title: 'Vendedor',
    roles: ['seller'],
    items: [
      {
        title: 'Dashboard',
        url: '/dashboard',
        icon: IconArtboard,
        roles: ['seller'],
      },
      {
        title: 'Compras',
        url: '/compras',
        icon: IconShoppingCart,
        roles: ['seller'],
      },
      {
        title: 'Recargas',
        url: '/recargas',
        icon: IconArrowBigUpLines,
        roles: ['seller'],
      },
    ],
  },
  {
    title: 'Proveedor',
    roles: ['provider'],
    items: [
      {
        title: 'Productos',
        url: '/proveedor/productos',
        icon: IconPackages,
        roles: ['provider'],
      },
      {
        title: 'Stock',
        url: '/proveedor/stock',
        icon: IconStack3,
        roles: ['provider'],
      },
      {
        title: 'Pedidos',
        url: '/proveedor/pedidos',
        icon: IconStackPop,
        roles: ['provider'],
      },
      {
        title: 'Billetera',
        url: '/proveedor/billetera',
        icon: IconWallet,
        roles: ['provider'],
      },
    ],
  },
  {
    title: 'Administración',
    roles: ['admin'],
    items: [
      {
        title: 'Recargas',
        url: '/admin/recargas',
        icon: IconArrowBigUpLines,
        roles: ['admin'],
      },
      {
        title: 'Retiros',
        url: '/admin/retiros',
        icon: IconArrowBigDownLines,
        roles: ['admin'],
      },
      {
        title: 'Usuarios',
        url: '/admin/users',
        icon: IconUsers,
        roles: ['admin'],
      },

      {
        title: 'Productos',
        url: '/admin/productos',
        icon: IconPackages,
        roles: ['admin'],
      },
      {
        title: 'Compras',
        url: '/admin/compras',
        icon: IconShoppingCart,
        roles: ['admin'],
      },
      {
        title: 'Billeteras',
        url: '/admin/billeteras',
        icon: IconVersions,
        roles: ['admin'],
      },
    ],
  },
  {
    title: 'Web',
    roles: ['admin'],
    items: [
      {
        title: 'Categorías ',
        url: '/admin/categories',
        icon: IconTags,
        roles: ['admin'],
      },
      {
        title: 'Billetera',
        url: '/admin/mi-billetera',
        icon: IconWallet,
        roles: ['admin'],
      },
      {
        title: 'Configuración',
        url: '/admin/settings',
        icon: IconAdjustments,
        roles: ['admin'],
      },
      {
        title: 'Reportes',
        url: '/admin/reportes-globales',
        icon: IconChartBar,
        roles: ['admin'],
      },
    ],
  },
  {
    title: 'Referidos',
    roles: ['seller', 'provider'],
    items: [
      {
        title: 'Mis Referidos',
        url: '/referidos',
        icon: IconUsers,
        roles: ['seller', 'provider'],
      },
    ],
  },
  // {
  //   title: 'Pages',
  //   roles: ['admin', 'seller', 'provider'],
  //   items: [
  //     {
  //       title: 'Auth',
  //       icon: IconLockAccess,
  //       roles: ['admin', 'seller', 'provider'],
  //       items: [
  //         {
  //           title: 'Sign In',
  //           url: '/sign-in',
  //           roles: ['admin', 'seller', 'provider'],
  //         },
  //         {
  //           title: 'Sign In (2 Col)',
  //           url: '/sign-in-2',
  //           roles: ['admin', 'seller', 'provider'],
  //         },
  //         {
  //           title: 'Sign Up',
  //           url: '/sign-up',
  //           roles: ['admin', 'seller', 'provider'],
  //         },
  //         {
  //           title: 'Forgot Password',
  //           url: '/forgot-password',
  //           roles: ['admin', 'seller', 'provider'],
  //         },
  //         {
  //           title: 'OTP',
  //           url: '/otp',
  //           roles: ['admin', 'seller', 'provider'],
  //         },
  //       ],
  //     },
  //     {
  //       title: 'Errors',
  //       icon: IconBug,
  //       roles: ['admin', 'seller', 'provider'],
  //       items: [
  //         {
  //           title: 'Unauthorized',
  //           url: '/401',
  //           icon: IconLock,
  //           roles: ['admin', 'seller', 'provider'],
  //         },
  //         {
  //           title: 'Forbidden',
  //           url: '/403',
  //           icon: IconUserOff,
  //           roles: ['admin', 'seller', 'provider'],
  //         },
  //         {
  //           title: 'Not Found',
  //           url: '/404',
  //           icon: IconError404,
  //           roles: ['admin', 'seller', 'provider'],
  //         },
  //         {
  //           title: 'Internal Server Error',
  //           url: '/500',
  //           icon: IconServerOff,
  //           roles: ['admin', 'seller', 'provider'],
  //         },
  //         {
  //           title: 'Maintenance Error',
  //           url: '/503',
  //           icon: IconBarrierBlock,
  //           roles: ['admin', 'seller', 'provider'],
  //         },
  //       ],
  //     },
  //   ],
  // },
  // {
  //   title: 'Otros',
  //   roles: ['admin', 'seller', 'provider'],
  //   items: [
  //     {
  //       title: 'Configuración',
  //       icon: IconSettings,
  //       roles: ['admin', 'seller', 'provider'],
  //       items: [
  //         {
  //           title: 'Perfil',
  //           url: '/settings',
  //           icon: IconUserCog,
  //           roles: ['admin', 'seller', 'provider'],
  //         },
  //         {
  //           title: 'Cuenta',
  //           url: '/settings/account',
  //           icon: IconTool,
  //           roles: ['admin', 'seller', 'provider'],
  //         },
  //         {
  //           title: 'Apariencia',
  //           url: '/settings/appearance',
  //           icon: IconPalette,
  //           roles: ['admin', 'seller', 'provider'],
  //         },
  //         {
  //           title: 'Notificaciones',
  //           url: '/settings/notifications',
  //           icon: IconNotification,
  //           roles: ['admin', 'seller', 'provider'],
  //         },
  //         {
  //           title: 'Pantalla',
  //           url: '/settings/display',
  //           icon: IconBrowserCheck,
  //           roles: ['admin', 'seller', 'provider'],
  //         },
  //       ],
  //     },
  //     {
  //       title: 'Centro de Ayuda',
  //       url: '/help-center',
  //       icon: IconHelp,
  //       roles: ['admin', 'seller', 'provider'],
  //     },
  //   ],
  // },
]

// Datos mínimos del usuario que consume el sidebar. El store entrega la fila
// de `usuarios`, que no tiene los mismos nombres de campo que la vista.
interface SidebarUserInput {
  id?: string | null
  nombre?: string | null
  apellido?: string | null
  avatar?: string | null
  telefono?: string | null
  rol?: string | null
  balance?: number | null
  created_at?: string | null
  updated_at?: string | null
}

// Function to get sidebar data based on user role and user data
export const getSidebarData = (
  userRole: UserRole = 'registered',
  user?: SidebarUserInput | null
): SidebarData => {
  const filteredGroups = filterNavGroupsByRole(baseNavGroups, userRole)

  return {
    user: {
      id: user?.id || '',
      nombre: user?.nombre || '',
      avatar: user?.avatar || '',
      rol: (user?.rol as UserRole) || userRole,
      apellido: user?.apellido || '',
      telefono: user?.telefono || '',
      balance: user?.balance || 0,
      created_at: user?.created_at || '',
      updated_at: user?.updated_at || '',
    },
    navGroups: filteredGroups,
  }
}

// Function to get navigation groups only (without user data)
export const getNavGroups = (userRole: UserRole = 'registered') => {
  return filterNavGroupsByRole(baseNavGroups, userRole)
}

// URLs que se muestran como tabs inferiores. El resto de la navegación del
// rol entra en el menú "Más". Los roles sin configuración no muestran tabs.
const bottomTabUrls: Partial<Record<UserRole, string[]>> = {
  seller: ['/', '/compras', '/recargas'],
}

// Function to split the role navigation into bottom tabs and the "Más" menu
export const getBottomTabs = (
  userRole: UserRole
): { tabs: NavLink[]; more: NavLink[] } | null => {
  const primaryUrls = bottomTabUrls[userRole]
  if (!primaryUrls) return null

  const links = filterNavGroupsByRole(baseNavGroups, userRole)
    .flatMap((group) => group.items)
    .filter((item): item is NavLink => Boolean(item.url))

  return {
    tabs: primaryUrls
      .map((url) => links.find((item) => item.url === url))
      .filter((item): item is NavLink => Boolean(item)),
    more: links.filter((item) => !primaryUrls.includes(item.url as string)),
  }
}

// Default export for backward compatibility - only navigation groups
export const sidebarData = getNavGroups('registered')
