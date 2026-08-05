import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { s3Storage } from '@payloadcms/storage-s3'
import {
  lexicalEditor,
  HeadingFeature,
  FixedToolbarFeature,
  InlineToolbarFeature,
  LinkFeature,
  BlocksFeature,
  UnorderedListFeature,
  OrderedListFeature,
  BoldFeature,
  ItalicFeature,
  ParagraphFeature,
  BlockquoteFeature,
  HorizontalRuleFeature,
  UploadFeature,
} from '@payloadcms/richtext-lexical'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Products } from './collections/Products'
import { ProductCollections } from './collections/ProductCollections'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Forms, FormSubmissions } from './collections/Forms'
import { TrackingScripts } from './collections/TrackingScripts'
import {
  Categories,
  Testimonials,
  Reviews,
  Faqs,
  SizeGuides,
  Redirects,
  ActivityLog,
} from './collections/Support'

import { SiteSettings } from './globals/SiteSettings'
import { Navigation } from './globals/Navigation'
import { AnnouncementBar, CookieConsent, SeoDefaults } from './globals/Marketing'

const dirname = path.dirname(fileURLToPath(import.meta.url))

const serverURL = process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000'

export default buildConfig({
  serverURL,
  secret: process.env.PAYLOAD_SECRET ?? '',

  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: '— KINETA CMS',
      description: 'Content management for the KINETA storefront.',
    },
    components: {
      // Replaces the default Payload dashboard with a task-oriented one:
      // "what needs my attention" rather than "here are 18 collections".
      beforeDashboard: ['@/components/admin/DashboardWelcome#DashboardWelcome'],
    },
    // Live preview panel dimensions offered in the editor.
    livePreview: {
      breakpoints: [
        { label: 'Phone', name: 'phone', width: 390, height: 844 },
        { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
        { label: 'Laptop', name: 'laptop', width: 1280, height: 800 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },

  collections: [
    // Commerce
    Products,
    ProductCollections,
    SizeGuides,
    Reviews,
    // Content
    Pages,
    Posts,
    Categories,
    Media,
    Faqs,
    Testimonials,
    // Marketing
    Forms,
    FormSubmissions,
    TrackingScripts,
    // Administration
    Users,
    Redirects,
    ActivityLog,
  ],

  globals: [SiteSettings, Navigation, AnnouncementBar, SeoDefaults, CookieConsent],

  /**
   * The rich-text feature set is deliberately narrow. Every feature enabled
   * here is a decision an editor can make, and an editor who can set arbitrary
   * font sizes and colours will eventually produce a page that does not look
   * like the brand. Headings, emphasis, lists, quotes, links, and images cover
   * genuine editorial need; everything else belongs in a block.
   */
  editor: lexicalEditor({
    features: () => [
      ParagraphFeature(),
      HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
      BoldFeature(),
      ItalicFeature(),
      UnorderedListFeature(),
      OrderedListFeature(),
      BlockquoteFeature(),
      HorizontalRuleFeature(),
      LinkFeature({
        enabledCollections: ['pages', 'products', 'collections', 'posts'],
      }),
      UploadFeature({
        collections: {
          media: {
            fields: [
              {
                name: 'caption',
                type: 'text',
                label: 'Caption',
              },
              {
                name: 'size',
                type: 'select',
                defaultValue: 'full',
                options: [
                  { label: 'Full width', value: 'full' },
                  { label: 'Wide', value: 'wide' },
                  { label: 'Inline', value: 'inline' },
                ],
              },
            ],
          },
        },
      }),
      FixedToolbarFeature(),
      InlineToolbarFeature(),
      BlocksFeature({ blocks: [] }),
    ],
  }),

  /**
   * Database, chosen from the connection string.
   *
   * SQLite is a local convenience — it is a file, so it does not survive a
   * deploy on any serverless or container host. Setting DATABASE_URI to a
   * `postgres://` string switches the adapter with no code change, which is what
   * every hosted environment should do.
   *
   * `push` syncs the schema on boot. Excellent in development, unacceptable in
   * production: it alters a live schema with no review and no rollback. Real
   * deployments run migrations instead — see docs/DEPLOY-NETLIFY.md.
   */
  db: (process.env.DATABASE_URI ?? '').startsWith('postgres')
    ? postgresAdapter({
        pool: { connectionString: process.env.DATABASE_URI },
        push: false,
      })
    : sqliteAdapter({
        client: { url: process.env.DATABASE_URI ?? 'file:./kineta.db' },
        push: process.env.NODE_ENV !== 'production',
      }),

  /**
   * Media storage.
   *
   * Uploads land in ./public/media by default, which is fine locally and fatal
   * on Netlify, Vercel, or any container host — that directory is rebuilt on
   * every deploy, so every image would vanish. Setting S3_BUCKET moves uploads
   * to object storage instead. Cloudflare R2 is the cost-effective choice for an
   * image-heavy storefront because it charges no egress.
   */
  plugins: process.env.S3_BUCKET
    ? [
        s3Storage({
          collections: { media: true },
          bucket: process.env.S3_BUCKET,
          config: {
            endpoint: process.env.S3_ENDPOINT,
            region: process.env.S3_REGION ?? 'auto',
            credentials: {
              accessKeyId: process.env.S3_ACCESS_KEY_ID ?? '',
              secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? '',
            },
          },
        }),
      ]
    : [],

  sharp: (await import('sharp')).default,

  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },

  graphQL: {
    schemaOutputFile: path.resolve(dirname, '../generated-schema.graphql'),
    disablePlaygroundInProduction: true,
  },

  /**
   * CORS and CSRF are locked to the storefront origin. Without the CSRF entry,
   * a malicious site could ride an authenticated admin's cookie to make changes
   * on their behalf.
   */
  cors: [serverURL].filter(Boolean),
  csrf: [serverURL].filter(Boolean),

  upload: {
    limits: {
      fileSize: 25_000_000, // 25MB — enough for a short product video.
    },
  },

  // NOTE: Payload 3 has no top-level `rateLimit` key. Auth attempt limiting
  // lives on the Users collection (maxLoginAttempts/lockTime); request-level
  // throttling belongs at the edge or reverse proxy. See docs/SECURITY.md.

  telemetry: false,
})
