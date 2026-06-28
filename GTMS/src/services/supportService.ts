import api from '@/api/axios'
import { ENDPOINTS } from '@/constants/api'

export type TicketStatus = '' | 'Open' | 'In Progress' | 'Closed'
export type TicketPriority = '' | 'Low' | 'Medium' | 'High'
export type TicketReceiverRole = 'admin'

export const getAllTickets = async (params: {
  status?: TicketStatus
  priority?: TicketPriority
  page: number
  limit: number
}) => {
  const response = await api.get(ENDPOINTS.support.tickets, {
    params: {
      status: params.status ?? '',
      priority: params.priority ?? '',
      page: params.page,
      limit: params.limit,
    },
  })

  return response.data
}

export const getTicketById = async (ticketId: string) => {
  const response = await api.get(`${ENDPOINTS.support.ticketById}/${ticketId}`)
  return response.data
}

export const supportTicketReply = async (payload: { ticketId: string; message: string }) => {
  const response = await api.post(ENDPOINTS.support.ticketReply, {
    ticketId: payload.ticketId,
    message: payload.message,
  })
  return response.data
}

export const updateTicketStatus = async (payload: { ticketId: string; status: string }) => {
  const response = await api.put(`${ENDPOINTS.support.ticketStatus}/${payload.ticketId}/status`, {
    status: payload.status,
  })
  return response.data
}

export const createTicket = async (payload: {
  title: string
  message: string
  priority: Exclude<TicketPriority, ''>
  receiverRole: TicketReceiverRole
}) => {
  const response = await api.post(ENDPOINTS.support.tickets, {
    title: payload.title,
    message: payload.message,
    priority: payload.priority,
    receiverRole: payload.receiverRole,
  })
  return response.data
}
