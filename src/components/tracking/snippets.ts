import type { TrackingScript } from '@/payload-types'

/**
 * Vendor snippet templates.
 *
 * Keeping the snippets here rather than in the database is the whole point of
 * the preset system: an editor supplies an ID, and the executable code comes
 * from source control where it has been reviewed. A compromised editor account
 * can change *which* GA property receives data; it cannot introduce new code.
 *
 * Every interpolated value passes through `esc()` first. The CMS already
 * validates each ID against a strict pattern, but a value could predate that
 * validator or arrive through the API, so escaping is applied unconditionally
 * — defence in depth, and it costs nothing.
 */

/**
 * Escape a value for safe inclusion inside a single-quoted JS string that is
 * itself inside an HTML <script> element.
 *
 * `</` is neutralised because the HTML parser terminates a script block on
 * `</script` regardless of JavaScript string context — this is the classic
 * script-injection escape and string escaping alone does not stop it.
 */
const esc = (value: string | null | undefined): string =>
  String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/"/g, '\\"')
    .replace(/\n/g, '')
    .replace(/\r/g, '')
    .replace(/<\//g, '<\\/')

/** Escape for an HTML attribute value. */
const escAttr = (value: string | null | undefined): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

type Builder = (id: string) => string

const BUILDERS: Record<string, Builder> = {
  ga4: (id) => `
window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments)}
gtag('js',new Date());
gtag('config','${esc(id)}',{send_page_view:true});
(function(){var s=document.createElement('script');s.async=true;
s.src='https://www.googletagmanager.com/gtag/js?id=${esc(id)}';
document.head.appendChild(s)})();`,

  gtm: (id) => `
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
f.parentNode.insertBefore(j,f)})(window,document,'script','dataLayer','${esc(id)}');`,

  googleAds: (id) => `
window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments)}
gtag('js',new Date());
gtag('config','${esc(id)}');
(function(){var s=document.createElement('script');s.async=true;
s.src='https://www.googletagmanager.com/gtag/js?id=${esc(id)}';
document.head.appendChild(s)})();`,

  metaPixel: (id) => `
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${esc(id)}');fbq('track','PageView');`,

  uet: (id) => `
(function(w,d,t,r,u){var f,n,i;w[u]=w[u]||[],f=function(){var o={ti:'${esc(id)}'};
o.q=w[u],w[u]=new UET(o),w[u].push('pageLoad')},n=d.createElement(t),n.src=r,n.async=1,
n.onload=n.onreadystatechange=function(){var s=this.readyState;
s&&s!=='loaded'&&s!=='complete'||(f(),n.onload=n.onreadystatechange=null)},
i=d.getElementsByTagName(t)[0],i.parentNode.insertBefore(n,i)})
(window,document,'script','//bat.bing.com/bat.js','uetq');`,

  pinterest: (id) => `
!function(e){if(!window.pintrk){window.pintrk=function(){window.pintrk.queue.push(
Array.prototype.slice.call(arguments))};var n=window.pintrk;n.queue=[],n.version='3.0';
var t=document.createElement('script');t.async=!0,t.src=e;
var r=document.getElementsByTagName('script')[0];
r.parentNode.insertBefore(t,r)}}('https://s.pinimg.com/ct/core.js');
pintrk('load','${esc(id)}');pintrk('page');`,

  tiktok: (id) => `
!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];
ttq.methods=['page','track','identify','instances','debug','on','off','once','ready','alias','group','enableCookie','disableCookie'];
ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};
for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);
ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e};
ttq.load=function(e,n){var r='https://analytics.tiktok.com/i18n/pixel/events.js';
ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};
var o=document.createElement('script');o.type='text/javascript';o.async=!0;o.src=r+'?sdkid='+e+'&lib='+t;
var a=document.getElementsByTagName('script')[0];a.parentNode.insertBefore(o,a)};
ttq.load('${esc(id)}');ttq.page()}(window,document,'ttq');`,

  snapchat: (id) => `
(function(e,t,n){if(e.snaptr)return;var a=e.snaptr=function(){
a.handleRequest?a.handleRequest.apply(a,arguments):a.queue.push(arguments)};a.queue=[];
var s='script',r=t.createElement(s);r.async=!0;r.src=n;
var u=t.getElementsByTagName(s)[0];u.parentNode.insertBefore(r,u)})
(window,document,'https://sc-static.net/scevent.min.js');
snaptr('init','${esc(id)}');snaptr('track','PAGE_VIEW');`,

  linkedin: (id) => `
_linkedin_partner_id='${esc(id)}';
window._linkedin_data_partner_ids=window._linkedin_data_partner_ids||[];
window._linkedin_data_partner_ids.push(_linkedin_partner_id);
(function(l){if(!l){window.lintrk=function(a,b){window.lintrk.q.push([a,b])};window.lintrk.q=[]}
var s=document.getElementsByTagName('script')[0];var b=document.createElement('script');
b.type='text/javascript';b.async=true;
b.src='https://snap.licdn.com/li.lms-analytics/insight.min.js';
s.parentNode.insertBefore(b,s)})(window.lintrk);`,

  klaviyo: (id) => `
(function(){var s=document.createElement('script');s.async=true;
s.src='https://static.klaviyo.com/onsite/js/klaviyo.js?company_id=${esc(id)}';
document.head.appendChild(s)})();`,

  mailchimp: (id) => `
!function(c,h,i,m,p){m=c.createElement(h),p=c.getElementsByTagName(h)[0],
m.async=1,m.src=i,p.parentNode.insertBefore(m,p)}
(document,'script','https://chimpstatic.com/mcjs-connected/js/users/${esc(id)}.js');`,

  hotjar: (id) => `
(function(h,o,t,j,a,r){h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
h._hjSettings={hjid:${Number(id) || 0},hjsv:6};a=o.getElementsByTagName('head')[0];
r=o.createElement('script');r.async=1;
r.src=t+h._hjSettings.hjid+j;a.appendChild(r)})
(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');`,

  clarity: (id) => `
(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;
y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})
(window,document,'clarity','script','${esc(id)}');`,
}

/** Meta-tag-only presets — these never produce executable code. */
const META_ONLY = new Set(['gsc', 'domainVerification'])

/**
 * Produce the markup for a script row, or null when there is nothing to render.
 */
export const buildSnippet = (script: TrackingScript): string | null => {
  const preset = script.preset ?? 'custom'

  if (META_ONLY.has(preset)) return null

  if (preset === 'custom') {
    // Super-Admin-authored. Rendered as-is by design — see the note in
    // TrackingScripts.tsx.
    return script.customCode?.trim() || null
  }

  const id = script.trackingId?.trim()
  if (!id) return null

  // GTM's body-start placement is the <noscript> iframe, not the loader.
  if (preset === 'gtm' && script.placement === 'bodyStart') {
    return `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${escAttr(
      id,
    )}" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>`
  }

  const builder = BUILDERS[preset]
  return builder ? builder(id).trim() : null
}

/**
 * The `<meta>` tags a script row contributes. Verification presets store their
 * token in `trackingId`, so they are translated here rather than requiring the
 * editor to also fill in the custom meta-tag array.
 */
export const buildMetaTags = (script: TrackingScript): Array<{ name: string; content: string }> => {
  const tags = [...(script.customMetaTags ?? [])].map((t) => ({
    name: t.name,
    content: t.content,
  }))

  const id = script.trackingId?.trim()
  if (id && script.preset === 'gsc') {
    tags.push({ name: 'google-site-verification', content: id })
  }

  return tags
}
