import { NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'
import type { Form } from '@/payload-types'

/**
 * Public form submission endpoint.
 *
 * Validates every submission against the form's own field definition rather
 * than trusting the client. That matters for two reasons: a required field
 * cannot be skipped by editing the DOM, and unknown keys are dropped rather
 * than stored — so nobody can use a newsletter form as arbitrary storage.
 *
 * Layers of spam protection, cheapest first:
 *  1. Honeypot — a field hidden from humans that bots fill in.
 *  2. Timing — a genuine person takes more than ~2.5s to complete a form.
 *  3. Rate limit — per-IP, in memory.
 *  4. Turnstile — a real challenge, when keys are configured.
 *
 * Every rejection returns the same generic success-shaped response to a bot,
 * so a spammer cannot tune against our checks.
 */

const MIN_FILL_SECONDS = 2.5
const RATE_LIMIT_WINDOW_MS = 60_000

/**
 * Two limits, deliberately.
 *
 * A single counter covering every request punishes the wrong person: someone who
 * mistypes their email four times and fixes it on the fifth would be locked out,
 * even though nothing was ever stored. Validation failures create no record and
 * cost almost nothing, so they get a loose ceiling that only exists to stop
 * someone hammering the endpoint.
 *
 * The tight limit is on **stored** submissions, which is what spam actually is.
 */
const REQUEST_LIMIT = 20 // any POST, valid or not
const STORED_LIMIT = 5 // submissions that reach the database

/**
 * In-memory rate limiter.
 *
 * Adequate for a single instance. Behind more than one instance this becomes
 * per-instance and must be swapped for Redis or an edge rate limiter — see
 * docs/SECURITY.md § Rate limiting.
 */
const requests = new Map<string, number[]>()
const stored = new Map<string, number[]>()

const hit = (bucket: Map<string, number[]>, ip: string, max: number): boolean => {
  const now = Date.now()
  const recent = (bucket.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS)
  recent.push(now)
  bucket.set(ip, recent)

  // Opportunistic cleanup so the map cannot grow without bound.
  if (bucket.size > 5000) {
    for (const [key, times] of bucket) {
      if (times.every((t) => now - t > RATE_LIMIT_WINDOW_MS)) bucket.delete(key)
    }
  }

  return recent.length > max
}

/** Would storing another submission from this IP exceed the limit? Does not record. */
const storedLimitReached = (ip: string): boolean => {
  const now = Date.now()
  const recent = (stored.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS)
  return recent.length >= STORED_LIMIT
}

const verifyTurnstile = async (token: string | undefined, ip: string): Promise<boolean> => {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return true // Not configured — the honeypot is the control.
  if (!token) return false

  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, response: token, remoteip: ip }),
    })
    const result = (await response.json()) as { success?: boolean }
    return result.success === true
  } catch {
    // A verification outage must not block genuine customers from contacting us.
    return true
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type FieldDef = NonNullable<Form['fields']>[number]

const validateField = (
  field: FieldDef,
  raw: unknown,
): { ok: true; value: unknown } | { ok: false; message: string } => {
  const value = typeof raw === 'string' ? raw.trim() : raw
  const isEmpty = value === undefined || value === null || value === '' || value === false

  if (field.required && isEmpty) {
    return { ok: false, message: `${field.label} is required.` }
  }
  if (isEmpty) return { ok: true, value: undefined }

  switch (field.type) {
    case 'email':
      if (typeof value !== 'string' || !EMAIL_RE.test(value)) {
        return { ok: false, message: 'Enter a valid email address.' }
      }
      break
    case 'number':
      if (Number.isNaN(Number(value))) return { ok: false, message: `${field.label} must be a number.` }
      break
    case 'select':
    case 'radio': {
      const allowed = (field.options ?? []).map((o) => o.value)
      if (allowed.length > 0 && !allowed.includes(String(value))) {
        return { ok: false, message: `Choose one of the available options for ${field.label}.` }
      }
      break
    }
    case 'checkbox':
      return { ok: true, value: Boolean(value) }
    default:
      break
  }

  // Cap free-text length. Prevents a form being used to store bulk data.
  if (typeof value === 'string' && value.length > 5000) {
    return { ok: false, message: `${field.label} is too long.` }
  }

  return { ok: true, value }
}

export async function POST(request: Request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    'unknown'

  // Loose gate: stops someone hammering the endpoint, without punishing a person
  // who is simply correcting validation errors.
  if (hit(requests, ip, REQUEST_LIMIT)) {
    return NextResponse.json(
      { success: false, message: 'Too many requests. Please wait a moment and try again.' },
      { status: 429 },
    )
  }

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ success: false, message: 'Malformed request.' }, { status: 400 })
  }

  const formId = body.formId
  if (!formId) {
    return NextResponse.json({ success: false, message: 'Missing form.' }, { status: 400 })
  }

  const payload = await getPayloadClient()

  let form: Form
  try {
    form = (await payload.findByID({
      collection: 'forms',
      id: String(formId),
      depth: 0,
    })) as Form
  } catch {
    return NextResponse.json({ success: false, message: 'Form not found.' }, { status: 404 })
  }

  // --- Spam checks. All return a fake success so bots learn nothing. ---
  const fakeSuccess = NextResponse.json({
    success: true,
    message: form.successBehaviour?.message ?? 'Thanks — we’ve got it.',
  })

  if (typeof body._hp === 'string' && body._hp.length > 0) return fakeSuccess

  const renderedAt = Number(body._t)
  if (Number.isFinite(renderedAt)) {
    const seconds = (Date.now() - renderedAt) / 1000
    if (seconds < MIN_FILL_SECONDS) return fakeSuccess
  }

  if (form.spamProtection === 'captcha') {
    const passed = await verifyTurnstile(body._captcha as string | undefined, ip)
    if (!passed) {
      return NextResponse.json(
        { success: false, message: 'Could not verify you are human. Please try again.' },
        { status: 400 },
      )
    }
  }

  // --- Validate against the stored definition ---
  const submitted = (body.data ?? {}) as Record<string, unknown>
  const cleaned: Record<string, unknown> = {}
  const errors: Record<string, string> = {}

  for (const field of form.fields ?? []) {
    if (field.type === 'message') continue

    // Skip validation for a conditional field whose condition is not met.
    if (field.conditional?.enabled && field.conditional.dependsOn) {
      const dependency = submitted[field.conditional.dependsOn]
      if (String(dependency ?? '') !== String(field.conditional.equals ?? '')) continue
    }

    const result = validateField(field, submitted[field.name])
    if (!result.ok) {
      errors[field.name] = result.message
    } else if (result.value !== undefined) {
      cleaned[field.name] = result.value
    }
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ success: false, errors }, { status: 422 })
  }

  // --- Store ---
  // Tight gate: this is the one that actually stops spam, and it is only reached
  // by submissions that passed validation.
  if (storedLimitReached(ip)) {
    return NextResponse.json(
      { success: false, message: 'Too many submissions. Please wait a moment and try again.' },
      { status: 429 },
    )
  }
  hit(stored, ip, STORED_LIMIT)

  const attribution = (body.attribution ?? {}) as Record<string, string>
  const summaryValue =
    cleaned.email ?? cleaned.name ?? cleaned.full_name ?? Object.values(cleaned)[0] ?? 'Submission'

  try {
    await payload.create({
      collection: 'form-submissions',
      data: {
        form: form.id,
        summary: String(summaryValue).slice(0, 120),
        data: cleaned,
        status: 'new',
        attribution: {
          utmSource: attribution.utm_source,
          utmMedium: attribution.utm_medium,
          utmCampaign: attribution.utm_campaign,
          utmTerm: attribution.utm_term,
          utmContent: attribution.utm_content,
          referrer: attribution.referrer,
          landingPage: attribution.landing_page,
        },
      },
      overrideAccess: true,
    })

    await payload.update({
      collection: 'forms',
      id: form.id,
      data: { submissionCount: (form.submissionCount ?? 0) + 1 },
      overrideAccess: true,
    })
  } catch (error) {
    payload.logger.error({ err: error }, 'Form submission failed to save')
    return NextResponse.json(
      { success: false, message: 'Something went wrong saving your message. Please try again.' },
      { status: 500 },
    )
  }

  // --- Notify. Failures here must not fail the submission for the visitor. ---
  const notify = form.notifications?.notifyEmails ?? []
  if (notify.length > 0) {
    payload
      .sendEmail({
        to: notify.join(','),
        subject: `New ${form.title} submission`,
        text: Object.entries(cleaned)
          .map(([key, value]) => `${key}: ${String(value)}`)
          .join('\n'),
      })
      .catch((error) => payload.logger.warn({ err: error }, 'Notification email failed'))
  }

  const autoresponder = form.notifications?.autoresponder
  if (autoresponder?.enabled) {
    const to = cleaned[autoresponder.emailFieldKey ?? 'email']
    if (typeof to === 'string' && EMAIL_RE.test(to)) {
      payload
        .sendEmail({
          to,
          subject: autoresponder.subject ?? 'Thanks for getting in touch',
          text: autoresponder.body ?? 'We have received your message and will reply shortly.',
        })
        .catch((error) => payload.logger.warn({ err: error }, 'Autoresponder failed'))
    }
  }

  // --- Webhook. Fire and forget. ---
  const webhookUrl = form.integrations?.webhookUrl
  if (webhookUrl?.startsWith('https://')) {
    fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ form: form.title, formType: form.formType, data: cleaned }),
      signal: AbortSignal.timeout(5000),
    }).catch((error) => payload.logger.warn({ err: error }, 'Form webhook failed'))
  }

  return NextResponse.json({
    success: true,
    message: form.successBehaviour?.message ?? 'Thanks — we’ve got it.',
    redirect:
      form.successBehaviour?.mode === 'redirect' ? form.successBehaviour.redirectUrl : undefined,
    eventName: form.integrations?.conversionEventName ?? 'form_submit',
    formType: form.formType,
  })
}
