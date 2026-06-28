import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, MessageCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Input } from '@/components/ui/Input'
import { Button, Pagination } from '@/components/ui'
import { toast } from 'react-toastify'
import { getAllTickets, TicketPriority, TicketStatus } from '@/services/supportService'
import { isAdminUser } from '@/services/authService'
import { BASE_URL_IMAGE } from '@/constants/api'
import profileFallback from '@/assets/employee-profile.png'
import { CreateTicketModal } from '@/pages/support/CreateTicket'

interface Ticket {
  id: string
  title: string
  message: string
  status: string
  priority: string
  createdByName: string
  createdByEmail: string
  createdByProfileImage?: string
  openDate?: string
  createdAt?: string
  hasUnread?: boolean
}

function formatDateOnly(iso?: string) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' })
}

function resolveProfileImageUrl(path?: string) {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  if (path.startsWith('/uploads/')) return `${BASE_URL_IMAGE}${path.replace('/uploads/', '')}`
  return `${BASE_URL_IMAGE}${path.replace(/^\/+/, '')}`
}

function statusClasses(status: string) {
  const s = (status || '').toLowerCase()
  if (s === 'open') return 'bg-brand-50 text-brand-700 border-brand-200'
  if (s === 'in progress') return 'bg-gold-50 text-gold-800 border-gold-200'
  if (s === 'closed') return 'bg-green-50 text-green-800 border-green-200'
  return 'bg-rectangle text-text-secondary border-border'
}

function priorityClasses(priority: string) {
  const p = (priority || '').toLowerCase()
  if (p === 'high') return 'bg-red-50 text-red-700 border-red-200'
  if (p === 'medium') return 'bg-gold-50 text-gold-800 border-gold-200'
  if (p === 'low') return 'bg-green-50 text-green-800 border-green-200'
  return 'bg-rectangle text-text-secondary border-border'
}

function SupportTicketCardSkeleton() {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[24px] border border-border bg-white shadow-card animate-pulse">
      <div className="px-4 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="h-10 w-10 shrink-0 rounded-full bg-border" />
            <div className="min-w-0 space-y-2">
              <div className="h-4 w-28 rounded bg-border" />
              <div className="h-3 w-36 rounded bg-border" />
            </div>
          </div>
          <div className="h-9 w-9 shrink-0 rounded-full bg-border" />
        </div>

        <div className="mt-3 space-y-2">
          <div className="h-4 w-3/4 rounded bg-border" />
          <div className="h-4 w-1/2 rounded bg-border" />
        </div>

        <div className="mt-2 space-y-1.5">
          <div className="h-3 w-full rounded bg-border" />
          <div className="h-3 w-[92%] rounded bg-border" />
          <div className="h-3 w-[80%] rounded bg-border" />
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <div className="h-6 w-20 rounded-full bg-border" />
          <div className="h-6 w-20 rounded-full bg-border" />
        </div>

        <div className="mt-3">
          <div className="h-6 w-36 rounded-full bg-border" />
        </div>
      </div>
    </article>
  )
}

export function SupportList() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [createOpen, setCreateOpen] = useState(false)

  const [searchQuery, setSearchQuery] = useState('')
  const [status, setStatus] = useState<TicketStatus>('')
  const [priority, setPriority] = useState<TicketPriority>('')

  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const limit = 10
  const canCreateTicket = !isAdminUser()

  useEffect(() => {
    setPage(1)
  }, [status, priority])

  const fetchTickets = useCallback(
    async (pageOverride?: number) => {
      const nextPage = pageOverride ?? page
      try {
        setLoading(true)
        const data = await getAllTickets({ status, priority, page: nextPage, limit })
        const list = data?.data?.tickets || data?.tickets || []
        const pagination = data?.data?.pagination || data?.pagination

        const mapped: Ticket[] = (list as any[]).map((t) => ({
          id: t._id ?? String(t.id ?? Date.now()),
          title: t.title ?? '',
          message: t.message ?? '',
          status: t.status ?? '',
          priority: t.priority ?? '',
          createdByName: t?.createdBy?.name ?? '-',
          createdByEmail: t?.createdBy?.email ?? '-',
          createdByProfileImage:
            t?.createdBy?.profileImage ??
            t?.createdBy?.profile_image ??
            t?.createdBy?.profilePic ??
            t?.createdBy?.profile_pic,
          openDate: t.openDate,
          createdAt: t.createdAt,
          hasUnread: Boolean(t.hasUnread),
        }))

        setTickets(mapped)
        setTotalPages(pagination?.totalPages ?? 1)
      } catch {
        toast.error('Failed to load tickets')
      } finally {
        setLoading(false)
      }
    },
    [limit, page, priority, status],
  )

  useEffect(() => {
    fetchTickets()
  }, [fetchTickets])

  // (note) keep this below the effect so it's still in scope for handlers

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return tickets
    return tickets.filter((t) => {
      return (
        t.title.toLowerCase().includes(q) ||
        t.message.toLowerCase().includes(q) ||
        t.createdByName.toLowerCase().includes(q) ||
        t.createdByEmail.toLowerCase().includes(q)
      )
    })
  }, [tickets, searchQuery])

  return (
    <div className="min-w-0 w-full max-w-full space-y-5 bg-rectangle p-3 sm:space-y-6 sm:p-4 md:p-5 lg:p-6 lg:max-w-[1600px]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-border bg-white text-text-secondary transition-colors hover:bg-rectangle hover:text-primary"
            aria-label="Back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-primary sm:text-2xl md:text-3xl">
              Support Tickets
            </h1>
            <p className="mt-1 text-xs text-text-secondary sm:text-sm">
              View and manage student support tickets.
            </p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:gap-3">
          <div className="relative w-full min-w-0 sm:min-w-[240px] sm:max-w-[320px]">
            <span
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
              aria-hidden
            >
              <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </span>
            <Input
              type="search"
              placeholder="Search tickets"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-[12px] border border-border bg-white pl-9 text-sm sm:h-11 sm:pl-10"
            />
          </div>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as TicketStatus)}
            className="h-10 w-full rounded-[12px] border border-border bg-white px-3 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:h-11 sm:w-[170px]"
            aria-label="Filter by status"
          >
            <option value="">All status</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Closed">Closed</option>
          </select>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TicketPriority)}
            className="h-10 w-full rounded-[12px] border border-border bg-white px-3 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:h-11 sm:w-[170px]"
            aria-label="Filter by priority"
          >
            <option value="">All priority</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          {canCreateTicket && (
            <Button
              type="button"
              className="h-10 min-h-10 rounded-[12px] px-4 text-[13px] font-semibold leading-none shadow-[0_2px_8px_rgba(33,31,84,0.12)] sm:h-11 sm:px-5 sm:text-[14px]"
              onClick={() => setCreateOpen(true)}
            >
              + Create Ticket
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 sm:gap-4 lg:gap-5">
        {loading && filteredTickets.length === 0 && (
          Array.from({ length: 8 }).map((_, idx) => (
            <SupportTicketCardSkeleton key={`support-ticket-skeleton-${idx}`} />
          ))
        )}
        {!loading && filteredTickets.length === 0 && (
          <div className="col-span-full flex justify-center py-10 text-sm text-text-secondary">
            No tickets found
          </div>
        )}

        {filteredTickets.map((t) => (
          <article
            key={t.id}
            className="flex h-full flex-col overflow-hidden rounded-[24px] border border-border bg-white shadow-card"
          >
            <div className="px-4 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-4">
              {/* Profile header */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={resolveProfileImageUrl(t.createdByProfileImage) || profileFallback}
                    onError={(e) => {
                      ;(e.currentTarget as HTMLImageElement).src = profileFallback
                    }}
                    alt={t.createdByName}
                    className="h-10 w-10 shrink-0 rounded-full border border-border bg-rectangle object-cover"
                    loading="lazy"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-primary">{t.createdByName}</p>
                    <p className="truncate text-xs text-text-secondary">{t.createdByEmail}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate(`/support/tickets/${t.id}`, {
                      state: { ticket: { id: t.id, title: t.title } },
                    })
                  }
                  className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-white text-text-secondary transition-colors hover:bg-rectangle hover:text-primary"
                  aria-label={t.hasUnread ? 'Open chat history (unread)' : 'Open chat history'}
                >
                  <MessageCircle className="h-4 w-4" />
                  {t.hasUnread && (
                    <span
                      className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"
                      aria-hidden
                    />
                  )}
                </button>
              </div>

              {/* Title */}
              <h2 className="mt-3 line-clamp-2 text-sm font-semibold text-primary sm:text-base">
                {t.title || 'Untitled'}
              </h2>

              {/* Message */}
              <p className="mt-2 line-clamp-3 text-[11px] leading-relaxed text-text-secondary sm:text-xs">
                {t.message || '-'}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusClasses(
                    t.status,
                  )}`}
                >
                  {t.status || '-'}
                </span>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${priorityClasses(
                    t.priority,
                  )}`}
                >
                  {t.priority || '-'}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-text-secondary">
                {t.openDate && (
                  <span className="rounded-full bg-white px-2.5 py-1 border border-border">
                    Open: <span className="font-semibold text-primary">{formatDateOnly(t.openDate)}</span>
                  </span>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={(p) => setPage(p)}
        className="pt-4"
      />

      {canCreateTicket && (
        <CreateTicketModal
          isOpen={createOpen}
          onClose={() => setCreateOpen(false)}
          onCreated={() => {
            setPage(1)
            fetchTickets(1)
          }}
        />
      )}
    </div>
  )
}

