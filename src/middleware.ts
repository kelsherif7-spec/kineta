import { NextResponse, type NextRequest } from 'next/server'

/**
 * Editor-managed redirects.
 *
 * Runs before routing, so a moved page issues a real 301 rather than a 404 —
 * which is what preserves its ranking and any inbound links.
 *
 * Deliberately narrow: the matcher excludes the admin panel, the API, static
 * assets, and anything with a file extension, so the redirect lookup only fires
 * for real page requests. Middleware on every asset request would be a
 * measurable latency tax for no benefit.
 */
export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  try {
    const lookup = await fetch(
      new URL(`/api/redirect?path=${encodeURIComponent(pathname)}`, request.url),
      {
        // Cached by the route handler's Cache-Control, so a hot path costs
        // nothing after the first request.
        next: { revalidate: 3600 },
      },
    )

    if (!lookup.ok) return NextResponse.next()

    const result = (await lookup.json()) as { found: boolean; to?: string; type?: string }
    if (!result.found || !result.to) return NextResponse.next()

    const destination = result.to.startsWith('http')
      ? result.to
      : new URL(`${result.to}${search}`, request.url)

    return NextResponse.redirect(destination, result.type === '302' ? 302 : 301)
  } catch {
    // Any failure falls through to normal routing. A broken redirect lookup
    // must never take the site down.
    return NextResponse.next()
  }
}

export const config = {
  matcher: [
    /*
     * Everything except:
     *  - /admin        (Payload's own panel)
     *  - /api          (route handlers, including the lookup itself)
     *  - /_next        (build output)
     *  - /media        (uploads)
     *  - files with an extension (favicon.ico, robots.txt, sitemap.xml, images)
     */
    '/((?!admin|api|_next/static|_next/image|media|.*\\.).*)',
  ],
}
