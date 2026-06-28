import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MessageSquareText } from 'lucide-react'
import { toast } from 'react-toastify'
import { getTicketById, supportTicketReply, updateTicketStatus } from '@/services/supportService'
import { hasPermission } from '@/services/authService'
import { Button, Modal, Pagination } from '@/components/ui'

interface TicketHeaderInfo {
  id: string
  title: string
}

interface TicketDetails {
  id: string
  title: string
  message: string
  status: string
  priority: string
  createdByName: string
  createdByEmail: string
  openDate?: string
}

interface ReplyItem {
  id: string
  message: string
  repliedByName: string
  repliedByEmail: string
  replyDate?: string
}

function formatDateOnly(iso?: string) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' })
}

function formatDateTime(iso?: string) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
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

function TicketHeaderSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="flex flex-wrap items-center gap-2">
        <div className="h-6 w-20 rounded-full bg-border" />
        <div className="h-6 w-20 rounded-full bg-border" />
        <div className="h-6 w-28 rounded-full bg-border" />
      </div>
      <div className="rounded-[16px] border border-border bg-rectangle px-4 py-3">
        <div className="space-y-2">
          <div className="h-5 w-2/3 rounded bg-border" />
          <div className="h-3 w-full rounded bg-border" />
          <div className="h-3 w-[92%] rounded bg-border" />
          <div className="h-3 w-[80%] rounded bg-border" />
        </div>
      </div>
    </div>
  )
}

function ReplyBubbleSkeleton({ right = false }: { right?: boolean }) {
  return (
    <div className={`flex ${right ? 'justify-end' : 'justify-start'}`}>
      <div className="w-full max-w-[92%] rounded-[18px] border border-border bg-rectangle px-4 py-3 animate-pulse">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="h-9 w-9 shrink-0 rounded-full bg-border" />
            <div className="space-y-2">
              <div className="h-3 w-24 rounded bg-border" />
              <div className="h-3 w-14 rounded bg-border" />
            </div>
          </div>
          <div className="h-3 w-24 rounded bg-border" />
        </div>
        <div className="mt-2 space-y-1.5">
          <div className="h-3 w-full rounded bg-border" />
          <div className="h-3 w-[90%] rounded bg-border" />
        </div>
      </div>
    </div>
  )
}

export function SupportChatHistory() {
  const { ticketId } = useParams<{ ticketId: string }>()
  const location = useLocation()
  const navigate = useNavigate()
  const ticketFromState = (location.state as { ticket?: TicketHeaderInfo })?.ticket

  const [loading, setLoading] = useState(false)
  const [ticket, setTicket] = useState<TicketDetails | null>(null)
  const [replies, setReplies] = useState<ReplyItem[]>([])
  const [replyOpen, setReplyOpen] = useState(false)
  const [replyMessage, setReplyMessage] = useState('')
  const [replying, setReplying] = useState(false)
  const [closeOpen, setCloseOpen] = useState(false)
  const [closing, setClosing] = useState(false)

  const [page, setPage] = useState(1)
  const pageSize = 10
  const canReplyTicket = hasPermission('SUPPORT_TICKET_REPLY')
  const canCloseTicket = hasPermission('SUPPORT_TICKET_CLOSE')

  useEffect(() => {
    if (!ticketId) {
      toast.warning('Ticket not found.')
      navigate('/support/tickets', { replace: true })
    }
  }, [ticketId, navigate])

  const fetchTicket = useCallback(async () => {
    if (!ticketId) return
    try {
      setLoading(true)
      const data = await getTicketById(ticketId)
      const payload = data?.data ?? {}
      const t = payload?.ticket
      const r = payload?.replies ?? []

      const mappedTicket: TicketDetails | null = t
        ? {
            id: t._id ?? String(t.id ?? ticketId),
            title: t.title ?? ticketFromState?.title ?? '',
            message: t.message ?? '',
            status: t.status ?? '',
            priority: t.priority ?? '',
            createdByName: t?.createdBy?.name ?? '-',
            createdByEmail: t?.createdBy?.email ?? '-',
            openDate: t.openDate,
          }
        : null

      const mappedReplies: ReplyItem[] = (r as any[]).map((x) => ({
        id: x._id ?? String(x.id ?? Date.now()),
        message: x.message ?? '',
        repliedByName: x?.repliedBy?.name ?? '-',
        repliedByEmail: x?.repliedBy?.email ?? '-',
        replyDate: x.replyDate ?? x.createdAt,
      }))

      setTicket(mappedTicket)
      setReplies(mappedReplies)
    } catch {
      toast.error('Failed to load ticket details')
    } finally {
      setLoading(false)
    }
  }, [ticketFromState?.title, ticketId])

  useEffect(() => {
    fetchTicket()
  }, [fetchTicket])

  const totalPages = Math.max(1, Math.ceil(replies.length / pageSize))
  const paginatedReplies = useMemo(
    () => replies.slice((page - 1) * pageSize, page * pageSize),
    [replies, page],
  )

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
              Ticket Chat History
            </h1>
            
          </div>
        </div>
      </div>

      {/* Ticket details */}
      <div className="rounded-[24px] border border-border bg-white shadow-card">
        <div className="px-4 py-4 sm:px-5 sm:py-5">
          {loading && !ticket && (
            <TicketHeaderSkeleton />
          )}

          {!loading && !ticket && (
            <div className="py-10 text-center text-sm text-text-secondary">Ticket not found</div>
          )}

          {ticket && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
               
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${statusClasses(ticket.status)}`}>
                    {ticket.status || '-'}
                  </span>
                  <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${priorityClasses(ticket.priority)}`}>
                    {ticket.priority || '-'}
                  </span>
                  {ticket.openDate && (
                    <span className="inline-flex items-center rounded-full border border-border bg-rectangle px-2.5 py-1 text-xs font-medium text-text-secondary">
                      Open: <span className="ml-1 font-semibold text-primary">{formatDateOnly(ticket.openDate)}</span>
                    </span>
                  )}
                  {canCloseTicket && ticket.status?.toLowerCase() !== 'closed' && (
                    <Button
                      type="button"
                      className="rounded-full bg-red-600 hover:bg-red-700 px-4 py-2 text-xs"
                      onClick={() => setCloseOpen(true)}
                      disabled={!ticketId || closing}
                    >
                      Close Ticket
                    </Button>
                  )}
                </div>
              </div>

              <div className="rounded-[16px] border border-border bg-rectangle px-4 py-3">
                <h3 className="mb-2 text-base font-semibold text-primary sm:text-lg">
                  {ticket.title || 'Untitled'}
                </h3>
                <p className="text-sm text-primary leading-relaxed">{ticket.message || '-'}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Replies */}
      <div className="rounded-[24px] border border-border bg-white shadow-card">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rectangle text-primary">
              <MessageSquareText className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-primary">Replies</p>
              <p className="text-xs text-text-secondary">{replies.length} messages</p>
            </div>
          </div>
          {canReplyTicket && (
            <Button
              type="button"
              className="rounded-[12px] px-4"
              onClick={() => setReplyOpen(true)}
              disabled={!ticketId}
            >
              Reply
            </Button>
          )}
        </div>

        <div className="px-4 py-4 sm:px-5">
          {loading && replies.length === 0 && (
            <div className="space-y-3">
              <ReplyBubbleSkeleton />
              <ReplyBubbleSkeleton right />
              <ReplyBubbleSkeleton />
              <ReplyBubbleSkeleton right />
            </div>
          )}

          {!loading && replies.length === 0 && (
            <div className="py-10 text-center text-sm text-text-secondary">No replies yet</div>
          )}

          <div className="space-y-3">
            {paginatedReplies.map((r) => (
              <div key={r.id} className="flex">
                <div className="w-full rounded-[18px] border border-border bg-rectangle px-4 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-white text-xs font-bold text-primary">
                        {(r.repliedByName || '?')
                          .split(' ')
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((w) => w[0]?.toUpperCase())
                          .join('')}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-extrabold text-primary sm:text-sm">
                          {r.repliedByName}
                        </p>
                        <p className="text-[11px] font-medium text-text-secondary">
                          Reply
                        </p>
                      </div>
                    </div>
                    <p className="shrink-0 text-[11px] font-medium text-text-secondary">
                      {formatDateTime(r.replyDate)}
                    </p>
                  </div>
                  <p className="mt-2 text-sm text-primary leading-relaxed">{r.message || '-'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={(p) => setPage(p)}
          className="px-4 pb-4 sm:px-5"
        />
      </div>

      {canReplyTicket && (
        <Modal
          isOpen={replyOpen}
          onClose={() => {
            if (replying) return
            setReplyOpen(false)
            setReplyMessage('')
          }}
          title="Reply to ticket"
          size="sm"
          footer={
            <>
              <Button
                type="button"
                variant="ghost"
                className="min-w-[100px] rounded-[10px] border border-border bg-white text-primary"
                onClick={() => {
                  if (replying) return
                  setReplyOpen(false)
                  setReplyMessage('')
                }}
                disabled={replying}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="min-w-[140px] rounded-[10px]"
                disabled={replying || !ticketId || !replyMessage.trim()}
                onClick={async () => {
                  if (!ticketId) return
                  const msg = replyMessage.trim()
                  if (!msg) {
                    toast.warning('Please enter a reply message')
                    return
                  }

                  try {
                    setReplying(true)
                    await supportTicketReply({ ticketId, message: msg })
                    toast.success('Reply sent')
                    setReplyOpen(false)
                    setReplyMessage('')
                    setPage(1)
                    await fetchTicket()
                  } catch {
                    toast.error('Failed to send reply')
                  } finally {
                    setReplying(false)
                  }
                }}
              >
                {replying ? 'Sending...' : 'Send Reply'}
              </Button>
            </>
          }
        >
          <div className="space-y-2">
            <label className="block text-sm font-medium text-primary">Message</label>
            <textarea
              value={replyMessage}
              onChange={(e) => setReplyMessage(e.target.value)}
              placeholder="Type your reply..."
              className="min-h-[120px] w-full resize-none rounded-[14px] border border-border bg-rectangle px-4 py-3 text-sm text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </Modal>
      )}

      {canCloseTicket && (
        <Modal
          isOpen={closeOpen}
          onClose={() => {
            if (closing) return
            setCloseOpen(false)
          }}
          title="Close ticket"
          size="sm"
          footer={
            <>
              <Button
                type="button"
                variant="ghost"
                className="min-w-[100px] rounded-[10px] border border-border bg-white text-primary"
                onClick={() => {
                  if (closing) return
                  setCloseOpen(false)
                }}
                disabled={closing}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="min-w-[140px] rounded-[10px] bg-red-600 hover:bg-red-700"
                disabled={closing || !ticketId}
                onClick={async () => {
                  if (!ticketId) return
                  try {
                    setClosing(true)
                    await updateTicketStatus({ ticketId, status: 'Closed' })
                    toast.success('Ticket closed')
                    setCloseOpen(false)
                    await fetchTicket()
                  } catch {
                    toast.error('Failed to close ticket')
                  } finally {
                    setClosing(false)
                  }
                }}
              >
                {closing ? 'Closing...' : 'Close Ticket'}
              </Button>
            </>
          }
        >
          <p className="text-sm text-text-secondary">
            Are you sure you want to close this ticket? After closing, it will be marked as{' '}
            <span className="font-semibold text-primary">Closed</span>.
          </p>
        </Modal>
      )}
    </div>
  )
}

