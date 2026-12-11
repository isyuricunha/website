'use client'
import { useEffect, useRef, useState } from 'react'
import { useLocale, useTranslations } from '@isyuricunha/i18n/client'
import { X } from 'lucide-react'

import { useTRPC } from '@/trpc/react'
import { getAnnouncementUi } from '@/lib/announcement-ui'
import { hasHighPriorityBadge } from '@/lib/announcement-priority'
import {
  addDismissedAnnouncementId,
  addViewedAnnouncementId,
  getDismissedAnnouncementIds,
  getViewedAnnouncementIds
} from '@/utils/announcement-storage'
import { useQuery, useMutation } from '@tanstack/react-query'

export default function AnnouncementBanner() {
  const api = useTRPC()
  const t = useTranslations()
  const locale = useLocale()
  const [dismissedAnnouncements, setDismissedAnnouncements] = useState(getDismissedAnnouncementIds)
  const viewedAnnouncementsRef = useRef(getViewedAnnouncementIds())

  // Get active announcements
  const { data: announcementsData } = useQuery(
    api.announcements.getAnnouncements.queryOptions({
      active: true,
      adminView: false,
      locale
    })
  )

  const markViewedMutation = useMutation(api.announcements.markAnnouncementViewed.mutationOptions())

  // Dismiss announcement mutation
  const dismissMutation = useMutation(
    api.announcements.dismissAnnouncement.mutationOptions({
      onSuccess: (_, variables) => {
        const next = addDismissedAnnouncementId(dismissedAnnouncements, variables.announcementId)
        setDismissedAnnouncements(next)
      }
    })
  )

  const handleDismiss = (announcementId: string) => {
    dismissMutation.mutate({ announcementId })
  }

  const activeAnnouncements = (announcementsData?.announcements ?? []).filter(
    (announcement) =>
      !announcement.userInteraction?.dismissed && !dismissedAnnouncements.includes(announcement.id)
  )

  useEffect(() => {
    if (activeAnnouncements.length === 0) return

    const toMark = activeAnnouncements.filter(
      (announcement) => !viewedAnnouncementsRef.current.includes(announcement.id)
    )

    if (toMark.length === 0) return

    for (const announcement of toMark) {
      markViewedMutation.mutate({ announcementId: announcement.id })
    }

    const nextViewed = toMark.reduce<string[]>(
      (acc, announcement) => addViewedAnnouncementId(acc, announcement.id),
      viewedAnnouncementsRef.current
    )
    viewedAnnouncementsRef.current = nextViewed
  }, [activeAnnouncements, markViewedMutation])

  if (!announcementsData?.announcements || activeAnnouncements.length === 0) {
    return null
  }

  return (
    <div className='space-y-3'>
      {activeAnnouncements.map((announcement) => {
        const ui = getAnnouncementUi(announcement.type, { iconSize: 'md' })
        return (
          <div
            key={announcement.id}
            className={`group hover:bg-bg-hover relative overflow-hidden rounded-lg border transition-colors duration-150 ${ui.containerClassName}`}
          >
            <div className='relative p-4'>
              <div className='flex items-start gap-4'>
                <div className={`shrink-0 transition-colors duration-150 ${ui.iconClassName}`}>
                  {ui.icon}
                </div>

                <div className='min-w-0 flex-1 space-y-1.5'>
                  <div className='flex items-center gap-2'>
                    <h4 className={`text-base leading-tight font-medium ${ui.titleClassName}`}>
                      {announcement.title}
                    </h4>
                    {hasHighPriorityBadge(announcement.priority) && (
                      <span className='text-accent-earth-text inline-flex items-center rounded-sm bg-[var(--accent-dim)] px-2 py-0.5 text-xs font-medium'>
                        {t('component.announcement-banner.high-priority')}
                      </span>
                    )}
                  </div>
                  <p className={`text-sm leading-relaxed ${ui.contentClassName}`}>
                    {announcement.content}
                  </p>
                </div>

                {announcement.isDismissible && (
                  <button
                    type='button'
                    onClick={() => handleDismiss(announcement.id)}
                    disabled={dismissMutation.isPending}
                    className='hover:bg-muted/50 shrink-0 rounded-lg p-1.5 transition-colors disabled:opacity-50'
                    aria-label={t('component.announcement-banner.dismiss')}
                  >
                    <X className='h-4 w-4 opacity-60 transition-opacity hover:opacity-100' />
                  </button>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
