'use client'

import React from 'react'
import { TextInput, useField, useFormFields } from '@payloadcms/ui'
import type { TextFieldClientComponent } from 'payload'

/**
 * The tracking ID input, with the label and example adapted to whichever tool
 * is selected.
 *
 * The generic field said "ID / key", which meant an editor pasting a GA4
 * measurement ID had no way to know whether it wanted `G-…` or the whole
 * gtag snippet. Naming the expected shape at the point of entry is what stops
 * the most common support ticket this feature generates.
 */
const HINTS: Record<string, { label: string; example: string; where: string }> = {
  ga4: {
    label: 'Measurement ID',
    example: 'G-ABC1234XYZ',
    where: 'Google Analytics → Admin → Data streams → your web stream',
  },
  gtm: {
    label: 'Container ID',
    example: 'GTM-ABC1234',
    where: 'Tag Manager → Workspace, top right beside the container name',
  },
  gsc: {
    label: 'Verification token',
    example: 'the value inside content="…"',
    where: 'Search Console → Settings → Ownership verification → HTML tag',
  },
  googleAds: {
    label: 'Conversion ID',
    example: 'AW-123456789',
    where: 'Google Ads → Goals → Conversions → your conversion action',
  },
  metaPixel: {
    label: 'Pixel ID',
    example: '123456789012345',
    where: 'Meta Events Manager → Data sources → your pixel',
  },
  uet: { label: 'UET tag ID', example: '12345678', where: 'Microsoft Advertising → Tools → UET tag' },
  pinterest: { label: 'Tag ID', example: '2612345678901', where: 'Pinterest Ads → Conversions' },
  tiktok: { label: 'Pixel ID', example: 'CABC1234DEFG5678HIJ', where: 'TikTok Events Manager' },
  snapchat: { label: 'Pixel ID', example: 'a UUID', where: 'Snapchat Ads Manager → Events Manager' },
  linkedin: { label: 'Partner ID', example: '1234567', where: 'Campaign Manager → Insight Tag' },
  klaviyo: { label: 'Public API key', example: 'AbC123', where: 'Klaviyo → Settings → API keys' },
  mailchimp: { label: 'Audience ID', example: 'abc123def456', where: 'Mailchimp → Audience → Settings' },
  hotjar: { label: 'Site ID', example: '1234567', where: 'Hotjar → Sites & organisations' },
  clarity: { label: 'Project ID', example: 'abcd1234ef', where: 'Clarity → Settings → Overview' },
  domainVerification: {
    label: 'Verification value',
    example: 'the value inside content="…"',
    where: 'Whichever platform asked you to verify the domain',
  },
}

export const TrackingIdField: TextFieldClientComponent = (props) => {
  const { path, field } = props
  const { value, setValue, showError, errorMessage } = useField<string>({ path })

  const preset = useFormFields(([fields]) => {
    const f = fields.preset
    return typeof f?.value === 'string' ? f.value : 'ga4'
  })

  const hint = HINTS[preset]

  return (
    <div>
      <TextInput
        path={path}
        label={hint ? hint.label : (field?.label ?? 'ID / key')}
        value={value ?? ''}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setValue(e.target.value)}
        showError={showError}
        Error={errorMessage ? <div className="field-error">{errorMessage}</div> : undefined}
        placeholder={hint?.example}
      />
      {hint ? (
        <p style={{ fontSize: '0.75rem', opacity: 0.7, marginTop: '0.35rem' }}>
          Looks like <code>{hint.example}</code>. Find it in {hint.where}. Paste the ID only — not
          the whole snippet.
        </p>
      ) : null}
    </div>
  )
}
