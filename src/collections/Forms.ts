import type { CollectionConfig } from 'payload'
import {
  anyone,
  canManageMarketing,
  canManageMarketingField,
  rolesAccess,
  superAdminFieldOnly,
} from '@/access'
import { logActivity } from '@/hooks/logActivity'

/**
 * Form builder.
 *
 * Fields are defined as data so a marketer can add a "How did you hear about
 * us?" dropdown without a deploy. The storefront renders them generically in
 * `<DynamicForm>`, and the submission endpoint validates against the same
 * definition — so a field cannot be spoofed by posting extra keys.
 */
export const Forms: CollectionConfig = {
  slug: 'forms',
  labels: { singular: 'Form', plural: 'Forms' },
  admin: {
    useAsTitle: 'title',
    group: 'Marketing',
    defaultColumns: ['title', 'formType', 'submissionCount', 'updatedAt'],
    description: 'Build a form once, then drop it into any page with the Form section.',
  },
  access: {
    read: anyone, // The storefront needs the definition to render the form.
    create: canManageMarketing,
    update: canManageMarketing,
    delete: rolesAccess('marketingManager', 'storeAdmin'),
  },
  hooks: { afterChange: [logActivity('forms')] },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Form name' },
    {
      name: 'formType',
      type: 'select',
      required: true,
      label: 'Purpose',
      defaultValue: 'contact',
      options: [
        { label: 'Contact', value: 'contact' },
        { label: 'Newsletter signup', value: 'newsletter' },
        { label: 'Product question', value: 'productQuestion' },
        { label: 'Wholesale enquiry', value: 'wholesale' },
        { label: 'Ambassador application', value: 'ambassador' },
        { label: 'Instructor partnership', value: 'instructor' },
        { label: 'Press enquiry', value: 'press' },
        { label: 'General support', value: 'support' },
        { label: 'Returns request', value: 'returns' },
        { label: 'Restock notification', value: 'restock' },
      ],
      admin: { description: 'Determines the analytics event name and the default routing.' },
    },
    {
      name: 'intro',
      type: 'textarea',
      label: 'Intro text',
    },
    {
      name: 'fields',
      type: 'array',
      label: 'Fields',
      minRows: 1,
      admin: {
        initCollapsed: true,
        components: { RowLabel: '@/components/admin/RowLabels#FormFieldRowLabel' },
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'name',
              type: 'text',
              required: true,
              label: 'Field key',
              admin: {
                width: '50%',
                description: 'Lowercase, no spaces — e.g. full_name. This is what appears in the export.',
              },
              validate: (v: unknown) =>
                typeof v === 'string' && /^[a-z][a-z0-9_]*$/.test(v)
                  ? true
                  : 'Lowercase letters, numbers, and underscores; start with a letter.',
            },
            { name: 'label', type: 'text', required: true, admin: { width: '50%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'type',
              type: 'select',
              required: true,
              defaultValue: 'text',
              options: [
                { label: 'Single line text', value: 'text' },
                { label: 'Email address', value: 'email' },
                { label: 'Phone number', value: 'tel' },
                { label: 'Long text', value: 'textarea' },
                { label: 'Number', value: 'number' },
                { label: 'Dropdown', value: 'select' },
                { label: 'Radio buttons', value: 'radio' },
                { label: 'Checkbox', value: 'checkbox' },
                { label: 'Date', value: 'date' },
                { label: 'File upload', value: 'file' },
                { label: 'Country', value: 'country' },
                { label: 'Explanatory text (not an input)', value: 'message' },
              ],
              admin: { width: '33%' },
            },
            {
              name: 'required',
              type: 'checkbox',
              label: 'Required',
              defaultValue: false,
              admin: { width: '33%' },
            },
            {
              name: 'width',
              type: 'select',
              label: 'Width',
              defaultValue: 'full',
              options: [
                { label: 'Full width', value: 'full' },
                { label: 'Half width', value: 'half' },
              ],
              admin: { width: '34%' },
            },
          ],
        },
        {
          name: 'placeholder',
          type: 'text',
          admin: {
            description:
              'Optional. Never use a placeholder instead of a label — it disappears as soon as someone types.',
          },
        },
        {
          name: 'helpText',
          type: 'text',
          label: 'Help text',
          admin: { description: 'Shown under the field and read out by screen readers.' },
        },
        {
          name: 'options',
          type: 'array',
          label: 'Choices',
          admin: { condition: (_, s) => ['select', 'radio'].includes(s?.type) },
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'value', type: 'text', required: true },
          ],
        },
        {
          name: 'conditional',
          type: 'group',
          label: 'Only show this field when…',
          fields: [
            {
              name: 'enabled',
              type: 'checkbox',
              label: 'Make this field conditional',
              defaultValue: false,
            },
            {
              name: 'dependsOn',
              type: 'text',
              label: 'Field key to watch',
              admin: { condition: (_, s) => s?.enabled },
            },
            {
              name: 'equals',
              type: 'text',
              label: '…has this value',
              admin: { condition: (_, s) => s?.enabled },
            },
          ],
        },
        {
          name: 'maxFileSizeMb',
          type: 'number',
          label: 'Max file size (MB)',
          defaultValue: 5,
          admin: { condition: (_, s) => s?.type === 'file' },
        },
      ],
    },
    {
      name: 'submitLabel',
      type: 'text',
      label: 'Button text',
      defaultValue: 'Send',
      required: true,
    },
    {
      name: 'successBehaviour',
      type: 'group',
      label: 'After submitting',
      fields: [
        {
          name: 'mode',
          type: 'select',
          defaultValue: 'message',
          options: [
            { label: 'Show a message', value: 'message' },
            { label: 'Go to another page', value: 'redirect' },
          ],
        },
        {
          name: 'message',
          type: 'textarea',
          defaultValue: 'Thanks — we’ve got it. We reply to everything within two working days.',
          admin: { condition: (_, s) => s?.mode !== 'redirect' },
        },
        {
          name: 'redirectUrl',
          type: 'text',
          admin: { condition: (_, s) => s?.mode === 'redirect' },
        },
      ],
    },
    {
      name: 'notifications',
      type: 'group',
      label: 'Emails',
      fields: [
        {
          name: 'notifyEmails',
          type: 'text',
          hasMany: true,
          label: 'Send a notification to',
          admin: { description: 'Who gets told when someone submits this form.' },
        },
        {
          name: 'autoresponder',
          type: 'group',
          label: 'Autoresponder',
          fields: [
            { name: 'enabled', type: 'checkbox', label: 'Send a confirmation to the submitter', defaultValue: false },
            { name: 'subject', type: 'text', admin: { condition: (_, s) => s?.enabled } },
            { name: 'body', type: 'textarea', admin: { condition: (_, s) => s?.enabled } },
            {
              name: 'emailFieldKey',
              type: 'text',
              defaultValue: 'email',
              label: 'Which field holds their email address',
              admin: { condition: (_, s) => s?.enabled },
            },
          ],
        },
      ],
    },
    {
      name: 'integrations',
      type: 'group',
      label: 'Integrations',
      access: { read: canManageMarketingField, update: superAdminFieldOnly },
      fields: [
        {
          name: 'webhookUrl',
          type: 'text',
          label: 'Webhook URL',
          admin: {
            description:
              'Submissions are POSTed here as JSON. Use it to push into Klaviyo, a CRM, or Zapier. Must be https.',
          },
          validate: (v: unknown) => {
            if (!v) return true
            return typeof v === 'string' && v.startsWith('https://')
              ? true
              : 'Webhooks must use https://'
          },
        },
        {
          name: 'listId',
          type: 'text',
          label: 'Marketing list ID',
          admin: { description: 'The Klaviyo/Mailchimp list this signup should join.' },
        },
        {
          name: 'conversionEventName',
          type: 'text',
          label: 'Analytics event name',
          defaultValue: 'form_submit',
          admin: { description: 'Fired on the data layer when the form succeeds.' },
        },
      ],
    },
    {
      name: 'spamProtection',
      type: 'select',
      label: 'Spam protection',
      defaultValue: 'honeypot',
      options: [
        { label: 'Honeypot + timing check (no visitor friction)', value: 'honeypot' },
        { label: 'CAPTCHA challenge', value: 'captcha' },
      ],
      admin: {
        description:
          'CAPTCHA needs TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY set in the environment; without them it falls back to the honeypot.',
      },
    },
    {
      name: 'submissionCount',
      type: 'number',
      label: 'Submissions',
      defaultValue: 0,
      admin: { position: 'sidebar', readOnly: true },
      access: { update: () => false },
    },
  ],
}

/**
 * Stored submissions.
 *
 * `create` is public because the storefront posts here — but everything else is
 * staff-only, and the data is never readable without authentication. Personal
 * data lives here, so it is also the collection your privacy policy's retention
 * schedule has to name.
 */
export const FormSubmissions: CollectionConfig = {
  slug: 'form-submissions',
  labels: { singular: 'Submission', plural: 'Form submissions' },
  admin: {
    useAsTitle: 'summary',
    group: 'Marketing',
    defaultColumns: ['summary', 'form', 'createdAt', 'status'],
    description:
      'Contains personal data. Delete on the schedule set out in your privacy policy.',
  },
  access: {
    read: canManageMarketing,
    create: anyone,
    update: canManageMarketing,
    delete: rolesAccess('marketingManager', 'storeAdmin'),
  },
  fields: [
    { name: 'form', type: 'relationship', relationTo: 'forms', required: true },
    {
      name: 'summary',
      type: 'text',
      admin: { readOnly: true, description: 'Generated from the first named field.' },
    },
    {
      name: 'data',
      type: 'json',
      label: 'Submitted values',
      admin: { readOnly: true },
    },
    {
      name: 'attachments',
      type: 'array',
      label: 'Uploaded files',
      fields: [{ name: 'file', type: 'upload', relationTo: 'media' }],
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'In progress', value: 'inProgress' },
        { label: 'Resolved', value: 'resolved' },
        { label: 'Spam', value: 'spam' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'attribution',
      type: 'group',
      label: 'Where they came from',
      admin: { readOnly: true },
      fields: [
        { name: 'utmSource', type: 'text' },
        { name: 'utmMedium', type: 'text' },
        { name: 'utmCampaign', type: 'text' },
        { name: 'utmTerm', type: 'text' },
        { name: 'utmContent', type: 'text' },
        { name: 'referrer', type: 'text' },
        { name: 'landingPage', type: 'text' },
      ],
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      label: 'Internal notes',
    },
  ],
}
