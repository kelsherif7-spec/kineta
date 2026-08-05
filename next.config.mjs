import { withPayload } from '@payloadcms/next/withPayload'

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Modern formats first; Next negotiates per Accept header.
  images: {
    formats: ['image/avif', 'image/webp'],
    // Remote placeholder art is allowed so the seeded catalogue renders before
    // real photography is uploaded. Remove hosts you do not use.
    remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }],
  },
  experimental: {
    // Trim the client bundle for the icon/util barrels we import from.
    optimizePackageImports: ['@payloadcms/ui'],
  },
  // Security headers. `Content-Security-Policy` is intentionally NOT set here:
  // the tracking-script manager injects third-party tags at runtime, so the CSP
  // has to be assembled from the enabled script list. See docs/SECURITY.md.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ]
  },
  async redirects() {
    return [
      // Editor-managed redirects live in the `redirects` collection and are
      // resolved in middleware. These are only build-time structural ones.
      { source: '/shop', destination: '/shop-all', permanent: true },
      { source: '/blog', destination: '/journal', permanent: true },
    ]
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
