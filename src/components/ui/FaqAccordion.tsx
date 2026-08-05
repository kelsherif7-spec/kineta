'use client'

import React, { useState } from 'react'

/**
 * Accessible accordion.
 *
 * Built on real `<button>` elements with `aria-expanded` and `aria-controls`
 * rather than `<details>`: `<details>` cannot be styled consistently across
 * browsers for the open/closed marker, and its open state is not announced the
 * same way everywhere.
 *
 * Panels stay in the DOM and are toggled with `hidden` so that browser
 * find-in-page and search engine crawlers still see the answers — which is also
 * what makes FAQ structured data legitimate here.
 */
export const FaqAccordion: React.FC<{
  items: Array<{ id: string; question: string; answer: React.ReactNode }>
  allowMultiple?: boolean
}> = ({ items, allowMultiple = true }) => {
  const [open, setOpen] = useState<Set<string>>(new Set())

  const toggle = (id: string) => {
    setOpen((current) => {
      const next = new Set(allowMultiple ? current : [])
      if (current.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="divide-y divide-[var(--colour-line)] border-y border-[var(--colour-line)]">
      {items.map((item) => {
        const isOpen = open.has(item.id)
        return (
          <div key={item.id}>
            <h3>
              <button
                type="button"
                id={`faq-trigger-${item.id}`}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${item.id}`}
                onClick={() => toggle(item.id)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left"
              >
                <span className="font-display text-lg leading-snug">{item.question}</span>
                <span
                  aria-hidden="true"
                  className={`shrink-0 text-xl transition-transform duration-200 ${
                    isOpen ? 'rotate-45' : ''
                  }`}
                >
                  +
                </span>
              </button>
            </h3>
            <div
              id={`faq-panel-${item.id}`}
              role="region"
              aria-labelledby={`faq-trigger-${item.id}`}
              hidden={!isOpen}
              className="pb-6 text-sm opacity-85"
            >
              {item.answer}
            </div>
          </div>
        )
      })}
    </div>
  )
}
