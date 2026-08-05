'use client'

import React, { useEffect, useState } from 'react'

/**
 * Countdown to a deadline.
 *
 * Rendered client-side only after mount. Server-rendering a live clock
 * guarantees a hydration mismatch — the server's "2 days 4 hours" is already
 * wrong by the time the client evaluates it.
 *
 * `aria-live="off"` on the digits is deliberate: a screen reader announcing a
 * changing number every second is unusable. The remaining time is instead
 * exposed once, as a readable sentence, in a visually hidden element that
 * updates only when the minute changes.
 */
const parts = (msRemaining: number) => {
  const total = Math.max(0, Math.floor(msRemaining / 1000))
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

export const CountdownClock: React.FC<{
  endsAt: string
  expiredMessage?: string
  hideWhenExpired?: boolean
  className?: string
}> = ({ endsAt, expiredMessage = '', hideWhenExpired = false, className = '' }) => {
  const target = new Date(endsAt).getTime()
  const [remaining, setRemaining] = useState<number | null>(null)

  useEffect(() => {
    if (Number.isNaN(target)) return
    const tick = () => setRemaining(target - Date.now())
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [target])

  // Nothing on the server pass, and nothing until the first tick.
  if (remaining === null) {
    return <div className={className} style={{ minHeight: 72 }} aria-hidden="true" />
  }

  if (remaining <= 0) {
    if (hideWhenExpired) return null
    return (
      <p className={`${className} font-display text-[length:var(--text-xl)]`} role="status">
        {expiredMessage}
      </p>
    )
  }

  const { days, hours, minutes, seconds } = parts(remaining)
  const units = [
    { value: days, label: 'days' },
    { value: hours, label: 'hours' },
    { value: minutes, label: 'minutes' },
    { value: seconds, label: 'seconds' },
  ]

  return (
    <div className={className}>
      <div className="flex items-start justify-center gap-5" aria-hidden="true">
        {units.map((unit) => (
          <div key={unit.label} className="text-center">
            <span className="block font-display text-[length:var(--text-4xl)] leading-none tabular-nums">
              {String(unit.value).padStart(2, '0')}
            </span>
            <span className="eyebrow mt-1.5 block">{unit.label}</span>
          </div>
        ))}
      </div>

      {/* Announced once per minute rather than once per second. */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {days > 0 ? `${days} days, ` : ''}
        {hours} hours and {minutes} minutes remaining.
      </p>
    </div>
  )
}
