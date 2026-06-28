import { useEffect, useMemo, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { cn } from '@/utils/cn'
import { adminPanelLabel, logoSrc, projectName } from '@/constants/branding'
import { PERMISSIONS } from '@/constants/roles'
import { hasPermission } from '@/services/authService'

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: 'dashboard', permission: PERMISSIONS.DASHBOARD_VIEW },
  { path: '/users', label: 'Users', icon: 'users', permission: PERMISSIONS.USERS_MANAGE },
  { path: '/roles', label: 'Roles', icon: 'roles', permission: PERMISSIONS.ROLES_MANAGE },
  { path: '/categories', label: 'Categories', icon: 'categories', permission: PERMISSIONS.CATEGORIES_MANAGE },
  { path: '/products', label: 'Products', icon: 'products', permission: PERMISSIONS.PRODUCTS_MANAGE },
  { path: '/blogs', label: 'Blogs', icon: 'blogs', permission: PERMISSIONS.BLOGS_MANAGE, permissionAlt: PERMISSIONS.BLOGS_VIEW },
  { path: '/hero-slides', label: 'Hero banners', icon: 'hero', permission: PERMISSIONS.HERO_MANAGE },
  { path: '/orders', label: 'Orders', icon: 'orders', permission: PERMISSIONS.ORDERS_MANAGE },
  { path: '/coupons', label: 'Coupons', icon: 'coupon', permission: PERMISSIONS.COUPONS_MANAGE },
  { path: '/inventory', label: 'Inventory', icon: 'inventory', permission: PERMISSIONS.INVENTORY_MANAGE },
  { path: '/returns', label: 'Returns', icon: 'returns', permission: PERMISSIONS.RETURNS_MANAGE },
  { path: '/contacts', label: 'Contacts', icon: 'contacts', permission: PERMISSIONS.CONTACTS_MANAGE },
  { path: '/subscriptions', label: 'Subscriptions', icon: 'subscriptions', permission: PERMISSIONS.SUBSCRIPTIONS_MANAGE, permissionAlt: PERMISSIONS.SUBSCRIPTIONS_VIEW },
  { path: '/notifications', label: 'Notifications', icon: 'bell', permission: PERMISSIONS.NOTIFICATIONS_SEND },
  { path: '/support/tickets', label: 'Support Tickets', icon: 'ticket', permission: PERMISSIONS.SUPPORT_MANAGE },
  { path: '/audit-logs', label: 'Audit Logs', icon: 'audit', permission: PERMISSIONS.AUDIT_VIEW },
] as const

type NavItem = (typeof navItems)[number]

function canSeeNavItem(item: NavItem): boolean {
  if (hasPermission(item.permission)) return true
  if ("permissionAlt" in item && item.permissionAlt && hasPermission(item.permissionAlt)) return true
  return false
}

const iconMap: Record<string, React.ReactNode> = {
  dashboard: (
    <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
      <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
    </svg>
  ),
  users: (
    <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
      <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
    </svg>
  ),
  categories: (
    <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
      <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
    </svg>
  ),
  products: (
    <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
      <path
        fillRule="evenodd"
        d="M10 2L3 6v8l7 4 7-4V6l-7-4zm0 2.18l4.9 2.8v5.04L10 14.82 5.1 12.02V6.98L10 4.18z"
        clipRule="evenodd"
      />
    </svg>
  ),
  blogs: (
    <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
      <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h9a2 2 0 002-2V8l-4-5H4zm2 3h4v1H6V6zm0 3h8v1H6V9zm0 3h8v1H6v-1z" />
    </svg>
  ),
  hero: (
    <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
      <path d="M4 5a2 2 0 012-2h8a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm2 0v10h8V5H6zm2 2h4v6H8V7z" />
    </svg>
  ),
  orders: (
    <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
      <path d="M5 3a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V7.5a1 1 0 00-.293-.707l-3.5-3.5A1 1 0 0012.5 3H5zm7 1.414L15.586 8H13a1 1 0 01-1-1V4.414zM7 10a1 1 0 100 2h6a1 1 0 100-2H7zm0 3a1 1 0 100 2h6a1 1 0 100-2H7z" />
    </svg>
  ),
  user: (
    <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
    </svg>
  ),
  ticket: (
    <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
      <path
        fillRule="evenodd"
        d="M4 4a2 2 0 00-2 2v1a1 1 0 001 1 2 2 0 110 4 1 1 0 00-1 1v1a2 2 0 002 2h12a2 2 0 002-2v-1a1 1 0 00-1-1 2 2 0 110-4 1 1 0 001-1V6a2 2 0 00-2-2H4zm7 3a1 1 0 10-2 0v.5a1 1 0 102 0V7zm0 3a1 1 0 10-2 0v.5a1 1 0 102 0V10zm0 3a1 1 0 10-2 0v.5a1 1 0 102 0V13z"
        clipRule="evenodd"
      />
    </svg>
  ),
  contacts: (
    <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
      <path
        fillRule="evenodd"
        d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.01-3.03A6.841 6.841 0 012 10c0-3.866 3.582-7 8-7s8 3.134 8 7zm-11-1a1 1 0 100 2h6a1 1 0 100-2H7zm0-3a1 1 0 100 2h6a1 1 0 100-2H7z"
        clipRule="evenodd"
      />
    </svg>
  ),
  subscriptions: (
    <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
      <path d="M2.94 5.5A2 2 0 014.8 4h10.4a2 2 0 011.86 1.5L10 9.9 2.94 5.5zM2.8 7.74V14a2 2 0 002 2h10.4a2 2 0 002-2V7.74l-6.67 4.17a1 1 0 01-1.06 0L2.8 7.74z" />
    </svg>
  ),
  bell: (
    <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
      <path d="M2.94 6.5A2 2 0 014.8 5h10.4a2 2 0 011.86 1.5L10 11 2.94 6.5zM2 8.2V15a2 2 0 002 2h12a2 2 0 002-2V8.2l-7 4.38a1 1 0 01-1 0L2 8.2z" />
    </svg>
  ),
  coupon: (
    <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
      <path d="M3 6a2 2 0 012-2h10a2 2 0 012 2v2a1 1 0 010 2v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a1 1 0 010-2V6zm6-1a1 1 0 00-1 1v8a1 1 0 102 0V6a1 1 0 00-1-1z" />
    </svg>
  ),
  inventory: (
    <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
      <path d="M2 5a2 2 0 012-2h12a2 2 0 012 2v1H2V5zm0 3h16v7a2 2 0 01-2 2H4a2 2 0 01-2-2V8zm4 2a1 1 0 000 2h8a1 1 0 100-2H6z" />
    </svg>
  ),
  returns: (
    <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
      <path d="M3 3a1 1 0 011 1v2h9a4 4 0 110 8H7a1 1 0 110-2h6a2 2 0 100-4H4v2a1 1 0 11-2 0V4a1 1 0 011-1z" />
    </svg>
  ),
  audit: (
    <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
      <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 4a1 1 0 10-2 0v5a1 1 0 00.293.707l3 3a1 1 0 001.414-1.414L11 10.586V6z" />
    </svg>
  ),
  roles: (
    <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
      <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
    </svg>
  ),
}

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const [isLg, setIsLg] = useState(false)

  const visibleNavItems = useMemo(
    () => navItems.filter((item) => canSeeNavItem(item)),
    [],
  )

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const apply = () => setIsLg(mq.matches)
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [])

  return (
    <>
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-[280px] max-w-[85vw] sm:max-w-[280px] bg-white border-r border-border flex flex-col transition-[transform] duration-300 ease-out shrink-0',
          'lg:translate-x-0 lg:static lg:z-auto lg:max-w-none',
          isOpen ? 'translate-x-0 shadow-xl lg:shadow-none' : '-translate-x-full',
          !isOpen && 'pointer-events-none lg:pointer-events-auto',
        )}
        aria-label="Main navigation"
        aria-hidden={isLg ? false : !isOpen}
      >
        <div className="relative flex flex-col items-center justify-center gap-2 p-5 shrink-0 sm:p-6">
          <img
            src={logoSrc}
            alt={projectName}
            className="h-auto w-full max-w-[200px] shrink-0 rounded-lg object-contain"
            width={200}
            height={120}
          />
          <p className="text-center text-[11px] font-medium uppercase tracking-wider text-brand-600">{adminPanelLabel}</p>
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-lg text-primary hover:bg-rectangle focus:outline-none focus:ring-2 focus:ring-primary/20 lg:hidden"
            aria-label="Close menu"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-3 lg:px-4" aria-label="Dashboard menu">
          <ul className="space-y-1" role="list">
            {visibleNavItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) => {
                    const active = isActive
                    return cn(
                      'flex items-center gap-3 min-h-[44px] px-4 py-3 rounded-[45px] text-base font-medium transition-colors',
                      'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                      active
                        ? 'bg-brand-900 text-white'
                        : 'bg-brand-50 text-brand-900 hover:bg-brand-100'
                    )
                  }}
                  end={item.path === '/dashboard'}
                >
                  {({ isActive }) => {
                    const active = isActive
                    return (
                      <>
                        <span className={cn('shrink-0', !active && 'text-secondary')}>
                          {iconMap[item.icon]}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </>
                    )
                  }}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  )
}
