'use client'
import type { GetUsersOutput } from '@/trpc/routers/users'

import { type ColumnDef, useTable } from '@tanstack/react-table'
import { dataTableFeatures, type DataTableFeatures } from '@isyuricunha/ui/data-table-features'
import { useTranslations } from '@isyuricunha/i18n/client'
import {
  Badge,
  Button,
  DataTable,
  DataTableColumnHeader,
  type DataTableFilterField,
  DataTableToolbar,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Input,
  toast
} from '@isyuricunha/ui'
import {
  BanIcon,
  Download,
  EditIcon,
  MailIcon,
  MoreHorizontalIcon,
  Search,
  TrashIcon,
  UserCogIcon,
  UserIcon,
  X
} from 'lucide-react'
import { useMemo, useState } from 'react'

import { useDebounceSearch } from '@/hooks/use-debounced-search'
import { useTRPC } from '@/trpc/react'
import { exportToCSV, USER_EXPORT_COLUMNS } from '@/utils/csv-export'

import ConfirmationDialog from './confirmation-dialog'
import UserEditModal from './user-edit-modal'
import { useQueryClient, useMutation } from '@tanstack/react-query'

type User = GetUsersOutput['users'][number]

type UsersTableProps = {
  data: User[]
}

const UsersTable = (props: UsersTableProps) => {
  const api = useTRPC()
  const { data } = props
  const t = useTranslations()
  const queryClient = useQueryClient()
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean
    title: string
    description: string
    action: () => void
    variant?: 'default' | 'destructive'
  }>({
    open: false,
    title: '',
    description: '',
    action: () => {
      /* no-op */
    }
  })

  const { searchTerm, debouncedSearchTerm, updateSearchTerm, clearSearch } = useDebounceSearch()

  const roles = [
    {
      value: 'user',
      label: t('admin.table.users.roles.user'),
      icon: UserIcon
    },
    {
      value: 'admin',
      label: t('admin.table.users.roles.admin'),
      icon: UserCogIcon
    }
  ]

  const userDeletionMutation = useMutation(
    api.users.deleteUser.mutationOptions({
      onSuccess: () => {
        toast.success(t('admin.table.users.delete-success'))
        queryClient.invalidateQueries(api.users.getUsers.pathFilter())
      },
      onError: () => {
        toast.error(t('admin.table.users.delete-error'))
      }
    })
  )

  const banUserMutation = useMutation(
    api.users.banUser.mutationOptions({
      onSuccess: () => {
        toast.success(t('admin.table.users.ban-success'))
        queryClient.invalidateQueries(api.users.getUsers.pathFilter())
      },
      onError: () => {
        toast.error(t('admin.table.users.ban-error'))
      }
    })
  )

  const unbanUserMutation = useMutation(
    api.users.unbanUser.mutationOptions({
      onSuccess: () => {
        toast.success(t('admin.table.users.unban-success'))
        queryClient.invalidateQueries(api.users.getUsers.pathFilter())
      },
      onError: () => {
        toast.error(t('admin.table.users.unban-error'))
      }
    })
  )

  const resetPasswordMutation = useMutation(
    api.users.sendPasswordReset.mutationOptions({
      onSuccess: () => {
        toast.success(t('admin.table.users.reset-password-success'))
      },
      onError: () => {
        toast.error(t('admin.table.users.reset-password-error'))
      }
    })
  )

  // Filter data based on search term
  const filteredData = useMemo(() => {
    if (!debouncedSearchTerm) return data

    return data.filter(
      (user) =>
        user.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        (user.username?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ?? false) ||
        user.role.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
    )
  }, [data, debouncedSearchTerm])

  const handleDeleteUser = (userId: string, username: string) => {
    setConfirmDialog({
      open: true,
      title: t('admin.table.users.delete'),
      description: t('admin.table.users.confirm-delete-with-name', { name: username }),
      variant: 'destructive',
      action: () => {
        userDeletionMutation.mutate({ userId })
        setConfirmDialog((prev) => ({ ...prev, open: false }))
      }
    })
  }

  const handleBanUser = (userId: string, username: string) => {
    setConfirmDialog({
      open: true,
      title: t('admin.table.users.ban'),
      description: t('admin.table.users.confirm-ban-with-name', { name: username }),
      variant: 'destructive',
      action: () => {
        banUserMutation.mutate({ userId })
        setConfirmDialog((prev) => ({ ...prev, open: false }))
      }
    })
  }

  const handleUnbanUser = (userId: string, username: string) => {
    setConfirmDialog({
      open: true,
      title: t('admin.table.users.unban'),
      description: t('admin.table.users.confirm-unban-with-name', { name: username }),
      action: () => {
        unbanUserMutation.mutate({ userId })
        setConfirmDialog((prev) => ({ ...prev, open: false }))
      }
    })
  }

  const handleResetPassword = (userId: string) => {
    resetPasswordMutation.mutate({ userId })
  }

  const handleEditUser = (user: User) => {
    setEditingUser(user)
    setEditModalOpen(true)
  }

  const handleExportCSV = () => {
    exportToCSV(
      filteredData,
      `users-${new Date().toISOString().split('T')[0]}`,
      USER_EXPORT_COLUMNS
    )
    toast.success(t('admin.table.users.export-success'))
  }

  const columns: Array<ColumnDef<DataTableFeatures, User>> = [
    {
      accessorKey: 'name',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('admin.table.users.name')} />
      )
    },
    {
      accessorKey: 'email',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('admin.table.users.email')} />
      )
    },
    {
      accessorKey: 'role',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('admin.table.users.role')} />
      )
    },
    {
      accessorKey: 'createdAt',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('admin.table.users.createdAt')} />
      ),
      cell: ({ row }) => <>{row.original.createdAt.toLocaleDateString()}</>
    },
    {
      id: 'status',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('admin.table.users.status')} />
      ),
      cell: ({ row }) => (
        <Badge variant={row.original.banned ? 'destructive' : 'default'}>
          {t(row.original.banned ? 'admin.table.users.banned' : 'admin.table.users.active')}
        </Badge>
      )
    },
    {
      id: 'actions',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('admin.table.users.actions')} />
      ),
      cell: ({ row }) => {
        const user = row.original

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' className='h-8 w-8 p-0'>
                <span className='sr-only'>{t('admin.table.users.open-menu')}</span>
                <MoreHorizontalIcon className='h-4 w-4' />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuItem onClick={() => handleEditUser(user)}>
                <EditIcon className='mr-2 h-4 w-4' />
                {t('admin.table.users.edit')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleResetPassword(user.id)}>
                <MailIcon className='mr-2 h-4 w-4' />
                {t('admin.table.users.reset-password')}
              </DropdownMenuItem>
              {user.banned ? (
                <DropdownMenuItem onClick={() => handleUnbanUser(user.id, user.name)}>
                  <BanIcon className='mr-2 h-4 w-4' />
                  {t('admin.table.users.unban')}
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={() => handleBanUser(user.id, user.name)}>
                  <BanIcon className='mr-2 h-4 w-4' />
                  {t('admin.table.users.ban')}
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => handleDeleteUser(user.id, user.name)}>
                <TrashIcon className='mr-2 h-4 w-4' />
                {t('admin.table.users.delete')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      }
    }
  ]

  const filterFields: Array<DataTableFilterField<User>> = [
    {
      id: 'name',
      label: t('admin.table.users.name'),
      placeholder: t('admin.table.users.filter-names')
    },
    {
      id: 'role',
      label: t('admin.table.users.role'),
      options: roles
    }
  ]

  const table = useTable({
    features: dataTableFeatures,
    data: filteredData,
    columns
  })

  return (
    <>
      <div className='space-y-4'>
        <div className='flex items-center justify-between'>
          <div className='flex items-center space-x-2'>
            <div className='relative'>
              <Search className='text-text-secondary absolute top-2.5 left-2 h-4 w-4' />
              <Input
                aria-label={t('admin.table.users.search')}
                placeholder={t('admin.table.users.search')}
                value={searchTerm}
                onChange={(e) => updateSearchTerm(e.target.value)}
                className='w-64 pl-8'
              />
              {searchTerm && (
                <Button
                  variant='ghost'
                  size='sm'
                  className='absolute top-1 right-1 h-6 w-6 p-0'
                  aria-label={t('admin.table.users.search')}
                  onClick={clearSearch}
                >
                  <X className='h-3 w-3' />
                </Button>
              )}
            </div>
          </div>
          <Button onClick={handleExportCSV} variant='outline' size='sm'>
            <Download className='mr-2 h-4 w-4' />
            {t('admin.table.users.export-csv')}
          </Button>
        </div>

        <DataTable table={table}>
          <DataTableToolbar table={table} filterFields={filterFields} />
        </DataTable>
      </div>

      <ConfirmationDialog
        open={confirmDialog.open}
        onOpenChange={(open) => setConfirmDialog((prev) => ({ ...prev, open }))}
        title={confirmDialog.title}
        description={confirmDialog.description}
        variant={confirmDialog.variant}
        onConfirm={confirmDialog.action}
        loading={
          userDeletionMutation.isPending || banUserMutation.isPending || unbanUserMutation.isPending
        }
      />

      <UserEditModal user={editingUser} open={editModalOpen} onOpenChange={setEditModalOpen} />
    </>
  )
}

export default UsersTable
