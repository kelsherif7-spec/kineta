'use client'

import React, { useId, useRef, useState } from 'react'
import { push, ANALYTICS_EVENTS } from '@/lib/analytics'

/**
 * Compact email capture used in the footer and newsletter sections.
 *
 * A single-field version of DynamicForm. Kept separate because the inline
 * layout, the one-line consent notice, and the "keep it to one decision"
 * behaviour are what make a footer signup convert — a generic form renderer
 * would fight all three.
 *
 * Posts to the same validated endpoint, so spam protection and storage are
 * identical.
 */
export const NewsletterForm: React.FC<{
  formId?: string
  className?: string
  variant?: 'light' | 'dark'
  buttonLabel?: string
  consentText?: string
}> = ({
  formId,
  className = '',
  variant = 'light',
  buttonLabel = 'Sign up',
  consentText = 'By subscribing you agree to receive marketing emails from KINETA. Unsubscribe any time.',
}) => {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const renderedAt = useRef(Date.now())
  const id = useId()
  const dark = variant === 'dark'

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setStatus('error')
      setMessage('Enter a valid email address.')
      return
    }

    setStatus('submitting')

    // Without a configured form the component still validates and gives
    // feedback — it just cannot store anything. Better than a dead control.
    if (!formId) {
      setStatus('error')
      setMessage('Signup is not connected yet. Create a newsletter form in the CMS and select it here.')
      return
    }

    try {
      const response = await fetch('/api/forms/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formId,
          data: { email: email.trim() },
          _hp: '',
          _t: renderedAt.current,
        }),
      })
      const result = (await response.json()) as { success?: boolean; message?: string }

      if (result.success) {
        setStatus('success')
        setMessage(result.message ?? 'You’re on the list.')
        setEmail('')
        push(ANALYTICS_EVENTS.newsletterSignup, { form_type: 'newsletter' })
      } else {
        setStatus('error')
        setMessage(result.message ?? 'Something went wrong. Please try again.')
      }
    } catch {
      setStatus('error')
      setMessage('We could not reach the server. Please try again.')
    }
  }

  if (status === 'success') {
    return (
      <p role="status" className={`text-sm ${className}`}>
        <strong>You’re on the list.</strong> {message}
      </p>
    )
  }

  return (
    <form onSubmit={submit} className={className} noValidate>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="flex-1">
          <label htmlFor={id} className="sr-only">
            Email address
          </label>
          <input
            id={id}
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (status === 'error') setStatus('idle')
            }}
            placeholder="you@example.com"
            aria-invalid={status === 'error' ? true : undefined}
            aria-describedby={status === 'error' ? `${id}-error` : `${id}-consent`}
            className={`field-input ${
              dark ? 'border-white/25 bg-white/10 text-white placeholder:text-white/50' : ''
            }`}
          />
        </div>
        <button
          type="submit"
          className={`btn ${dark ? 'btn--primary' : 'btn--secondary'} shrink-0`}
          aria-busy={status === 'submitting'}
        >
          {status === 'submitting' ? 'Signing up…' : buttonLabel}
        </button>
      </div>

      {status === 'error' ? (
        <p id={`${id}-error`} className="field-error" role="alert">
          {message}
        </p>
      ) : (
        <p id={`${id}-consent`} className="mt-2 text-[11px] leading-relaxed opacity-60">
          {consentText}
        </p>
      )}
    </form>
  )
}
