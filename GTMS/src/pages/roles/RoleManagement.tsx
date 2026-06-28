import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { listRoles, type RoleDto } from '@/services/roleService'
import { listAuthUsers, updateUserByAdmin, type AuthUserListItem } from '@/services/authService'
import { ALL_USER_ROLES, ROLE_LABELS, type UserRole } from '@/constants/roles'
import { Button } from '@/components/ui'

export function RoleManagement() {
  const [roles, setRoles] = useState<RoleDto[]>([])
  const [users, setUsers] = useState<AuthUserListItem[]>([])
  const [savingId, setSavingId] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      try {
        const [r, u] = await Promise.all([listRoles(), listAuthUsers({ page: 1, limit: 100 })])
        setRoles(r)
        setUsers(u.users)
      } catch {
        toast.error('Failed to load roles/users.')
      }
    })()
  }, [])

  const changeRole = async (u: AuthUserListItem, role: UserRole) => {
    setSavingId(u._id)
    try {
      await updateUserByAdmin(u._id, {
        name: u.name,
        email: u.email,
        role,
        isActive: u.isActive !== false,
      })
      setUsers((prev) => prev.map((x) => (x._id === u._id ? { ...x, activeRoleName: role } : x)))
      toast.success('Role updated.')
    } catch {
      toast.error('Failed to update role.')
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="min-w-0 space-y-6">
      <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">Role & Permission</h1>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="text-base font-semibold text-slate-900">Available Roles</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          {(roles.length ? roles : ALL_USER_ROLES.map((key) => ({
            key,
            label: ROLE_LABELS[key],
            permissions: [],
          }))).map((r) => (
            <div key={r.key} className="rounded-lg border border-slate-200 p-3">
              <p className="font-medium text-slate-900">{r.label}</p>
              <p className="mt-0.5 text-xs text-slate-500">{r.key}</p>
              <p className="mt-1 text-xs text-slate-600 break-words">{r.permissions.join(', ') || '—'}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-[760px] w-full text-sm">
          <thead><tr className="bg-slate-50"><th className="px-3 py-2 text-left">Name</th><th className="px-3 py-2 text-left">Email</th><th className="px-3 py-2 text-left">Role</th><th className="px-3 py-2 text-right">Actions</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t border-slate-100">
                <td className="px-3 py-2">{u.name}</td>
                <td className="px-3 py-2">{u.email}</td>
                <td className="px-3 py-2">{ROLE_LABELS[u.activeRoleName as UserRole] ?? u.activeRoleName ?? '—'}</td>
                <td className="px-3 py-2 text-right">
                  <div className="flex flex-wrap justify-end gap-2">
                    {ALL_USER_ROLES.map((roleKey) => (
                      <Button
                        key={roleKey}
                        type="button"
                        variant={u.activeRoleName === roleKey ? 'primary' : 'secondary'}
                        disabled={savingId === u._id || u.activeRoleName === roleKey}
                        onClick={() => void changeRole(u, roleKey)}
                      >
                        {ROLE_LABELS[roleKey]}
                      </Button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
