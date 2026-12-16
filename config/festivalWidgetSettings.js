// config/festivalWidgetSettings.js — تنظیمات ویجت‌های ماژول نمایشگاه

export const FESTIVAL_WIDGET_TYPES = new Set([
  'festival_cta',
  'festival_matrix',
  'festival_sponsors',
  'festival_services',
  'festival_page',
])

export function isFestivalWidgetType(type) {
  return FESTIVAL_WIDGET_TYPES.has(String(type || ''))
}

/** @deprecated از tirparkWidgetSettings استفاده کنید */
export { isTirparkWidgetType, TIRPARK_WIDGET_TYPES } from './tirparkWidgetSettings'

export const DEFAULT_FESTIVAL_CTA_SETTINGS = {
  show_on_mobile: true,
  show_on_desktop: true,
  section_full: false,
  title: 'رزرو غرفه نمایشگاهی',
  subtitle: 'انتخاب غرفه از روی نقشه و ثبت رزرو با فیش واریزی',
  primary_label: 'مشاهده غرفه‌ها',
  secondary_label: 'مدیریت نمایشگاه',
  primary_href: '/festival',
  secondary_href: '/festival-manage',
  show_secondary: true,
  bg: '#2c481e',
  text_color: '#f4e0b8',
  muted_color: 'rgba(244, 224, 184, 0.88)',
  btn_bg: '#f4e0b8',
  btn_text: '#2c481e',
}

/* ─── ماتریس غرفه‌ها — الگوی BN مثل جدیدترین محصولات ─── */

export const FESTIVAL_MATRIX_DISPLAY_MODES = [
  { id: 'recycler', label: 'ریسایکلر افقی' },
  { id: 'grid', label: 'گرید' },
]

export const FESTIVAL_MATRIX_IMAGE_SHAPES = [
  { id: 'circle', label: 'دایره' },
  { id: 'rounded', label: 'مربع گرد' },
  { id: 'square', label: 'مربع تیز' },
]

export const FESTIVAL_MATRIX_IMAGE_OVERFLOWS = [
  { id: 'half_top', label: 'شناور از بالای کارت' },
  { id: 'inside', label: 'داخل کارت (تمام‌عرض)' },
  { id: 'none', label: 'داخل کارت (اندازه ثابت)' },
]

export const FESTIVAL_MATRIX_CARD_STYLES = [
  { id: 'soft', label: 'نرم' },
  { id: 'border', label: 'حاشیه‌دار' },
  { id: 'flat', label: 'تخت' },
]

export const FESTIVAL_MATRIX_HOVER_EFFECTS = [
  { id: 'lift', label: 'بلند شدن' },
  { id: 'fill', label: 'رنگ هاور' },
  { id: 'none', label: 'بدون هاور' },
]

export const FESTIVAL_MATRIX_HEAD_ALIGNS = [
  { id: 'start', label: 'راست' },
  { id: 'center', label: 'وسط' },
  { id: 'space', label: 'عنوان + لینک' },
]

export const FESTIVAL_MATRIX_ARROW_STYLES = [
  { id: 'circle', label: 'دایره' },
  { id: 'square', label: 'مربع' },
  { id: 'pill', label: 'کپسولی' },
  { id: 'ghost', label: 'شفاف' },
]

export const FESTIVAL_MATRIX_ARROW_PLACES = [
  { id: 'outside', label: 'خارج از کارت‌ها' },
  { id: 'overlay', label: 'روی کارت‌ها' },
]

export const FESTIVAL_MATRIX_SURFACE_MODES = [
  { id: 'transparent', label: 'شفاف' },
  { id: 'color', label: 'رنگی' },
]

export const FESTIVAL_MATRIX_SURFACE_SPANS = [
  { id: 'full', label: 'تمام عرض صفحه' },
  { id: 'container', label: 'فقط کانتینر' },
]

export const FESTIVAL_MATRIX_SPACE_FIELDS = [
  { key: 'padding_top', label: 'بالا' },
  { key: 'padding_right', label: 'راست' },
  { key: 'padding_bottom', label: 'پایین' },
  { key: 'padding_left', label: 'چپ' },
]

export const FESTIVAL_MATRIX_MARGIN_FIELDS = [
  { key: 'margin_top', label: 'بالا' },
  { key: 'margin_right', label: 'راست' },
  { key: 'margin_bottom', label: 'پایین' },
  { key: 'margin_left', label: 'چپ' },
]

export const FESTIVAL_MATRIX_COLOR_FIELDS = [
  { key: 'accent_color', label: 'اکسنت', fallback: '#2c481e' },
  { key: 'ink_color', label: 'متن اصلی سکشن', fallback: '#1a2e14' },
  { key: 'muted_color', label: 'متن فرعی سکشن', fallback: '#5c6b52' },
  { key: 'surface_bg', label: 'پس‌زمینه سکشن', fallback: '#f5f5f5' },
  { key: 'card_bg', label: 'پس‌زمینه کارت', fallback: '#ffffff' },
  { key: 'card_border', label: 'حاشیه کارت', fallback: 'rgba(44, 72, 30, 0.12)' },
  { key: 'hover_fill', label: 'هاور کارت', fallback: '#f3f6f0' },
  { key: 'head_title_color', label: 'عنوان بخش', fallback: '#1a2e14' },
  { key: 'subtitle_color', label: 'زیرعنوان بخش', fallback: '#5c6b52' },
  { key: 'eyebrow_color', label: 'برچسب بالای عنوان', fallback: '#2c481e' },
  { key: 'more_link_color', label: 'لینک همه', fallback: '#2c481e' },
  { key: 'card_title_color', label: 'عنوان کارت', fallback: '#1a2e14' },
  { key: 'card_desc_color', label: 'توضیح کارت', fallback: '#5c6b52' },
  { key: 'card_meta_color', label: 'متای کارت (تاریخ / حامی)', fallback: '#5c6b52' },
  { key: 'badge_bg', label: 'پس‌زمینه بج زنده', fallback: '#e8efe3' },
  { key: 'badge_text', label: 'متن بج زنده', fallback: '#2c481e' },
  { key: 'cta_bg', label: 'پس‌زمینه دکمه کارت', fallback: '#2c481e' },
  { key: 'cta_text', label: 'متن دکمه کارت', fallback: '#f4e0b8' },
  { key: 'countdown_bg', label: 'پس‌زمینه بج روز / تایمر', fallback: '#f3f6f0' },
  { key: 'countdown_text', label: 'رنگ دایره و متن شمارش', fallback: '#1a2e14' },
  { key: 'occ_taken_color', label: 'نوار ظرفیت — رزرو شده', fallback: '#2c481e' },
  { key: 'occ_remain_color', label: 'نوار ظرفیت — مانده', fallback: '#c5d4b8' },
  { key: 'recycler_arrow_bg', label: 'پس‌زمینه فلش', fallback: '#ffffff' },
  { key: 'recycler_arrow_color', label: 'رنگ فلش', fallback: '#3f3f3f' },
  { key: 'recycler_arrow_border', label: 'حاشیه فلش', fallback: '#dbdbdb' },
]

export const FESTIVAL_MATRIX_COLOR_GROUPS = [
  {
    id: 'section',
    label: 'سکشن',
    keys: ['accent_color', 'ink_color', 'muted_color', 'surface_bg'],
  },
  {
    id: 'head',
    label: 'عنوان و زیرعنوان',
    keys: [
      'head_title_color',
      'subtitle_color',
      'eyebrow_color',
      'more_link_color',
    ],
  },
  {
    id: 'card',
    label: 'کارت',
    keys: [
      'card_bg',
      'card_border',
      'hover_fill',
      'card_title_color',
      'card_desc_color',
      'card_meta_color',
    ],
  },
  {
    id: 'badge',
    label: 'بج و شمارش',
    keys: ['badge_bg', 'badge_text', 'countdown_bg', 'countdown_text'],
  },
  {
    id: 'occupancy',
    label: 'نوار ظرفیت غرفه',
    keys: ['occ_taken_color', 'occ_remain_color'],
  },
  {
    id: 'cta',
    label: 'دکمه کارت',
    keys: ['cta_bg', 'cta_text'],
  },
  {
    id: 'arrows',
    label: 'فلش ریسایکلر',
    keys: [
      'recycler_arrow_bg',
      'recycler_arrow_color',
      'recycler_arrow_border',
    ],
  },
]

export const DEFAULT_FESTIVAL_MATRIX_SETTINGS = {
  show_on_mobile: true,
  show_on_desktop: true,
  section_full: false,
  title: 'نمایشگاه‌های پیش‌رو',
  title_text: 'نمایشگاه‌های پیش‌رو',
  subtitle: 'تا شروع چقدر مانده؟ روی کارت بزنید و نقشه غرفه‌ها را ببینید',
  show_title: true,
  show_subtitle: true,
  head_title_size: 16,
  head_title_align: 'space',
  head_title_color: '#1a2e14',
  subtitle_color: '#5c6b52',
  eyebrow_color: '#2c481e',
  card_title_color: '#1a2e14',
  card_desc_color: '#5c6b52',
  card_meta_color: '#5c6b52',
  show_more_link: true,
  more_label: 'همه نمایشگاه‌ها',
  more_href: '/festival',
  more_link_color: '#2c481e',
  festival_id: null,
  limit: 8,
  display_mode: 'recycler',
  gap: 20,
  columns_min: 168,
  recycler_card_width: 168,
  recycler_show_arrows: true,
  recycler_arrow_place: 'outside',
  recycler_arrow_style: 'circle',
  recycler_arrow_size: 36,
  recycler_arrow_gap: 10,
  recycler_show_scrollbar: false,
  show_cover: true,
  image_shape: 'circle',
  image_overflow: 'half_top',
  image_size: 112,
  cover_height: 112,
  cover_radius: 999,
  show_badge: true,
  show_sponsors: true,
  show_sponsors_count: false,
  show_description: true,
  show_dates: false,
  show_booth_capacity: true,
  show_countdown: true,
  show_cta: true,
  cta_label: 'مشاهده نقشه',
  card_style: 'soft',
  card_radius: 35,
  hover_effect: 'lift',
  surface_mode: 'transparent',
  surface_span: 'full',
  surface_bg: '#f5f5f5',
  occ_taken_color: '#2c481e',
  occ_remain_color: '#c5d4b8',
  padding_top: 16,
  padding_bottom: 28,
  padding_right: 0,
  padding_left: 0,
  margin_top: 0,
  margin_right: 0,
  margin_bottom: 0,
  margin_left: 0,
  max_width: 0,
  accent_color: '#2c481e',
  ink_color: '#3f3f3f',
  muted_color: '#5c6658',
  card_bg: '#ffffff',
  card_border: 'rgba(44, 72, 30, 0.12)',
  hover_fill: '#f3f6f0',
  badge_bg: '#e8efe3',
  badge_text: '#2c481e',
  cta_bg: '#2c481e',
  cta_text: '#ffffff',
  countdown_bg: '#f3f6f0',
  countdown_text: '#1a2e14',
  recycler_arrow_bg: '#ffffff',
  recycler_arrow_color: '#3f3f3f',
  recycler_arrow_border: '#dbdbdb',
  theme_id: '',
}

export const FESTIVAL_SPONSORS_DISPLAY_MODES = [
  { id: 'recycler', label: 'ریسایکلر افقی' },
  { id: 'grid', label: 'گرید کارت' },
  { id: 'logo_strip', label: 'نوار لوگو فشرده' },
]

export const DEFAULT_FESTIVAL_SPONSORS_SETTINGS = {
  show_on_mobile: true,
  show_on_desktop: true,
  section_full: false,
  title: 'حامیان نمایشگاه',
  title_text: 'حامیان نمایشگاه',
  subtitle: 'برندهایی که این رویداد را همراهی می‌کنند',
  show_title: true,
  show_subtitle: true,
  head_title_size: 16,
  head_title_align: 'space',
  head_title_color: '#1a2e14',
  show_more_link: false,
  more_label: 'همه حامیان',
  more_href: '/festival-manage',
  more_link_color: '#2c481e',
  layout: 'recycler',
  display_mode: 'recycler',
  limit: 12,
  show_name: true,
  show_promo: false,
  show_contact: false,
  show_logo: true,
  image_shape: 'rounded',
  image_overflow: 'none',
  image_size: 72,
  cover_height: 72,
  cover_radius: 12,
  gap: 16,
  columns_min: 120,
  recycler_card_width: 128,
  recycler_show_arrows: true,
  recycler_arrow_place: 'outside',
  recycler_arrow_style: 'circle',
  recycler_arrow_size: 36,
  recycler_arrow_gap: 10,
  recycler_show_scrollbar: false,
  card_style: 'soft',
  card_radius: 18,
  hover_effect: 'lift',
  surface_mode: 'transparent',
  surface_span: 'full',
  surface_bg: '#f5f5f5',
  padding_top: 16,
  padding_bottom: 28,
  padding_right: 0,
  padding_left: 0,
  margin_top: 0,
  margin_right: 0,
  margin_bottom: 0,
  margin_left: 0,
  max_width: 0,
  accent_color: '#2c481e',
  ink_color: '#3f3f3f',
  muted_color: '#5c6658',
  card_bg: '#ffffff',
  card_border: 'rgba(44, 72, 30, 0.12)',
  hover_fill: '#f3f6f0',
  badge_bg: 'rgba(44, 72, 30, 0.12)',
  badge_text: '#2c481e',
  cta_bg: '#2c481e',
  cta_text: '#ffffff',
  contact_color: '#2c481e',
  logo_bg: '#ffffff',
  recycler_arrow_bg: '#ffffff',
  recycler_arrow_color: '#3f3f3f',
  recycler_arrow_border: '#dbdbdb',
  theme_id: '',
}

export const FESTIVAL_SPONSORS_COLOR_FIELDS = [
  ...FESTIVAL_MATRIX_COLOR_FIELDS.filter(
    (f) => !['countdown_bg', 'countdown_text'].includes(f.key),
  ),
  { key: 'contact_color', label: 'لینک تماس', fallback: '#2c481e' },
  { key: 'logo_bg', label: 'پس‌زمینه لوگو', fallback: '#ffffff' },
]

export const FESTIVAL_SPONSORS_COLOR_GROUPS = [
  {
    id: 'section',
    label: 'بخش',
    keys: ['accent_color', 'ink_color', 'muted_color', 'surface_bg'],
  },
  {
    id: 'card',
    label: 'کارت / لوگو',
    keys: ['card_bg', 'card_border', 'hover_fill', 'logo_bg'],
  },
  {
    id: 'head',
    label: 'عنوان و لینک',
    keys: ['head_title_color', 'more_link_color'],
  },
  {
    id: 'contact',
    label: 'تماس',
    keys: ['contact_color'],
  },
  {
    id: 'arrows',
    label: 'فلش ریسایکلر',
    keys: [
      'recycler_arrow_bg',
      'recycler_arrow_color',
      'recycler_arrow_border',
    ],
  },
]

export const FESTIVAL_SERVICES_DISPLAY_MODES = [
  { id: 'recycler', label: 'ریسایکلر افقی' },
  { id: 'grid', label: 'گرید' },
  { id: 'grouped', label: 'گروه‌بندی دسته' },
]

export const DEFAULT_FESTIVAL_SERVICES_SETTINGS = {
  show_on_mobile: true,
  show_on_desktop: true,
  section_full: false,
  title: 'خدمات‌دهندگان نمایشگاهی',
  title_text: 'خدمات‌دهندگان نمایشگاهی',
  subtitle: 'طراحی سازه، اجاره تجهیزات و خدمات تخصصی غرفه',
  show_title: true,
  show_subtitle: true,
  head_title_size: 16,
  head_title_align: 'space',
  head_title_color: '#1a2e14',
  subtitle_color: '#5c6b52',
  eyebrow_color: '#2c481e',
  card_title_color: '#1a2e14',
  card_desc_color: '#5c6b52',
  card_meta_color: '#5c6b52',
  show_more_link: false,
  more_label: 'همه خدمات',
  more_href: '/festival-manage',
  more_link_color: '#2c481e',
  layout: 'recycler', // recycler | grid | grouped (سازگاری با layout قدیمی)
  display_mode: 'recycler',
  category_id: null,
  limit: 8,
  show_contact: true,
  show_category: true,
  show_description: true,
  show_logo: true,
  image_shape: 'circle',
  image_overflow: 'half_top',
  image_size: 112,
  cover_height: 120,
  cover_radius: 999,
  gap: 20,
  columns_min: 168,
  recycler_card_width: 168,
  recycler_show_arrows: true,
  recycler_arrow_place: 'outside',
  recycler_arrow_style: 'circle',
  recycler_arrow_size: 36,
  recycler_arrow_gap: 10,
  recycler_show_scrollbar: false,
  card_style: 'soft',
  card_radius: 35,
  hover_effect: 'lift',
  surface_mode: 'transparent',
  surface_span: 'full',
  surface_bg: '#f5f5f5',
  padding_top: 16,
  padding_bottom: 28,
  padding_right: 0,
  padding_left: 0,
  margin_top: 0,
  margin_right: 0,
  margin_bottom: 0,
  margin_left: 0,
  max_width: 0,
  accent_color: '#2c481e',
  ink_color: '#3f3f3f',
  muted_color: '#5c6658',
  card_bg: '#ffffff',
  card_border: 'rgba(44, 72, 30, 0.12)',
  hover_fill: '#f3f6f0',
  badge_bg: 'rgba(44, 72, 30, 0.12)',
  badge_text: '#2c481e',
  cta_bg: '#2c481e',
  cta_text: '#ffffff',
  contact_color: '#2c481e',
  recycler_arrow_bg: '#ffffff',
  recycler_arrow_color: '#3f3f3f',
  recycler_arrow_border: '#dbdbdb',
  theme_id: '',
}

export const FESTIVAL_SERVICES_COLOR_FIELDS = [
  ...FESTIVAL_MATRIX_COLOR_FIELDS.filter(
    (f) =>
      !['countdown_bg', 'countdown_text', 'occ_taken_color', 'occ_remain_color'].includes(
        f.key,
      ),
  ),
  { key: 'contact_color', label: 'لینک تماس', fallback: '#2c481e' },
]

export const FESTIVAL_SERVICES_COLOR_GROUPS = [
  {
    id: 'section',
    label: 'سکشن',
    keys: ['accent_color', 'ink_color', 'muted_color', 'surface_bg'],
  },
  {
    id: 'head',
    label: 'عنوان و زیرعنوان',
    keys: [
      'head_title_color',
      'subtitle_color',
      'eyebrow_color',
      'more_link_color',
    ],
  },
  {
    id: 'card',
    label: 'کارت',
    keys: [
      'card_bg',
      'card_border',
      'hover_fill',
      'card_title_color',
      'card_desc_color',
      'card_meta_color',
    ],
  },
  {
    id: 'badge',
    label: 'بج دسته',
    keys: ['badge_bg', 'badge_text'],
  },
  {
    id: 'contact',
    label: 'تماس',
    keys: ['contact_color', 'cta_bg', 'cta_text'],
  },
  {
    id: 'arrows',
    label: 'فلش ریسایکلر',
    keys: [
      'recycler_arrow_bg',
      'recycler_arrow_color',
      'recycler_arrow_border',
    ],
  },
]

function boolOr(r, key, def) {
  return r[key] === undefined ? def : !!r[key]
}

function limitOr(raw, def) {
  if (raw === '' || raw == null) return def
  return Math.max(0, Number(raw) || 0)
}

function pxNum(v, fallback = 0, max = 240) {
  const n = Number(v)
  if (!Number.isFinite(n)) return fallback
  return Math.max(0, Math.min(max, Math.round(n)))
}

export function normalizeFestivalCtaSettings(raw = {}) {
  const d = DEFAULT_FESTIVAL_CTA_SETTINGS
  const r = raw && typeof raw === 'object' ? raw : {}
  return {
    show_on_mobile: boolOr(r, 'show_on_mobile', d.show_on_mobile),
    show_on_desktop: boolOr(r, 'show_on_desktop', d.show_on_desktop),
    section_full: !!r.section_full,
    title: r.title != null ? String(r.title) : d.title,
    subtitle: r.subtitle != null ? String(r.subtitle) : d.subtitle,
    primary_label: r.primary_label != null ? String(r.primary_label) : d.primary_label,
    secondary_label: r.secondary_label != null ? String(r.secondary_label) : d.secondary_label,
    primary_href: r.primary_href != null ? String(r.primary_href) : d.primary_href,
    secondary_href: r.secondary_href != null ? String(r.secondary_href) : d.secondary_href,
    show_secondary: boolOr(r, 'show_secondary', d.show_secondary),
    bg: r.bg || d.bg,
    text_color: r.text_color || d.text_color,
    muted_color: r.muted_color || d.muted_color,
    btn_bg: r.btn_bg || d.btn_bg,
    btn_text: r.btn_text || d.btn_text,
  }
}

export function normalizeFestivalMatrixSettings(raw = {}) {
  const d = DEFAULT_FESTIVAL_MATRIX_SETTINGS
  const r = raw && typeof raw === 'object' ? raw : {}
  const s = { ...d, ...r }

  s.show_on_mobile = boolOr(r, 'show_on_mobile', d.show_on_mobile)
  s.show_on_desktop = boolOr(r, 'show_on_desktop', d.show_on_desktop)
  s.section_full = !!r.section_full
  s.show_title = boolOr(r, 'show_title', d.show_title)
  s.show_subtitle = boolOr(r, 'show_subtitle', d.show_subtitle)
  s.show_more_link = boolOr(r, 'show_more_link', d.show_more_link)
  s.show_cover = boolOr(r, 'show_cover', d.show_cover)
  s.show_badge = boolOr(r, 'show_badge', d.show_badge)
  s.show_sponsors = boolOr(r, 'show_sponsors', d.show_sponsors)
  s.show_sponsors_count = boolOr(r, 'show_sponsors_count', d.show_sponsors_count)
  s.show_description = boolOr(r, 'show_description', d.show_description)
  s.show_dates = boolOr(r, 'show_dates', d.show_dates)
  s.show_booth_capacity = boolOr(r, 'show_booth_capacity', d.show_booth_capacity)
  s.show_countdown = boolOr(r, 'show_countdown', d.show_countdown)
  s.show_cta = boolOr(r, 'show_cta', d.show_cta)
  s.recycler_show_arrows = boolOr(r, 'recycler_show_arrows', d.recycler_show_arrows)
  s.recycler_show_scrollbar = boolOr(
    r,
    'recycler_show_scrollbar',
    d.recycler_show_scrollbar,
  )

  // سازگاری با تنظیمات قدیمی (title)
  if (!s.title_text && s.title) s.title_text = s.title
  if (!s.title && s.title_text) s.title = s.title_text
  s.title_text = String(s.title_text ?? d.title_text)
  s.title = String(s.title ?? s.title_text)
  s.subtitle = s.subtitle != null ? String(s.subtitle) : d.subtitle
  s.more_label = String(s.more_label || d.more_label)
  s.more_href = String(s.more_href || d.more_href)
  s.cta_label = String(s.cta_label || d.cta_label)
  s.theme_id = String(s.theme_id || '')

  const fid = r.festival_id
  s.festival_id = fid === '' || fid == null ? null : Number(fid) || null
  s.limit = Math.max(0, Math.min(48, limitOr(r.limit, d.limit)))

  s.display_mode = s.display_mode === 'grid' ? 'grid' : 'recycler'
  if (!FESTIVAL_MATRIX_IMAGE_SHAPES.some((x) => x.id === s.image_shape)) {
    s.image_shape = d.image_shape
  }
  if (!FESTIVAL_MATRIX_IMAGE_OVERFLOWS.some((x) => x.id === s.image_overflow)) {
    s.image_overflow = d.image_overflow
  }
  s.image_size = pxNum(s.image_size ?? s.cover_height, d.image_size, 220)
  s.cover_height = pxNum(s.cover_height, s.image_size || d.cover_height, 320)
  if (!FESTIVAL_MATRIX_CARD_STYLES.some((x) => x.id === s.card_style)) {
    s.card_style = d.card_style
  }
  if (!FESTIVAL_MATRIX_HOVER_EFFECTS.some((x) => x.id === s.hover_effect)) {
    s.hover_effect = d.hover_effect
  }
  if (!FESTIVAL_MATRIX_HEAD_ALIGNS.some((x) => x.id === s.head_title_align)) {
    s.head_title_align = d.head_title_align
  }
  if (!FESTIVAL_MATRIX_ARROW_STYLES.some((x) => x.id === s.recycler_arrow_style)) {
    s.recycler_arrow_style = d.recycler_arrow_style
  }
  if (!FESTIVAL_MATRIX_ARROW_PLACES.some((x) => x.id === s.recycler_arrow_place)) {
    s.recycler_arrow_place = d.recycler_arrow_place
  }
  if (!FESTIVAL_MATRIX_SURFACE_MODES.some((x) => x.id === s.surface_mode)) {
    s.surface_mode = d.surface_mode
  }
  if (!FESTIVAL_MATRIX_SURFACE_SPANS.some((x) => x.id === s.surface_span)) {
    s.surface_span = d.surface_span
  }

  s.head_title_size = pxNum(s.head_title_size, d.head_title_size, 48)
  s.gap = pxNum(s.gap, d.gap, 48)
  s.columns_min = pxNum(s.columns_min, d.columns_min, 480)
  s.recycler_card_width = pxNum(s.recycler_card_width, d.recycler_card_width, 420)
  s.recycler_arrow_size = pxNum(s.recycler_arrow_size, d.recycler_arrow_size, 72)
  s.recycler_arrow_gap = pxNum(s.recycler_arrow_gap, d.recycler_arrow_gap, 40)
  s.cover_height = pxNum(s.cover_height, d.cover_height, 320)
  s.cover_radius = pxNum(s.cover_radius, d.cover_radius, 80)
  s.card_radius = pxNum(s.card_radius, d.card_radius, 80)
  s.max_width = pxNum(s.max_width, d.max_width, 1600)

  ;[
    'padding_top',
    'padding_bottom',
    'padding_right',
    'padding_left',
    'margin_top',
    'margin_right',
    'margin_bottom',
    'margin_left',
  ].forEach((k) => {
    s[k] = pxNum(s[k], d[k], 120)
  })

  FESTIVAL_MATRIX_COLOR_FIELDS.forEach(({ key, fallback }) => {
    const v = s[key]
    s[key] = v == null || v === '' ? d[key] || fallback : String(v)
  })

  return s
}

export function festivalMatrixCssVars(settings) {
  const s = normalizeFestivalMatrixSettings(settings)
  const surface =
    s.surface_mode === 'color' ? s.surface_bg || '#f5f5f5' : 'transparent'
  const contentMax = s.max_width
    ? `${s.max_width}px`
    : 'var(--home-max-width, 1200px)'
  const maxW =
    s.surface_mode === 'color' && s.surface_span === 'full'
      ? '100vw'
      : s.section_full
        ? 'none'
        : contentMax

  return {
    '--fest-pad-t': `${s.padding_top || 0}px`,
    '--fest-pad-r': `${s.padding_right || 0}px`,
    '--fest-pad-b': `${s.padding_bottom || 0}px`,
    '--fest-pad-l': `${s.padding_left || 0}px`,
    '--fest-mar-t': `${s.margin_top || 0}px`,
    '--fest-mar-r': `${s.margin_right || 0}px`,
    '--fest-mar-b': `${s.margin_bottom || 0}px`,
    '--fest-mar-l': `${s.margin_left || 0}px`,
    '--fest-gap': `${s.gap || 12}px`,
    '--fest-max': maxW,
    '--fest-max-inner': contentMax,
    '--fest-surface': surface,
    '--fest-ink': s.ink_color || '#1a2e14',
    '--fest-muted': s.muted_color || '#5c6b52',
    '--fest-accent': s.accent_color || '#2c481e',
    '--fest-card-bg': s.card_bg || '#ffffff',
    '--fest-card-border': s.card_border || 'rgba(44, 72, 30, 0.12)',
    '--fest-hover-fill': s.hover_fill || '#f3f6f0',
    '--fest-card-radius': `${s.card_radius || 14}px`,
    '--fest-head-title': s.head_title_color || '#1a2e14',
    '--fest-subtitle': s.subtitle_color || s.muted_color || '#5c6b52',
    '--fest-eyebrow': s.eyebrow_color || s.accent_color || '#2c481e',
    '--fest-card-title': s.card_title_color || s.ink_color || '#1a2e14',
    '--fest-card-desc': s.card_desc_color || s.muted_color || '#5c6b52',
    '--fest-card-meta': s.card_meta_color || s.muted_color || '#5c6b52',
    '--fest-head-size': `${s.head_title_size || 16}px`,
    '--fest-more': s.more_link_color || s.accent_color || '#2c481e',
    '--fest-badge-bg': s.badge_bg || '#e8efe3',
    '--fest-badge-text': s.badge_text || '#2c481e',
    '--fest-cta-bg': s.cta_bg || '#2c481e',
    '--fest-cta-text': s.cta_text || '#f4e0b8',
    '--fest-count-bg': s.countdown_bg || '#f3f6f0',
    '--fest-count-text': s.countdown_text || '#1a2e14',
    '--fest-occ-taken': s.occ_taken_color || s.accent_color || '#2c481e',
    '--fest-occ-remain': s.occ_remain_color || '#c5d4b8',
    '--fest-img-size': `${s.image_size || 112}px`,
    '--fest-cover-h': `${s.cover_height || s.image_size || 120}px`,
    '--fest-cover-radius':
      s.image_shape === 'circle'
        ? '50%'
        : s.image_shape === 'square'
          ? '0'
          : `${s.cover_radius || 18}px`,
    '--fest-col-min': `${s.columns_min || 168}px`,
    '--fest-recycler-w': `${s.recycler_card_width || 168}px`,
    '--fest-arrow-size': `${s.recycler_arrow_size || 36}px`,
    '--fest-arrow-gap': `${s.recycler_arrow_gap ?? 10}px`,
    '--fest-arrow-bg': s.recycler_arrow_bg || '#ffffff',
    '--fest-arrow-color': s.recycler_arrow_color || '#3f3f3f',
    '--fest-arrow-border': s.recycler_arrow_border || '#dbdbdb',
  }
}

export function normalizeFestivalSponsorsSettings(raw = {}) {
  const d = DEFAULT_FESTIVAL_SPONSORS_SETTINGS
  const r = raw && typeof raw === 'object' ? raw : {}
  const s = { ...d, ...r }

  s.show_on_mobile = boolOr(r, 'show_on_mobile', d.show_on_mobile)
  s.show_on_desktop = boolOr(r, 'show_on_desktop', d.show_on_desktop)
  s.section_full = !!r.section_full
  s.show_title = boolOr(r, 'show_title', d.show_title)
  s.show_subtitle = boolOr(r, 'show_subtitle', d.show_subtitle)
  s.show_more_link = boolOr(r, 'show_more_link', d.show_more_link)
  s.show_name = boolOr(r, 'show_name', d.show_name)
  s.show_promo = boolOr(r, 'show_promo', d.show_promo)
  s.show_contact = boolOr(r, 'show_contact', d.show_contact)
  s.show_logo = boolOr(r, 'show_logo', d.show_logo)
  s.recycler_show_arrows = boolOr(r, 'recycler_show_arrows', d.recycler_show_arrows)
  s.recycler_show_scrollbar = boolOr(
    r,
    'recycler_show_scrollbar',
    d.recycler_show_scrollbar,
  )

  if (!s.title_text && s.title) s.title_text = s.title
  if (!s.title && s.title_text) s.title = s.title_text
  s.title_text = String(s.title_text ?? d.title_text)
  s.title = String(s.title ?? s.title_text)
  s.subtitle = s.subtitle != null ? String(s.subtitle) : d.subtitle
  s.more_label = String(s.more_label || d.more_label)
  s.more_href = String(s.more_href || d.more_href)
  s.theme_id = String(s.theme_id || '')
  s.limit = Math.max(0, Math.min(48, limitOr(r.limit, d.limit)))

  let mode = s.display_mode || s.layout || d.display_mode
  if (mode === 'cards') mode = 'grid'
  if (!FESTIVAL_SPONSORS_DISPLAY_MODES.some((x) => x.id === mode)) {
    mode = 'recycler'
  }
  s.display_mode = mode
  s.layout = mode

  if (!FESTIVAL_MATRIX_IMAGE_SHAPES.some((x) => x.id === s.image_shape)) {
    s.image_shape = d.image_shape
  }
  if (!FESTIVAL_MATRIX_IMAGE_OVERFLOWS.some((x) => x.id === s.image_overflow)) {
    s.image_overflow = d.image_overflow
  }
  if (!FESTIVAL_MATRIX_CARD_STYLES.some((x) => x.id === s.card_style)) {
    s.card_style = d.card_style
  }
  if (!FESTIVAL_MATRIX_HOVER_EFFECTS.some((x) => x.id === s.hover_effect)) {
    s.hover_effect = d.hover_effect
  }
  if (!FESTIVAL_MATRIX_HEAD_ALIGNS.some((x) => x.id === s.head_title_align)) {
    s.head_title_align = d.head_title_align
  }
  if (!FESTIVAL_MATRIX_ARROW_STYLES.some((x) => x.id === s.recycler_arrow_style)) {
    s.recycler_arrow_style = d.recycler_arrow_style
  }
  if (!FESTIVAL_MATRIX_ARROW_PLACES.some((x) => x.id === s.recycler_arrow_place)) {
    s.recycler_arrow_place = d.recycler_arrow_place
  }
  if (!FESTIVAL_MATRIX_SURFACE_MODES.some((x) => x.id === s.surface_mode)) {
    s.surface_mode = d.surface_mode
  }
  if (!FESTIVAL_MATRIX_SURFACE_SPANS.some((x) => x.id === s.surface_span)) {
    s.surface_span = d.surface_span
  }

  s.head_title_size = pxNum(s.head_title_size, d.head_title_size, 48)
  s.image_size = pxNum(s.image_size, d.image_size, 220)
  s.cover_height = pxNum(s.cover_height, d.cover_height || s.image_size, 320)
  s.cover_radius = pxNum(s.cover_radius, d.cover_radius, 999)
  s.gap = pxNum(s.gap, d.gap, 48)
  s.columns_min = pxNum(s.columns_min, d.columns_min, 480)
  s.recycler_card_width = pxNum(s.recycler_card_width, d.recycler_card_width, 420)
  s.recycler_arrow_size = pxNum(s.recycler_arrow_size, d.recycler_arrow_size, 72)
  s.recycler_arrow_gap = pxNum(s.recycler_arrow_gap, d.recycler_arrow_gap, 40)
  s.card_radius = pxNum(s.card_radius, d.card_radius, 80)
  s.max_width = pxNum(s.max_width, d.max_width, 1600)

  ;[
    'padding_top',
    'padding_bottom',
    'padding_right',
    'padding_left',
    'margin_top',
    'margin_right',
    'margin_bottom',
    'margin_left',
  ].forEach((k) => {
    s[k] = pxNum(s[k], d[k], 120)
  })

  FESTIVAL_SPONSORS_COLOR_FIELDS.forEach(({ key, fallback }) => {
    const v = s[key]
    s[key] = v == null || v === '' ? d[key] || fallback : String(v)
  })

  return s
}

export function festivalSponsorsCssVars(settings) {
  const s = normalizeFestivalSponsorsSettings(settings)
  const surface =
    s.surface_mode === 'color' ? s.surface_bg || '#f5f5f5' : 'transparent'
  const contentMax = s.max_width
    ? `${s.max_width}px`
    : 'var(--home-max-width, 1200px)'
  const maxW =
    s.surface_mode === 'color' && s.surface_span === 'full'
      ? '100vw'
      : s.section_full
        ? 'none'
        : contentMax

  return {
    '--fest-pad-t': `${s.padding_top || 0}px`,
    '--fest-pad-r': `${s.padding_right || 0}px`,
    '--fest-pad-b': `${s.padding_bottom || 0}px`,
    '--fest-pad-l': `${s.padding_left || 0}px`,
    '--fest-mar-t': `${s.margin_top || 0}px`,
    '--fest-mar-r': `${s.margin_right || 0}px`,
    '--fest-mar-b': `${s.margin_bottom || 0}px`,
    '--fest-mar-l': `${s.margin_left || 0}px`,
    '--fest-gap': `${s.gap || 16}px`,
    '--fest-max': maxW,
    '--fest-max-inner': contentMax,
    '--fest-surface': surface,
    '--fest-ink': s.ink_color || '#3f3f3f',
    '--fest-muted': s.muted_color || '#5c6658',
    '--fest-accent': s.accent_color || '#2c481e',
    '--fest-card-bg': s.card_bg || '#ffffff',
    '--fest-card-border': s.card_border || 'rgba(44, 72, 30, 0.12)',
    '--fest-hover-fill': s.hover_fill || '#f3f6f0',
    '--fest-card-radius': `${s.card_radius || 18}px`,
    '--fest-head-title': s.head_title_color || '#1a2e14',
    '--fest-head-size': `${s.head_title_size || 16}px`,
    '--fest-more': s.more_link_color || s.accent_color || '#2c481e',
    '--fest-contact': s.contact_color || s.accent_color || '#2c481e',
    '--fest-logo-bg': s.logo_bg || '#ffffff',
    '--fest-img-size': `${s.image_size || 72}px`,
    '--fest-cover-h': `${s.cover_height || s.image_size || 72}px`,
    '--fest-cover-radius':
      s.image_shape === 'circle'
        ? '50%'
        : s.image_shape === 'square'
          ? '0'
          : `${s.cover_radius || 12}px`,
    '--fest-col-min': `${s.columns_min || 120}px`,
    '--fest-recycler-w': `${s.recycler_card_width || 128}px`,
    '--fest-arrow-size': `${s.recycler_arrow_size || 36}px`,
    '--fest-arrow-gap': `${s.recycler_arrow_gap ?? 10}px`,
    '--fest-arrow-bg': s.recycler_arrow_bg || '#ffffff',
    '--fest-arrow-color': s.recycler_arrow_color || '#3f3f3f',
    '--fest-arrow-border': s.recycler_arrow_border || '#dbdbdb',
  }
}

export function normalizeFestivalServicesSettings(raw = {}) {
  const d = DEFAULT_FESTIVAL_SERVICES_SETTINGS
  const r = raw && typeof raw === 'object' ? raw : {}
  const s = { ...d, ...r }

  s.show_on_mobile = boolOr(r, 'show_on_mobile', d.show_on_mobile)
  s.show_on_desktop = boolOr(r, 'show_on_desktop', d.show_on_desktop)
  s.section_full = !!r.section_full
  s.show_title = boolOr(r, 'show_title', d.show_title)
  s.show_subtitle = boolOr(r, 'show_subtitle', d.show_subtitle)
  s.show_more_link = boolOr(r, 'show_more_link', d.show_more_link)
  s.show_contact = boolOr(r, 'show_contact', d.show_contact)
  s.show_category = boolOr(r, 'show_category', d.show_category)
  s.show_description = boolOr(r, 'show_description', d.show_description)
  s.show_logo = boolOr(r, 'show_logo', d.show_logo)
  s.recycler_show_arrows = boolOr(r, 'recycler_show_arrows', d.recycler_show_arrows)
  s.recycler_show_scrollbar = boolOr(
    r,
    'recycler_show_scrollbar',
    d.recycler_show_scrollbar,
  )

  if (!s.title_text && s.title) s.title_text = s.title
  if (!s.title && s.title_text) s.title = s.title_text
  s.title_text = String(s.title_text ?? d.title_text)
  s.title = String(s.title ?? s.title_text)
  s.subtitle = s.subtitle != null ? String(s.subtitle) : d.subtitle
  s.more_label = String(s.more_label || d.more_label)
  s.more_href = String(s.more_href || d.more_href)
  s.theme_id = String(s.theme_id || '')

  const cid = r.category_id
  s.category_id = cid === '' || cid == null ? null : Number(cid) || null
  s.limit = Math.max(0, Math.min(48, limitOr(r.limit, d.limit)))

  // سازگاری با layout قدیمی
  let mode = s.display_mode || s.layout || d.display_mode
  if (mode === 'cards') mode = 'grid'
  if (!FESTIVAL_SERVICES_DISPLAY_MODES.some((x) => x.id === mode)) {
    mode = 'recycler'
  }
  s.display_mode = mode
  s.layout = mode

  if (!FESTIVAL_MATRIX_IMAGE_SHAPES.some((x) => x.id === s.image_shape)) {
    s.image_shape = d.image_shape
  }
  if (!FESTIVAL_MATRIX_IMAGE_OVERFLOWS.some((x) => x.id === s.image_overflow)) {
    s.image_overflow = d.image_overflow
  }
  if (!FESTIVAL_MATRIX_CARD_STYLES.some((x) => x.id === s.card_style)) {
    s.card_style = d.card_style
  }
  if (!FESTIVAL_MATRIX_HOVER_EFFECTS.some((x) => x.id === s.hover_effect)) {
    s.hover_effect = d.hover_effect
  }
  if (!FESTIVAL_MATRIX_HEAD_ALIGNS.some((x) => x.id === s.head_title_align)) {
    s.head_title_align = d.head_title_align
  }
  if (!FESTIVAL_MATRIX_ARROW_STYLES.some((x) => x.id === s.recycler_arrow_style)) {
    s.recycler_arrow_style = d.recycler_arrow_style
  }
  if (!FESTIVAL_MATRIX_ARROW_PLACES.some((x) => x.id === s.recycler_arrow_place)) {
    s.recycler_arrow_place = d.recycler_arrow_place
  }
  if (!FESTIVAL_MATRIX_SURFACE_MODES.some((x) => x.id === s.surface_mode)) {
    s.surface_mode = d.surface_mode
  }
  if (!FESTIVAL_MATRIX_SURFACE_SPANS.some((x) => x.id === s.surface_span)) {
    s.surface_span = d.surface_span
  }

  s.head_title_size = pxNum(s.head_title_size, d.head_title_size, 48)
  s.image_size = pxNum(s.image_size, d.image_size, 220)
  s.cover_height = pxNum(s.cover_height, d.cover_height || s.image_size, 320)
  s.cover_radius = pxNum(s.cover_radius, d.cover_radius, 999)
  s.gap = pxNum(s.gap, d.gap, 48)
  s.columns_min = pxNum(s.columns_min, d.columns_min, 480)
  s.recycler_card_width = pxNum(s.recycler_card_width, d.recycler_card_width, 420)
  s.recycler_arrow_size = pxNum(s.recycler_arrow_size, d.recycler_arrow_size, 72)
  s.recycler_arrow_gap = pxNum(s.recycler_arrow_gap, d.recycler_arrow_gap, 40)
  s.card_radius = pxNum(s.card_radius, d.card_radius, 80)
  s.max_width = pxNum(s.max_width, d.max_width, 1600)

  ;[
    'padding_top',
    'padding_bottom',
    'padding_right',
    'padding_left',
    'margin_top',
    'margin_right',
    'margin_bottom',
    'margin_left',
  ].forEach((k) => {
    s[k] = pxNum(s[k], d[k], 120)
  })

  FESTIVAL_SERVICES_COLOR_FIELDS.forEach(({ key, fallback }) => {
    const v = s[key]
    s[key] = v == null || v === '' ? d[key] || fallback : String(v)
  })

  return s
}

export function festivalServicesCssVars(settings) {
  const s = normalizeFestivalServicesSettings(settings)
  const surface =
    s.surface_mode === 'color' ? s.surface_bg || '#f5f5f5' : 'transparent'
  const contentMax = s.max_width
    ? `${s.max_width}px`
    : 'var(--home-max-width, 1200px)'
  const maxW =
    s.surface_mode === 'color' && s.surface_span === 'full'
      ? '100vw'
      : s.section_full
        ? 'none'
        : contentMax

  return {
    '--fest-pad-t': `${s.padding_top || 0}px`,
    '--fest-pad-r': `${s.padding_right || 0}px`,
    '--fest-pad-b': `${s.padding_bottom || 0}px`,
    '--fest-pad-l': `${s.padding_left || 0}px`,
    '--fest-mar-t': `${s.margin_top || 0}px`,
    '--fest-mar-r': `${s.margin_right || 0}px`,
    '--fest-mar-b': `${s.margin_bottom || 0}px`,
    '--fest-mar-l': `${s.margin_left || 0}px`,
    '--fest-gap': `${s.gap || 20}px`,
    '--fest-max': maxW,
    '--fest-max-inner': contentMax,
    '--fest-surface': surface,
    '--fest-ink': s.ink_color || '#3f3f3f',
    '--fest-muted': s.muted_color || '#5c6658',
    '--fest-accent': s.accent_color || '#2c481e',
    '--fest-card-bg': s.card_bg || '#ffffff',
    '--fest-card-border': s.card_border || 'rgba(44, 72, 30, 0.12)',
    '--fest-hover-fill': s.hover_fill || '#f3f6f0',
    '--fest-card-radius': `${s.card_radius || 35}px`,
    '--fest-head-title': s.head_title_color || '#1a2e14',
    '--fest-subtitle': s.subtitle_color || s.muted_color || '#5c6b52',
    '--fest-eyebrow': s.eyebrow_color || s.accent_color || '#2c481e',
    '--fest-card-title': s.card_title_color || s.ink_color || '#1a2e14',
    '--fest-card-desc': s.card_desc_color || s.muted_color || '#5c6b52',
    '--fest-card-meta': s.card_meta_color || s.muted_color || '#5c6b52',
    '--fest-head-size': `${s.head_title_size || 16}px`,
    '--fest-more': s.more_link_color || s.accent_color || '#2c481e',
    '--fest-badge-bg': s.badge_bg || 'rgba(44, 72, 30, 0.12)',
    '--fest-badge-text': s.badge_text || '#2c481e',
    '--fest-cta-bg': s.cta_bg || '#2c481e',
    '--fest-cta-text': s.cta_text || '#ffffff',
    '--fest-contact': s.contact_color || s.accent_color || '#2c481e',
    '--fest-img-size': `${s.image_size || 112}px`,
    '--fest-cover-h': `${s.cover_height || s.image_size || 120}px`,
    '--fest-cover-radius':
      s.image_shape === 'circle'
        ? '50%'
        : s.image_shape === 'square'
          ? '0'
          : `${s.cover_radius || 18}px`,
    '--fest-col-min': `${s.columns_min || 168}px`,
    '--fest-recycler-w': `${s.recycler_card_width || 168}px`,
    '--fest-arrow-size': `${s.recycler_arrow_size || 36}px`,
    '--fest-arrow-gap': `${s.recycler_arrow_gap ?? 10}px`,
    '--fest-arrow-bg': s.recycler_arrow_bg || '#ffffff',
    '--fest-arrow-color': s.recycler_arrow_color || '#3f3f3f',
    '--fest-arrow-border': s.recycler_arrow_border || '#dbdbdb',
  }
}

export { normalizeTirparkCtaSettings } from './tirparkWidgetSettings'

export function getFestivalWidgetDefaults(type) {
  if (type === 'festival_cta') return { ...DEFAULT_FESTIVAL_CTA_SETTINGS }
  if (type === 'festival_matrix') return { ...DEFAULT_FESTIVAL_MATRIX_SETTINGS }
  if (type === 'festival_sponsors') return { ...DEFAULT_FESTIVAL_SPONSORS_SETTINGS }
  if (type === 'festival_services') return { ...DEFAULT_FESTIVAL_SERVICES_SETTINGS }
  return {}
}
