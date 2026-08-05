'use client'

import React from 'react'
import { useRowLabel } from '@payloadcms/ui'

type Variant = {
  colour?: string
  size?: string
  sku?: string
  inventory?: number
  lowStockThreshold?: number
  status?: string
}

/**
 * Collapsed-row summary for product variants.
 *
 * A product with 6 colours across 8 sizes is 48 rows. Without stock visible on
 * the collapsed row, a merchandiser has to open every one to find what has sold
 * out — so the label leads with colour/size and flags low and zero stock.
 */
export const VariantRowLabel: React.FC = () => {
  const { data, rowNumber } = useRowLabel<Variant>()

  if (!data?.colour && !data?.size) {
    return <span>Variant {String((rowNumber ?? 0) + 1).padStart(2, '0')}</span>
  }

  const stock = data.inventory ?? 0
  const threshold = data.lowStockThreshold ?? 5
  const isOut = stock <= 0
  const isLow = !isOut && stock <= threshold

  const flag = isOut ? 'Out of stock' : isLow ? `Low — ${stock} left` : `${stock} in stock`
  const colour = isOut ? '#c0392b' : isLow ? '#b4731a' : 'inherit'

  return (
    <span>
      <strong>
        {data.colour} · {String(data.size ?? '').toUpperCase()}
      </strong>
      {data.sku ? <span style={{ opacity: 0.6 }}> · {data.sku}</span> : null}
      <span style={{ color: colour, marginLeft: '0.5rem' }}>· {flag}</span>
      {data.status && data.status !== 'active' ? (
        <span style={{ opacity: 0.6 }}> · {data.status}</span>
      ) : null}
    </span>
  )
}
