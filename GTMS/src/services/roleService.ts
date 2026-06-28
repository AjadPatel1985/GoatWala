import api from '@/api/axios'
import { ENDPOINTS } from '@/constants/api'

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T
  return (body?.data ?? body) as T
}

export interface RoleDto {
  key: string
  label: string
  permissions: string[]
}

export async function listRoles() {
  const res = await api.get(ENDPOINTS.store.roles)
  const data = unwrap<{ roles?: RoleDto[] }>(res)
  return Array.isArray(data.roles) ? data.roles : []
}

