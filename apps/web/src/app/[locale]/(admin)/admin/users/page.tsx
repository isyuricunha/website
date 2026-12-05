'use client'
import { useTranslations } from '@isyuricunha/i18n/client'
import { DataTableSkeleton } from '@isyuricunha/ui'

import AdminPageHeader from '@/components/admin/admin-page-header'
import UsersTable from '@/components/admin/users-table'
import { useTRPC } from '@/trpc/react'
import { useQuery } from '@tanstack/react-query'

const Page = () => {
  const api = useTRPC()
  const { status, data } = useQuery(api.users.getUsers.queryOptions())
  const t = useTranslations()

  const isSuccess = status === 'success'
  const isLoading = status === 'pending'
  const isError = status === 'error'

  return (
    <div className='space-y-6'>
      <AdminPageHeader
        title={t('admin.page-header.users.title')}
        description={t('admin.page-header.users.description')}
      />
      {isLoading ? (
        <DataTableSkeleton columnCount={3} searchableColumnsCount={1} filterableColumnCount={1} />
      ) : null}
      {isError ? <div>{t('admin.table.users.failed-to-fetch-users-data')}</div> : null}
      {isSuccess ? <UsersTable data={data.users} /> : null}
    </div>
  )
}

export default Page
