'use client'

import React, { useEffect, useRef, useState } from 'react'
import type { Media as MediaDoc } from '@/payload-types'

/**
 * Background video for hero sections.
 *
 * ## Why this is a client component
 * Three things have to happen that the server cannot do:
 *
 * 1. **Read `prefers-reduced-motion`.** The media query is not available during
 *    SSR. A CSS-only gate (`hidden motion-safe:block`) still renders the
 *    `<video>` for everyone and relies on `preload="none"` to stop
 *    reduced-motion visitors downloading it — a hint browsers may ignore.
 *    Gating the `<source>` on the query means the file is *never* requested for
 *    someone who has asked for less motion.
 *
 * 2. **Actually start playback.** `preload="none"` and `autoplay` work against
 *    each other: with nothing buffered when autoplay is evaluated, the video can
 *    sit paused at frame zero. `preload` is therefore only raised to `auto` once
 *    we know motion is wanted.
 *
 * 3. **Keep the poster up if playback never starts.** This is the important
 *    one. Muted autoplay is usually permitted, but it is refused under iOS Low
 *    Power Mode, data saver, battery saver, and some enterprise policies — and
 *    `play()` can resolve without the video ever advancing. Fading the poster
 *    out on `motion-safe` alone would leave those visitors looking at an empty
 *    hero with text over nothing.
 *
 * So the poster is passed in as children and is only crossfaded away after a
 * real `playing` event. If playback never happens, for any reason, the still
 * image simply stays — which is the correct fallback and indistinguishable from
 * a normal image hero.
 */
export const CmsVideo: React.FC<{
  src?: string | null
  poster?: MediaDoc | number | string | null
  className?: string
  ariaLabel?: string
  /** The poster element, rendered by the server and crossfaded by this component. */
  children?: React.ReactNode
}> = ({ src, poster, className = '', ariaLabel, children }) => {
  const ref = useRef<HTMLVideoElement>(null)
  // Both start false so the server render and first client render agree —
  // otherwise React reports a hydration mismatch.
  const [motionAllowed, setMotionAllowed] = useState(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setMotionAllowed(!query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const video = ref.current
    if (!video || !motionAllowed) {
      setPlaying(false)
      return
    }

    // The <source> is added by React in the same commit; load() picks it up.
    video.load()
    void video.play().catch(() => {
      // Autoplay refused. The `playing` event never fires, so the poster stays.
    })
  }, [motionAllowed, src])

  if (!src) return <>{children}</>

  const posterUrl =
    poster && typeof poster === 'object'
      ? ((poster as MediaDoc).sizes?.wide?.url ?? (poster as MediaDoc).url ?? undefined)
      : undefined

  return (
    <>
      {/* Poster. Stays put until the video is genuinely running. */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          playing ? 'opacity-0' : 'opacity-100'
        }`}
        aria-hidden={playing ? 'true' : undefined}
      >
        {children}
      </div>

      <video
        ref={ref}
        className={className}
        autoPlay
        muted
        loop
        playsInline
        preload={motionAllowed ? 'auto' : 'none'}
        poster={posterUrl}
        aria-label={ariaLabel}
        // Decorative — the headline over it carries the meaning.
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setPlaying(false)}
      >
        {motionAllowed ? (
          <source src={src} type={src.endsWith('.webm') ? 'video/webm' : 'video/mp4'} />
        ) : null}
      </video>
    </>
  )
}
