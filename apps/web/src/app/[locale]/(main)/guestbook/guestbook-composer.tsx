'use client'

import { Skeleton } from '@isyuricunha/ui'
import { useSession } from '@/lib/auth-client'

import MessageBox from './message-box'
import SignIn from './sign-in'

const GuestbookComposer = () => {
  const { data: session, isPending } = useSession()

  if (isPending) return <Skeleton className='h-10 w-48' />
  return session?.user ? <MessageBox user={session.user} /> : <SignIn />
}

export default GuestbookComposer
