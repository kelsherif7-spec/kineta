'use client'

import React, { useState } from 'react'
import { push, ANALYTICS_EVENTS } from '@/lib/analytics'

/**
 * Discount code with a copy control.
 *
 * The confirmation is announced via `role="status"` rather than only shown as a
 * visual change — otherwise a screen-reader user gets no feedback that anything
 * happened. It reverts after a few seconds so the control's label is accurate
 * again for the next use.
 */
export const CopyCodeButton: React.FC<{ code: string; className?: string }> = ({
  code,
  className = '',
}) => {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      push(ANALYTICS_EVENTS.discountApplied, { discount_code: code, method: 'copy_button' })
      window.setTimeout(() => setCopied(false), 3000)
    } catch {
      // Clipboard blocked (insecure context, or permission denied). The code is
      // still visible and selectable, so the visitor is not stuck.
      setCopied(false)
    }
  }

  return (
    <div className={`inline-flex items-stretch ${className}`}>
      <span className="flex items-center border-2 border-r-0 border-dashed border-current px-4 py-2 font-display text-xl tracking-widest">
        {code}
      </span>
      <button
        type="button"
        onClick={copy}
        className="btn btn--secondary border-2 border-current"
        aria-label={`Copy discount code ${code}`}
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
      <span role="status" className="sr-only">
        {copied ? `Discount code ${code} copied to your clipboard.` : ''}
      </span>
    </div>
  )
}
