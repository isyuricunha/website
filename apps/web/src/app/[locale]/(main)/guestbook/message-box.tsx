'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from '@isyuricunha/i18n/client'
import { useRouter } from '@isyuricunha/i18n/routing'
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Skeleton,
  Textarea,
  toast
} from '@isyuricunha/ui'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { signOut, type User } from '@/lib/auth-client'
import { useTRPC } from '@/trpc/react'
import { getDefaultImage } from '@/utils/get-default-image'
import { useQueryClient, useMutation } from '@tanstack/react-query'

type FormProps = {
  user: User
}

const MessageBox = (props: FormProps) => {
  const api = useTRPC()
  const { user } = props
  const queryClient = useQueryClient()
  const t = useTranslations()
  const router = useRouter()

  const guestbookFormSchema = z.object({
    message: z
      .string()
      .min(1, {
        message: t('guestbook.message-cannot-be-empty')
      })
      .max(1000)
  })

  const form = useForm<z.infer<typeof guestbookFormSchema>>({
    // Type assertion to bypass zod v3/v4 version mismatch in @hookform/resolvers
    resolver: zodResolver(guestbookFormSchema as any),
    defaultValues: {
      message: ''
    }
  })

  const guestbookMutation = useMutation(
    api.guestbook.create.mutationOptions({
      onSuccess: () => {
        form.reset()
        toast.success(t('guestbook.create-message-successfully'))
      },
      onSettled: () => queryClient.invalidateQueries(api.guestbook.pathFilter()),
      onError: (error) => toast.error(error.message)
    })
  )

  const onSubmit = (values: z.infer<typeof guestbookFormSchema>) => {
    guestbookMutation.mutate({
      message: values.message
    })
  }

  const defaultImage = getDefaultImage(user.id)

  return (
    <div className='flex gap-3'>
      <Avatar>
        <AvatarImage src={user.image ?? defaultImage} alt={user.name} className='size-10' />
        <AvatarFallback className='bg-transparent'>
          <Skeleton className='size-10 rounded-full' />
        </AvatarFallback>
      </Avatar>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className='w-full'>
          <FormField
            control={form.control}
            name='message'
            render={({ field }) => (
              <FormItem>
                <FormLabel className='sr-only'>{t('guestbook.message-label')}</FormLabel>
                <FormControl>
                  <Textarea placeholder={t('guestbook.placeholder')} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className='mt-4 flex justify-end gap-2'>
            <Button
              variant='outline'
              onClick={async () => {
                await signOut({
                  fetchOptions: {
                    onSuccess: () => {
                      router.refresh()
                    }
                  }
                })
              }}
            >
              {t('common.sign-out')}
            </Button>
            <Button
              type='submit'
              disabled={guestbookMutation.isPending}
              aria-disabled={guestbookMutation.isPending}
            >
              {t('guestbook.submit')}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}

export default MessageBox
