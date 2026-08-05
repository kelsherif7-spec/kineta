import { NextResponse } from 'next/server'
import { findRedirect } from '@/lib/payload'

/**
 * Redirect lookup for middleware.
 *
 * Middleware runs on the Edge runtime, which cannot open a database connection
 * — so the lookup is delegated to this Node route. The result is cached for an
 * hour, meaning the cost is one query per path per hour rather than one per
 * request.
 *
 * This endpoint only ever reveals whether a redirect exists for a given path,
 * which is already public information (following the redirect shows the same
 * thing), so it needs no authentication.
 */
export const runtime = 'nodejs'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const path = searchParams.get('path')

  if (!path || !path.startsWith('/')) {
    return NextResponse.json({ found: false }, { status: 400 })
  }

  try {
    const redirect = await findRedirect(path)
    if (!redirect) {
      return NextResponse.json(
        { found: false },
        { headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=3600' } },
      )
    }

    return NextResponse.json(
      { found: true, to: redirect.to, type: redirect.type ?? '301' },
      { headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=3600' } },
    )
  } catch {
    // A lookup failure must not turn a working page into an error.
    return NextResponse.json({ found: false }, { status: 200 })
  }
}
