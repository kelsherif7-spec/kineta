/**
 * Inline guidance rendered inside the admin panel.
 *
 * These exist because the riskiest fields in this CMS — raw HTML, tracking
 * code, fictional addresses — are exactly the ones where a short warning at the
 * point of use prevents a real problem. A line in a manual nobody opens does
 * not.
 */
import React from 'react'

const Notice: React.FC<{ title: string; children: React.ReactNode; danger?: boolean }> = ({
  title,
  children,
  danger,
}) => (
  <div className={`kineta-notice${danger ? ' kineta-notice--danger' : ''}`} role="note">
    <strong>{title}</strong>
    {children}
  </div>
)

export const CustomHtmlNotice: React.FC = () => (
  <Notice title="Custom HTML runs with full access to the page" danger>
    Anything pasted here executes in every visitor’s browser and can read whatever is on the page,
    including what they type into forms. Only a Super Administrator can edit it. Use a proper
    section instead wherever one exists.
  </Notice>
)

export const SocialFeedNotice: React.FC = () => (
  <Notice title="Social embeds need consent and slow the page">
    Third-party feed widgets set marketing cookies, so this section stays hidden until the visitor
    accepts that category. Always add fallback images below — without them, a visitor who declines
    sees an empty space.
  </Notice>
)

export const StoreLocatorNotice: React.FC = () => (
  <Notice title="Placeholder feature">
    This section lists stockists as plain text. There is no map integration yet — the component and
    data model are in place so one can be added without re-entering the locations. Do not publish
    invented addresses as real trading locations.
  </Notice>
)

export const ConsentLegalNotice: React.FC = () => (
  <Notice title="This is a consent mechanism, not legal compliance" danger>
    These controls decide which scripts load before a visitor chooses. Whether your categories,
    wording, default states, and retention periods actually satisfy UK GDPR, PECR, the EU ePrivacy
    Directive, CPRA, or any other regime is a legal question. Have a qualified lawyer review this
    configuration and your privacy policy before you take a single order.
  </Notice>
)
