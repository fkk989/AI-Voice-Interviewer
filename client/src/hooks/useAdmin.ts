// src/hooks/useAdmin.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { adminApi, type AdminCompaniesParams, type AdminUsersParams } from '@/api/admin'
import { getErrorMessage } from '@/lib/error'

export function useAdminStats() {
  return useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => adminApi.stats(),
    select: (res) => res.data.data,
  })
}

export function useAdminUsers(params: AdminUsersParams) {
  return useQuery({
    queryKey: ['admin-users', params],
    queryFn: () => adminApi.users(params),
    select: (res) => ({
      users: res.data.data.users,
      pagination: res.data.pagination,
    }),
  })
}

export function useAdminUserById(id: string) {
  return useQuery({
    queryKey: ['admin-user', id],
    queryFn: () => adminApi.userById(id),
    select: (res) => res.data.data.user,
    enabled: !!id,
  })
}

export function useDeleteUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
      toast.success('User deleted')
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })
}

export function useToggleUserBan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => adminApi.toggleUserBan(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      toast.success('User ban status updated')
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })
}

export function useAdminCompanies(params: AdminCompaniesParams) {
  return useQuery({
    queryKey: ['admin-companies', params],
    queryFn: () => adminApi.companies(params),
    select: (res) => ({
      companies: res.data.data.companies,
      pagination: res.data.pagination,
    }),
  })
}

export function useToggleCompanyBan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => adminApi.toggleCompanyBan(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-companies'] })
      toast.success('Company status updated')
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })
}