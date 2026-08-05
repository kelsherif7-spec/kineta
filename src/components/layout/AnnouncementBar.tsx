import React from 'react'
import { getAnnouncement } from '@/lib/payload'
import { AnnouncementRotator } from './AnnouncementRotator'

/**
 * Server half of the announcement bar.
 *
 * Scheduling is resolved here so an expired message never reaches the client
 * bundle. Only the rotation itself needs interactivity.
 */
export const AnnouncementBarUI: React.FC = async () => {
  const announcement = await getAnnouncement()
  if (!announcement?.enabled) return null

  const now = Date.now()
  const live = (announcement.messages ?? []).filter((message) => {
    if (message.startDate && new Date(message.startDate).getTime() > now) return false
    if (message.endDate && new Date(message.endDate).getTime() < now) return false
    return true
  })

  if (live.length === 0) return null

  return (
    <AnnouncementRotator
      messages={live.map((m) => ({
        text: m.text,
        link: m.link ?? null,
      }))}
      background={announcement.background ?? 'ink'}
      rotationSeconds={announcement.rotationSeconds ?? 6}
      dismissible={announcement.dismissible ?? true}
    />
  )
}
