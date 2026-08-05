'use client'

import React, { useEffect, useId, useRef, useState } from 'react'
import { push, ANALYTICS_EVENTS } from '@/lib/analytics'
import type { Form } from '@/payload-types'

/**
 * Renders any CMS-defined form.
 *
 * Accessibility behaviour that is easy to get wrong and matters a lot here:
 *  - Every input has a real `<label>`; placeholders are never used as labels.
 *  - Errors are tied to their input via `aria-describedby` + `aria-invalid`,
 *    and the summary is an `role="alert"` so it is announced immediately.
 *  - On failure, focus moves to the first invalid field — otherwise a keyboard
 *    user has no idea what happened or where to go.
 *  - The submit button stays enabled and announces its busy state rather than
 *    disappearing, so the control the user was on does not vanish under them.
 */

type FieldDef = NonNullable<Form['fields']>[number]

const COUNTRIES = [
  'United Kingdom', 'Ireland', 'United States', 'Canada', 'Australia', 'New Zealand',
  'Germany', 'France', 'Netherlands', 'Spain', 'Italy', 'Sweden', 'Denmark', 'Other',
]

export const DynamicForm: React.FC<{
  form: Form
  className?: string
  variant?: 'light' | 'dark'
}> = ({ form, className = '', variant = 'light' }) => {
  const [values, setValues] = useState<Record<string, unknown>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const renderedAt = useRef(Date.now())
  const formRef = useRef<HTMLFormElement>(null)
  const baseId = useId()

  // Captured once on mount — a client-side navigation would otherwise lose the
  // original referrer and landing page.
  const attribution = useRef<Record<string, string>>({})
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    attribution.current = {
      utm_source: params.get('utm_source') ?? '',
      utm_medium: params.get('utm_medium') ?? '',
      utm_campaign: params.get('utm_campaign') ?? '',
      utm_term: params.get('utm_term') ?? '',
      utm_content: params.get('utm_content') ?? '',
      referrer: document.referrer,
      landing_page: window.location.pathname,
    }
  }, [])

  const visibleFields = (form.fields ?? []).filter((field) => {
    if (!field.conditional?.enabled || !field.conditional.dependsOn) return true
    return String(values[field.conditional.dependsOn] ?? '') === String(field.conditional.equals ?? '')
  })

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setStatus('submitting')
    setErrors({})
    setMessage('')

    try {
      const response = await fetch('/api/forms/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formId: form.id,
          data: values,
          attribution: attribution.current,
          _hp: (formRef.current?.elements.namedItem('website') as HTMLInputElement)?.value ?? '',
          _t: renderedAt.current,
        }),
      })

      const result = (await response.json()) as {
        success?: boolean
        message?: string
        errors?: Record<string, string>
        redirect?: string
        eventName?: string
        formType?: string
      }

      if (!result.success) {
        setErrors(result.errors ?? {})
        setStatus('error')
        setMessage(result.message ?? 'Please check the highlighted fields.')

        // Move focus to the first problem so it is discoverable without sight.
        const firstKey = Object.keys(result.errors ?? {})[0]
        if (firstKey) {
          requestAnimationFrame(() => {
            formRef.current
              ?.querySelector<HTMLElement>(`[name="${CSS.escape(firstKey)}"]`)
              ?.focus()
          })
        }
        return
      }

      setStatus('success')
      setMessage(result.message ?? 'Thanks.')
      setValues({})

      push(
        (result.formType === 'newsletter'
          ? ANALYTICS_EVENTS.newsletterSignup
          : ANALYTICS_EVENTS.formSubmit) as never,
        { form_name: form.title, form_type: form.formType },
      )

      if (result.redirect) window.location.href = result.redirect
    } catch {
      setStatus('error')
      setMessage('We could not reach the server. Please check your connection and try again.')
    }
  }

  if (status === 'success') {
    return (
      <div
        className={`border-l-2 border-[var(--colour-success)] bg-black/3 p-5 ${className}`}
        role="status"
      >
        <p className="font-display text-xl">Thank you</p>
        <p className="mt-1 text-sm opacity-80">{message}</p>
      </div>
    )
  }

  const dark = variant === 'dark'

  return (
    <form ref={formRef} onSubmit={handleSubmit} className={className} noValidate>
      {form.intro ? <p className="mb-5 text-sm opacity-80">{form.intro}</p> : null}

      {status === 'error' && message ? (
        <div role="alert" className="mb-5 border-l-2 border-[var(--colour-error)] bg-black/3 p-3 text-sm">
          {message}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        {visibleFields.map((field) => (
          <FormField
            key={field.id ?? field.name}
            field={field}
            idPrefix={baseId}
            value={values[field.name]}
            error={errors[field.name]}
            dark={dark}
            onChange={(value) => setValues((v) => ({ ...v, [field.name]: value }))}
          />
        ))}
      </div>

      {/* Honeypot. Hidden from sight and from assistive tech, but a bot filling
          every input will complete it. `tabIndex={-1}` keeps it out of the tab
          order so a keyboard user never lands in it. */}
      <div aria-hidden="true" className="absolute h-px w-px overflow-hidden opacity-0">
        <label htmlFor={`${baseId}-website`}>Leave this field empty</label>
        <input
          id={`${baseId}-website`}
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <button
        type="submit"
        className={`btn ${dark ? 'btn--primary' : 'btn--secondary'} mt-6 w-full sm:w-auto`}
        aria-busy={status === 'submitting'}
      >
        {status === 'submitting' ? 'Sending…' : (form.submitLabel ?? 'Send')}
      </button>
    </form>
  )
}

const FormField: React.FC<{
  field: FieldDef
  idPrefix: string
  value: unknown
  error?: string
  dark: boolean
  onChange: (value: unknown) => void
}> = ({ field, idPrefix, value, error, dark, onChange }) => {
  const id = `${idPrefix}-${field.name}`
  const errorId = `${id}-error`
  const helpId = `${id}-help`
  const describedBy = [error ? errorId : null, field.helpText ? helpId : null]
    .filter(Boolean)
    .join(' ')

  const wrapperClass = field.width === 'half' ? 'sm:col-span-1' : 'sm:col-span-2'
  const inputClass = `field-input ${dark ? 'bg-white/10 border-white/25 text-white placeholder:text-white/50' : ''}`

  if (field.type === 'message') {
    return (
      <div className={wrapperClass}>
        <p className="text-sm opacity-75">{field.label}</p>
      </div>
    )
  }

  const shared = {
    id,
    name: field.name,
    required: Boolean(field.required),
    'aria-invalid': error ? (true as const) : undefined,
    'aria-describedby': describedBy || undefined,
    placeholder: field.placeholder ?? undefined,
    className: inputClass,
  }

  const label = (
    <label htmlFor={id} className="field-label">
      {field.label}
      {field.required ? (
        <>
          <span aria-hidden="true" className="text-[var(--colour-signal)]"> *</span>
          <span className="sr-only"> (required)</span>
        </>
      ) : null}
    </label>
  )

  return (
    <div className={wrapperClass}>
      {field.type !== 'checkbox' ? label : null}

      {field.type === 'textarea' ? (
        <textarea
          {...shared}
          rows={5}
          value={String(value ?? '')}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : field.type === 'select' || field.type === 'country' ? (
        <select {...shared} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)}>
          <option value="">Please choose…</option>
          {(field.type === 'country'
            ? COUNTRIES.map((c) => ({ label: c, value: c }))
            : (field.options ?? [])
          ).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : field.type === 'radio' ? (
        <fieldset className="mt-1 space-y-2" aria-describedby={describedBy || undefined}>
          <legend className="sr-only">{field.label}</legend>
          {(field.options ?? []).map((option) => (
            <label key={option.value} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name={field.name}
                value={option.value}
                checked={value === option.value}
                onChange={() => onChange(option.value)}
                className="h-4 w-4 accent-[var(--colour-signal)]"
              />
              {option.label}
            </label>
          ))}
        </fieldset>
      ) : field.type === 'checkbox' ? (
        <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5 text-sm">
          <input
            id={id}
            name={field.name}
            type="checkbox"
            checked={Boolean(value)}
            required={Boolean(field.required)}
            aria-describedby={describedBy || undefined}
            onChange={(e) => onChange(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--colour-signal)]"
          />
          <span>
            {field.label}
            {field.required ? <span aria-hidden="true"> *</span> : null}
          </span>
        </label>
      ) : field.type === 'file' ? (
        <input
          {...shared}
          type="file"
          onChange={(e) => onChange(e.target.files?.[0]?.name ?? '')}
        />
      ) : (
        <input
          {...shared}
          type={field.type === 'tel' ? 'tel' : field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : field.type === 'email' ? 'email' : 'text'}
          // Correct autocomplete tokens let browsers and password managers fill
          // forms — a genuine accessibility win, not just convenience.
          autoComplete={
            field.type === 'email'
              ? 'email'
              : field.type === 'tel'
                ? 'tel'
                : field.name.includes('name')
                  ? 'name'
                  : undefined
          }
          value={String(value ?? '')}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {field.helpText ? (
        <p id={helpId} className="mt-1 text-xs opacity-65">
          {field.helpText}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="field-error">
          {error}
        </p>
      ) : null}
    </div>
  )
}
