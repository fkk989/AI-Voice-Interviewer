import { useState } from 'react'
import { PageLoader } from '@/components/layout/PageLoader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AppSelect } from '@/components/common/AppSelect'
import { AppPagination } from '@/components/common/AppPagination'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ROLES } from '@/constants/roles'
import { useAdminUsers, useDeleteUser, useToggleUserBan } from '@/hooks/useAdmin'
import { formatDate } from '@/lib/format'
import type { AdminUser } from '@/types/admin'

const ROLE_OPTIONS = Object.values(ROLES)

export function AdminUsersPage() {
  const [page, setPage] = useState(1)
  const [role, setRole] = useState<string>('')

  const { data, isPending, isError } = useAdminUsers({ page, limit: 15, role: role || undefined })
  const deleteUser = useDeleteUser()
  const toggleBan = useToggleUserBan()

  const handleDelete = async (user: AdminUser) => {
    if (!confirm(`Delete user ${user.email}? This cannot be undone.`)) return
    await deleteUser.mutateAsync(user._id)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">Users</h1>
          <p className="mt-1 text-sm text-white/50">{data?.pagination.total ?? 0} total</p>
        </div>
        <AppSelect
          value={role}
          onChange={(e) => { setRole(e.target.value); setPage(1) }}
          placeholder="All roles"
          className="w-[180px]"
        >
          {ROLE_OPTIONS.map((r) => (
            <option key={r} value={r}>{r.replace('_', ' ')}</option>
          ))}
        </AppSelect>
      </div>

      {isPending && <PageLoader />}
      {isError && <p className="text-sm text-red-400">Failed to load users.</p>}

      {data && (
        <>
          <div className="rounded-xl border border-white/10 bg-white/3">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="text-white/60">Email</TableHead>
                  <TableHead className="text-white/60">Role</TableHead>
                  <TableHead className="text-white/60">Status</TableHead>
                  <TableHead className="text-white/60">Joined</TableHead>
                  <TableHead className="text-right text-white/60">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.users.map((user) => (
                  <TableRow key={user._id} className="border-white/10 hover:bg-white/5">
                    <TableCell className="text-white">{user.email}</TableCell>
                    <TableCell className="capitalize text-white/60">
                      {user.role.replace('_', ' ')}
                    </TableCell>
                    <TableCell>
                      {user.isBanned ? (
                        <Badge variant="destructive">Banned</Badge>
                      ) : user.isVerified ? (
                        <Badge variant="default">Active</Badge>
                      ) : (
                        <Badge variant="outline">Unverified</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-white/60">{formatDate(user.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={toggleBan.isPending}
                          onClick={() => toggleBan.mutate(user._id)}
                        >
                          {user.isBanned ? 'Unban' : 'Ban'}
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={deleteUser.isPending}
                          onClick={() => handleDelete(user)}
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <AppPagination
            page={page}
            totalPages={data.pagination.totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}