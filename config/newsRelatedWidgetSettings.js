// config/newsRelatedWidgetSettings.js — تنظیمات ویجت مطالب مرتبط مجله

export const NEWS_RELATED_FONTS = [
  { id: 'iran', label: 'ایران', css: "var(--font-iran, 'iran', Tahoma, sans-serif)" },
  {
    id: 'iran_bold',
    label: 'ایران بولد',
    css: "var(--font-iran-bold, 'iran_bold', Tahoma, sans-serif)",
  },
  {
    id: 'iran_extra',
    label: 'ایران اکسترا',
    css: "var(--font-iran-extra, 'iran_extra', Tahoma, sans-serif)",
  },
]

export const NEWS_RELATED_FONT_FIELDS = [
  { key: 'font_title', label: 'عنوان ویجت و کارت‌ها' },
  { key: 'font_body', label: 'متن کارت و متا' },
]

export const NEWS_RELATED_SOURCES = [
  { id: 'same_category', label: 'همان دسته' },
  { id: 'latest', label: 'تازه‌ترین‌ها' },
  { id: 'featured', label: 'ویژه‌ها' },
]

export const NEWS_RELATED_CARD_STYLES = [
  { id: 'editorial', label: 'سردبیری' },
  { id: 'classic', label: 'کلاسیک' },
  { id: 'split', label: 'تصویر کنار متن' },
  { id: 'overlay', label: 'روی تصویر' },
  { id: 'cover', label: 'کاور' },
]

export const NEWS_RELATED_LAYOUTS = [
  { id: 'list', label: 'لیست عمودی' },
  { id: 'stack', label: 'کارت‌های فشرده' },
]

const FONT_IDS = new Set(NEWS_RELATED_FONTS.map((f) => f.id))
const SOURCE_IDS = new Set(NEWS_RELATED_SOURCES.map((s) => s.id))
const CARD_IDS = new Set(NEWS_RELATED_CARD_STYLES.map((s) => s.id))
const LAYOUT_IDS = new Set(NEWS_RELATED_LAYOUTS.map((s) => s.id))

export const DEFAULT_NEWS_RELATED_WIDGET_SETTINGS = {
  enabled: true,
  show_on_desktop: true,
  show_on_mobile: true,
  source: 'same_category',
  fallback_latest: true,
  limit: 4,
  layout: 'list',
  card_style: 'editorial',
  sticky: true,
  sticky_top: 12,
  show_title: true,
  title_fa: 'مطالب مرتبط',
  title_en: 'Related stories',
  show_empty: true,
  empty_fa: 'مطلب مرتبطی پیدا نشد',
  empty_en: 'No related stories yet',
  show_back_link: true,
  back_fa: 'همه مطالب مجله',
  back_en: 'All magazine stories',
  back_href: '/news',
  show_card_image: true,
  show_card_title: true,
  show_card_excerpt: false,
  show_card_date: true,
  show_card_source: false,
  show_read_more: false,
  show_likes: false,
  show_share: false,
  font_title: 'iran_extra',
  font_body: 'iran',
  title_font_size: 15,
  card_title_font_size: 14,
  body_font_size: 12,
  ink_color: '#2a1a0e',
  muted_color: '#6f675c',
  accent_color: '#d4621a',
  surface_bg: 'rgba(255, 255, 255, 0.86)',
  border_color: 'rgba(42, 26, 14, 0.1)',
  card_radius: 18,
  gap: 12,
  margin_top: 0,
}

function pxNum(v, fallback, max) {
  const n = Number(v)
  if (!Number.isFinite(n)) return fallback
  return Math.max(0, Math.min(max, Math.round(n)))
}

function colorStr(v, fallback) {
  const s = String(v ?? '').trim()
  if (!s) return fallback
  if (s.toLowerCase() === 'transparent') return 'transparent'
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(s)) return s
  if (/^rgba?\(/i.test(s) || /^hsla?\(/i.test(s)) return s
  return fallback
}

function textStr(v, fallback) {
  const s = String(v ?? '').trim()
  return s || fallback
}

export function resolveNewsRelatedFontCss(id, isEn = false) {
  if (isEn) return 'Arial, Helvetica, sans-serif'
  const hit = NEWS_RELATED_FONTS.find((f) => f.id === id)
  return (hit || NEWS_RELATED_FONTS[0]).css
}

export function normalizeNewsRelatedWidgetSettings(raw = {}) {
  const d = DEFAULT_NEWS_RELATED_WIDGET_SETTINGS
  const s = { ...d, ...(raw && typeof raw === 'object' ? raw : {}) }
  s.enabled = s.enabled !== false
  s.show_on_desktop = s.show_on_desktop !== false
  s.show_on_mobile = s.show_on_mobile !== false
  s.source = SOURCE_IDS.has(s.source) ? s.source : d.source
  s.fallback_latest = s.fallback_latest !== false
  s.limit = Math.max(1, Math.min(12, pxNum(s.limit, d.limit, 12) || d.limit))
  s.layout = LAYOUT_IDS.has(s.layout) ? s.layout : d.layout
  s.card_style = CARD_IDS.has(s.card_style) ? s.card_style : d.card_style
  s.sticky = s.sticky !== false
  s.sticky_top = Math.max(0, Math.min(80, pxNum(s.sticky_top, d.sticky_top, 80)))
  s.show_title = s.show_title !== false
  s.title_fa = textStr(s.title_fa, d.title_fa)
  s.title_en = textStr(s.title_en, d.title_en)
  s.show_empty = s.show_empty !== false
  s.empty_fa = textStr(s.empty_fa, d.empty_fa)
  s.empty_en = textStr(s.empty_en, d.empty_en)
  s.show_back_link = s.show_back_link !== false
  s.back_fa = textStr(s.back_fa, d.back_fa)
  s.back_en = textStr(s.back_en, d.back_en)
  s.back_href = textStr(s.back_href, d.back_href)
  ;[
    'show_card_image',
    'show_card_title',
    'show_card_excerpt',
    'show_card_date',
    'show_card_source',
    'show_read_more',
    'show_likes',
    'show_share',
  ].forEach((k) => {
    s[k] = k === 'show_card_excerpt' || k === 'show_card_source' || k === 'show_read_more' || k === 'show_likes' || k === 'show_share'
      ? !!s[k]
      : s[k] !== false
  })
  NEWS_RELATED_FONT_FIELDS.forEach(({ key }) => {
    s[key] = FONT_IDS.has(s[key]) ? s[key] : d[key]
  })
  s.title_font_size = Math.max(12, Math.min(28, pxNum(s.title_font_size, d.title_font_size, 28) || d.title_font_size))
  s.card_title_font_size = Math.max(
    11,
    Math.min(22, pxNum(s.card_title_font_size, d.card_title_font_size, 22) || d.card_title_font_size),
  )
  s.body_font_size = Math.max(10, Math.min(18, pxNum(s.body_font_size, d.body_font_size, 18) || d.body_font_size))
  s.ink_color = colorStr(s.ink_color, d.ink_color)
  s.muted_color = colorStr(s.muted_color, d.muted_color)
  s.accent_color = colorStr(s.accent_color, d.accent_color)
  s.surface_bg = colorStr(s.surface_bg, d.surface_bg)
  s.border_color = colorStr(s.border_color, d.border_color)
  s.card_radius = Math.max(0, Math.min(32, pxNum(s.card_radius, d.card_radius, 32)))
  s.gap = Math.max(4, Math.min(28, pxNum(s.gap, d.gap, 28) || d.gap))
  s.margin_top = pxNum(s.margin_top, d.margin_top, 160)
  return s
}

export function newsRelatedWidgetCssVars(settings, isEn = false) {
  const n = normalizeNewsRelatedWidgetSettings(settings)
  return {
    '--nr-ink': n.ink_color,
    '--nr-muted': n.muted_color,
    '--nr-accent': n.accent_color,
    '--nr-surface': n.surface_bg,
    '--nr-border': n.border_color,
    '--nr-radius': `${n.card_radius}px`,
    '--nr-gap': `${n.gap}px`,
    '--nr-mt': `${n.margin_top}px`,
    '--nr-sticky-top': `${n.sticky_top}px`,
    '--nr-title-fs': `${n.title_font_size}px`,
    '--nr-card-title-fs': `${n.card_title_font_size}px`,
    '--nr-body-fs': `${n.body_font_size}px`,
    '--nr-font-title': resolveNewsRelatedFontCss(n.font_title, isEn),
    '--nr-font-body': resolveNewsRelatedFontCss(n.font_body, isEn),
  }
}

export function isNewsRelatedWidgetType(type) {
  return String(type || '') === 'news_related'
}
