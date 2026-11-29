import type { RouterOutputs } from '../react'

import { createId } from '@paralleldrive/cuid2'
import { TRPCError } from '@trpc/server'
import { and, desc, eq, guestbook, lt } from '@isyuricunha/db'
import { env, flags } from '@isyuricunha/env'
import { ratelimit } from '@isyuricunha/kv'
import { z } from 'zod'

import { isProduction } from '@/lib/constants'
import { getDefaultImage } from '@/utils/get-default-image'
import { getIp } from '@/utils/get-ip'

import { enforceRateLimit } from '../rate-limit'
import { createTRPCRouter, protectedProcedure, publicProcedure } from '../trpc'

const getKey = (id: string) => `guestbook:${id}`

const infiniteMessagesQuerySchema = z.object({
  cursor: z.date().nullish(),
  limit: z.number().min(1).max(50).default(10)
})

const messageCreateSchema = z.object({
  message: z
    .string()
    .min(1, {
      message: 'Message is required'
    })
    .max(1000, {
      message: 'Message must be at most 1000 characters'
    })
})

const messageIdSchema = z.object({
  id: z.string().min(1)
})

export const guestbookRouter = createTRPCRouter({
  getInfiniteMessages: publicProcedure
    .input(infiniteMessagesQuerySchema)
    .query(async ({ ctx, input }) => {
      const ip = getIp(ctx.headers)

      await enforceRateLimit(ratelimit, getKey(`get:${ip}`))

      const query = await ctx.db.query.guestbook.findMany({
        where: and(input.cursor ? lt(guestbook.createdAt, input.cursor) : undefined),
        limit: input.limit,
        with: {
          user: {
            columns: {
              name: true,
              image: true,
              id: true,
              username: true,
              nameColor: true,
              nameEffect: true
            }
          }
        },
        orderBy: desc(guestbook.updatedAt)
      })

      const result = query.map((message) => {
        const defaultImage = getDefaultImage(message.user.id)

        return {
          ...message,
          user: {
            ...message.user,
            name: message.user.name,
            image: message.user.image ?? defaultImage
          }
        }
      })

      return {
        messages: result,
        nextCursor: result.length === input.limit ? (result.at(-1)?.updatedAt ?? null) : null
      }
    }),
  create: protectedProcedure.input(messageCreateSchema).mutation(async ({ ctx, input }) => {
    const user = ctx.session.user

    await enforceRateLimit(ratelimit, getKey(`create:${user.id}`))

    await ctx.db.insert(guestbook).values({
      id: createId(),
      body: input.message,
      userId: user.id
    })

    if (isProduction && flags.guestbookNotification) {
      await fetch(env.DISCORD_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          content: null,
          embeds: [
            {
              title: 'New comment!',
              description: input.message,
              url: 'https://yuricunha.com/guestbook',
              color: '6609519',
              author: {
                name: user.name,
                icon_url: user.image
              },
              timestamp: new Date().toISOString()
            }
          ],
          username: 'Blog',
          avatar_url:
            'https://cdn.discordapp.com/avatars/1123845082672537751/8af603a10f1d2f86ebc922ede339cd3a.webp',
          attachments: []
        })
      })
    }
  }),
  delete: protectedProcedure.input(messageIdSchema).mutation(async ({ ctx, input }) => {
    const user = ctx.session.user

    await enforceRateLimit(ratelimit, getKey(`delete:${user.id}`))

    const message = await ctx.db.query.guestbook.findFirst({
      where: and(eq(guestbook.id, input.id), eq(guestbook.userId, user.id))
    })

    if (!message) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Message not found'
      })
    }

    await ctx.db.delete(guestbook).where(eq(guestbook.id, input.id))
  })
})

export type GetInfiniteMessagesOutput = RouterOutputs['guestbook']['getInfiniteMessages']
