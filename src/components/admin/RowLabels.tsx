'use client'

import React from 'react'
import { useRowLabel } from '@payloadcms/ui'

/** Navigation rows collapse to "Women — mega menu (4 columns)". */
export const NavRowLabel: React.FC = () => {
  const { data, rowNumber } = useRowLabel<{
    label?: string
    style?: string
    columns?: unknown[]
    badge?: string
  }>()

  if (!data?.label) return <span>Menu item {(rowNumber ?? 0) + 1}</span>

  const styleLabel =
    data.style === 'mega'
      ? `mega menu${data.columns?.length ? ` · ${data.columns.length} columns` : ''}`
      : data.style === 'dropdown'
        ? 'dropdown'
        : 'link'

  return (
    <span>
      <strong>{data.label}</strong>
      <span style={{ opacity: 0.6 }}> · {styleLabel}</span>
      {data.badge && data.badge !== 'none' ? (
        <span style={{ color: '#ff4a1c' }}> · {data.badge}</span>
      ) : null}
    </span>
  )
}

/** Form field rows collapse to "Email address — email, required". */
export const FormFieldRowLabel: React.FC = () => {
  const { data, rowNumber } = useRowLabel<{
    label?: string
    type?: string
    required?: boolean
  }>()

  if (!data?.label) return <span>Field {(rowNumber ?? 0) + 1}</span>

  return (
    <span>
      <strong>{data.label}</strong>
      <span style={{ opacity: 0.6 }}> · {data.type ?? 'text'}</span>
      {data.required ? <span style={{ color: '#c0392b' }}> · required</span> : null}
    </span>
  )
}
