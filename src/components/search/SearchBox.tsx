'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { push, ANALYTICS_EVENTS } from '@/lib/analytics'

/**
 * Search input.
 *
 * A real `<form>` with `role="search"`, so pressing Enter works, the browser
 * offers previous searches, and it functions if JavaScript has not loaded. The
 * router push is a progressive enhancement over the native GET submission, not
 * a replacement for it.
 */
export const SearchBox: React.FC<{ className?: string; initialValue?: string }> = ({
  className = '',
  initialValue = '',
}) => {
  const router = useRouter()
  const [value, setValue] = useState(initialValue)

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const term = value.trim()
    if (!term) return
    push(ANALYTICS_EVENTS.search, { search_term: term })
    router.push(`/search?q=${encodeURIComponent(term)}`)
  }

  return (
    <form
      role="search"
      action="/search"
      method="get"
      onSubmit={submit}
      className={`flex gap-2 ${className}`}
    >
      <label htmlFor="site-search" className="sr-only">
        Search products, collections, and articles
      </label>
      <input
        id="site-search"
        name="q"
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Leggings, running, size guide…"
        className="field-input flex-1"
        autoComplete="off"
      />
      <button type="submit" className="btn btn--secondary shrink-0">
        Search
      </button>
    </form>
  )
}
