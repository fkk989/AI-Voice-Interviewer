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
import { useAdminCompanies, useToggleCompanyBan } from '@/hooks/useAdmin'
import { formatDate } from '@/lib/format'

export function AdminCompaniesPage() {
  const [page, setPage] = useState(1)
  const [isActive, setIsActive] = useState<string>('')

  const { data, isPending, isError } = useAdminCompanies({
    page,
    limit: 15,
    isActive: isActive === '' ? undefined : isActive === 'true',
  })
  const toggleBan = useToggleCompanyBan()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">Companies</h1>
          <p className="mt-1 text-sm text-white/50">{data?.pagination.total ?? 0} total</p>
        </div>
        <AppSelect
          value={isActive}
          onChange={(e) => { setIsActive(e.target.value); setPage(1) }}
          placeholder="All statuses"
          className="w-[180px]"
        >
          <option value="true">Active</option>
          <option value="false">Banned</option>
        </AppSelect>
      </div>

      {isPending && <PageLoader />}
      {isError && <p className="text-sm text-red-400">Failed to load companies.</p>}

      {data && (
        <>
          <div className="rounded-xl border border-white/10 bg-white/3">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="text-white/60">Name</TableHead>
                  <TableHead className="text-white/60">Owner</TableHead>
                  <TableHead className="text-white/60">Industry</TableHead>
                  <TableHead className="text-white/60">Status</TableHead>
                  <TableHead className="text-white/60">Created</TableHead>
                  <TableHead className="text-right text-white/60">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.companies.map((company) => (
                  <TableRow key={company._id} className="border-white/10 hover:bg-white/5">
                    <TableCell className="font-medium text-white">{company.name}</TableCell>
                    <TableCell className="text-white/60">
                      {typeof company.ownerId === 'object' ? company.ownerId.email : company.ownerId}
                    </TableCell>
                    <TableCell className="text-white/60">{company.industry ?? '—'}</TableCell>
                    <TableCell>
                      <Badge variant={company.isActive ? 'default' : 'destructive'}>
                        {company.isActive ? 'Active' : 'Banned'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-white/60">{formatDate(company.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={toggleBan.isPending}
                        onClick={() => toggleBan.mutate(company._id)}
                      >
                        {company.isActive ? 'Ban' : 'Unban'}
                      </Button>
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