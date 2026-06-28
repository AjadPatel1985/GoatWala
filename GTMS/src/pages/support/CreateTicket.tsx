import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { Button, Modal } from '@/components/ui'
import { createTicket, TicketPriority, TicketReceiverRole } from '@/services/supportService'

export function CreateTicketModal(props: {
  isOpen: boolean
  onClose: () => void
  onCreated?: () => void
}) {
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [priority, setPriority] = useState<Exclude<TicketPriority, ''>>('High')
  const [receiverRole] = useState<TicketReceiverRole>('admin')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!props.isOpen) return
    setTitle('')
    setMessage('')
    setPriority('High')
    // receiverRole is fixed as 'admin'
  }, [props.isOpen])

  return (
    <Modal
      isOpen={props.isOpen}
      onClose={() => {
        if (loading) return
        props.onClose()
      }}
      title="Create Ticket"
      size="sm"
      footer={
        <>
          <Button
            type="button"
            variant="ghost"
            className="min-w-[100px] rounded-[10px] border border-border bg-white text-primary"
            onClick={() => {
              if (loading) return
              props.onClose()
            }}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="min-w-[140px] rounded-[10px]"
            disabled={loading || !title.trim() || !message.trim()}
            onClick={async () => {
              const t = title.trim()
              const m = message.trim()
              if (!t || !m) {
                toast.warning('Please fill title and message')
                return
              }

              try {
                setLoading(true)
                await createTicket({
                  title: t,
                  message: m,
                  priority,
                  receiverRole,
                })
                toast.success('Ticket created')
                props.onClose()
                props.onCreated?.()
              } catch {
                toast.error('Failed to create ticket')
              } finally {
                setLoading(false)
              }
            }}
          >
            {loading ? 'Creating...' : 'Create'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-primary">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter ticket title"
            className="h-11 w-full rounded-[14px] border border-border bg-rectangle px-4 text-sm text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-primary">Message</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your issue..."
            className="min-h-[120px] w-full resize-none rounded-[14px] border border-border bg-rectangle px-4 py-3 text-sm text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-primary">Priority</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as Exclude<TicketPriority, ''>)}
            className="h-11 w-full rounded-[14px] border border-border bg-white px-3 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

       
      </div>
    </Modal>
  )
}

