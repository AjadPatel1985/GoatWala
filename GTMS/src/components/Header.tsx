import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import profileFallback from '@/assets/employee-profile.png'
import { BASE_URL_IMAGE } from '@/constants/api'
import { logoutUser, clearAuth } from '@/services/authService'
import { cn } from '@/utils/cn'

interface AuthUser {
  name?: string
  email?: string
  profileImage?: string
  profile_image?: string
  avatar?: string
  image?: string
}

function resolveHeaderAvatarUrl(raw: string | null | undefined): string | null {
  if (!raw?.trim()) return null
  const s = raw.trim()
  if (s.startsWith('http') || s.startsWith('data:') || s.startsWith('blob:')) return s
  return `${BASE_URL_IMAGE}${s.replace(/^\//, '')}`
}

interface HeaderProps {
  onMenuClick: () => void
}

export function Header({ onMenuClick }: HeaderProps) {
  const navigate = useNavigate()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [profileImageError, setProfileImageError] = useState(false)
  const [logoutLoading, setLogoutLoading] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      const stored = localStorage.getItem('authUser')
      if (stored) {
        const parsed = JSON.parse(stored) as AuthUser
        setUser(parsed)
      } else {
        setUser(null)
      }
    } catch {
      setUser(null)
    }
  }, [])

  useEffect(() => {
    function syncFromStorage() {
      try {
        const stored = localStorage.getItem('authUser')
        if (stored) {
          const parsed = JSON.parse(stored) as AuthUser
          setUser(parsed)
          setProfileImageError(false)
        } else {
          setUser(null)
        }
      } catch {
        setUser(null)
      }
    }

    window.addEventListener('authUserUpdated', syncFromStorage)
    window.addEventListener('storage', syncFromStorage)

    return () => {
      window.removeEventListener('authUserUpdated', syncFromStorage)
      window.removeEventListener('storage', syncFromStorage)
    }
  }, [])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false)
      }
    }
    if (profileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [profileMenuOpen])

  const displayName = user?.name ?? 'User'
  const displayEmail = user?.email ?? 'No email'
  const rawProfileImage =
    user?.profileImage ??
    user?.profile_image ??
    user?.avatar ??
    user?.image ??
    null
  const profileImageUrl = rawProfileImage ? resolveHeaderAvatarUrl(rawProfileImage) : null
  const showFallbackImage = !profileImageUrl || profileImageError

  useEffect(() => {
    setProfileImageError(false)
  }, [profileImageUrl])

  const handleLogout = async () => {
    setProfileMenuOpen(false)
    setLogoutLoading(true)

    try {
      await logoutUser()
    } catch {
      toast.error('Logged out locally. Session may still be active on the server.')
    } finally {
      clearAuth()
      setUser(null)
      setLogoutLoading(false)
      navigate('/login', { replace: true })
    }
  }

  const handleViewProfile = () => {
    setProfileMenuOpen(false)
    navigate('/profile')
  }

  return (
    <header className="sticky top-0 z-30 h-[66px] min-h-[66px] bg-white border-b border-brand-200/80">
      <div className="flex h-full min-w-0 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-primary hover:bg-white/80 focus:outline-none focus:ring-2 focus:ring-primary/20"
          aria-label="Open menu"
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
            <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
          </svg>
        </button>

        <div className="ml-auto flex min-w-0 items-center gap-3 sm:gap-5">
          <div className="hidden sm:flex flex-col items-end min-w-0 max-w-[180px] lg:max-w-[220px]">
            <span className="text-base font-medium text-primary leading-tight truncate w-full text-right">
              {displayName}
            </span>
            <span className="text-sm text-text-secondary leading-tight truncate w-full text-right">
              {displayEmail}
            </span>
          </div>

          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={() => setProfileMenuOpen((open) => !open)}
              className="w-10 h-10 rounded-full bg-border flex items-center justify-center text-primary hover:bg-white/80 focus:outline-none focus:ring-2 focus:ring-primary/20 overflow-hidden shrink-0 border border-border"
              aria-label="Profile menu"
              aria-expanded={profileMenuOpen}
              aria-haspopup="true"
            >
              {showFallbackImage ? (
                <img
                  src={profileFallback}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={profileImageUrl!}
                  alt=""
                  className="w-full h-full object-cover"
                  onError={() => setProfileImageError(true)}
                />
              )}
            </button>

            {profileMenuOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-52 rounded-[26px] border border-border bg-rectangle py-2 px-2 shadow-lg z-50"
                role="menu"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleViewProfile}
                  className={cn(
                    'flex w-full items-center gap-3 min-h-[40px] rounded-[45px] px-4 py-2 text-sm font-medium',
                    'bg-rectangle text-primary hover:bg-border/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2'
                  )}
                >
                  <span className="shrink-0 text-secondary">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
                      <path
                        fillRule="evenodd"
                        d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </span>
                  <span className="truncate">View Profile</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  disabled={logoutLoading}
                  className={cn(
                    'mt-1 flex w-full items-center gap-3 min-h-[40px] rounded-[45px] px-4 py-2 text-sm font-medium',
                    'bg-rectangle text-red-600 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2',
                    logoutLoading && 'opacity-60 cursor-not-allowed'
                  )}
                >
                  <span className="shrink-0">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
                      <path d="M3 4a1 1 0 011-1h6a1 1 0 110 2H5v10h5a1 1 0 110 2H4a1 1 0 01-1-1V4z" />
                      <path d="M13.293 7.293a1 1 0 011.414 0L18 10.586l-3.293 3.293a1 1 0 01-1.414-1.414L14.586 11H9a1 1 0 110-2h5.586l-1.293-1.293a1 1 0 010-1.414z" />
                    </svg>
                  </span>
                  <span className="truncate">{logoutLoading ? 'Logging out...' : 'Logout'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
