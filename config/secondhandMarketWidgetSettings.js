// config/secondhandMarketWidgetSettings.js — ویجت بازارچه دست دوم
// استاندارد ظاهر = «جدیدترین محصولات» (ShopWidgetShell + shopWidgetCssVars)

export const SECONDHAND_MARKET_WIDGET_TYPES = new Set([
  'secondhand_market',
  'marketplace',
])

export const SECONDHAND_SORT_OPTIONS = [
  { id: 'newest', label: 'جدیدترین' },
  { id: 'ending', label: 'نزدیک به انقضا' },
  { id: 'price_asc', label: 'ارزان‌تر' },
  { id: 'price_desc', label: 'گران‌تر' },
  { id: 'offers', label: 'بیشترین پیشنهاد' },
]

export const SECONDHAND_DISPLAY_MODES = [
  { id: 'recycler', label: 'ریسایکلر افقی' },
  { id: 'grid', label: 'گرید' },
]

export const SECONDHAND_IMAGE_OVERFLOWS = [
  { id: 'none', label: 'بدون بیرون‌زدگی' },
  { id: 'half_top', label: 'نصف تصویر از بالا بیرون' },
]

export const SECONDHAND_IMAGE_SHAPES = [
  { id: 'circle', label: 'دایره' },
  { id: 'rounded', label: 'مربع گرد' },
  { id: 'square', label: 'مربع تیز' },
]

export const SECONDHAND_ARROW_STYLES = [
  { id: 'circle', label: 'دایره' },
  { id: 'square', label: 'مربع' },
  { id: 'pill', label: 'کپسولی' },
  { id: 'ghost', label: 'شفاف' },
]

export const SECONDHAND_ARROW_PLACES = [
  { id: 'outside', label: 'خارج از کارت‌ها' },
  { id: 'overlay', label: 'روی کارت‌ها' },
]

export const SECONDHAND_SURFACE_MODES = [
  { id: 'transparent', label: 'شفاف' },
  { id: 'color', label: 'رنگی' },
]

export const SECONDHAND_SURFACE_SPANS = [
  { id: 'full', label: 'تمام عرض صفحه' },
  { id: 'container', label: 'فقط کانتینر' },
]

export const SECONDHAND_COLOR_FIELDS = [
  { key: 'accent_color', label: 'اکسنت', fallback: '#2C481E' },
  { key: 'ink_color', label: 'متن بخش', fallback: '#1a1f18' },
  { key: 'hover_fill', label: 'هاور کارت', fallback: '#f3f6f0' },
  { key: 'card_bg', label: 'پس‌زمینه کارت', fallback: '#ffffff' },
  { key: 'title_color', label: 'عنوان آگهی', fallback: '#3f3f3f' },
  { key: 'lid_color', label: 'برند / سال', fallback: '#5c6658' },
  { key: 'price_color', label: 'قیمت', fallback: '#1a1f18' },
  { key: 'head_title_color', label: 'عنوان بخش', fallback: '#3f3f3f' },
  { key: 'more_link_color', label: 'لینک همه', fallback: '#2C481E' },
  { key: 'surface_bg', label: 'پس‌زمینه سکشن', fallback: '#f5f5f5' },
  { key: 'btn_bg', label: 'پس‌زمینه دکمه پیشنهاد', fallback: '#2C481E' },
  { key: 'btn_text', label: 'متن دکمه پیشنهاد', fallback: '#ffffff' },
  { key: 'recycler_arrow_bg', label: 'پس‌زمینه فلش', fallback: '#ffffff' },
  { key: 'recycler_arrow_color', label: 'رنگ فلش', fallback: '#3f3f3f' },
  { key: 'recycler_arrow_border', label: 'حاشیه فلش', fallback: '#dbdbdb' },
  { key: 'offer_chip_bg', label: 'بج پیشنهاد', fallback: '#f0f3ee' },
  { key: 'offer_chip_text', label: 'متن بج پیشنهاد', fallback: '#3d463a' },
  { key: 'offer_chip_top_bg', label: 'بج بالاترین', fallback: '#e8f2e2' },
  { key: 'offer_chip_top_text', label: 'متن بج بالاترین', fallback: '#2c481e' },
]

export const SECONDHAND_COLOR_GROUPS = [
  {
    id: 'section',
    label: 'بخش',
    keys: ['accent_color', 'ink_color', 'hover_fill', 'surface_bg'],
  },
  {
    id: 'card',
    label: 'کارت',
    keys: ['card_bg', 'title_color', 'lid_color', 'price_color'],
  },
  {
    id: 'head',
    label: 'عنوان و لینک',
    keys: ['head_title_color', 'more_link_color'],
  },
  {
    id: 'actions',
    label: 'دکمه پیشنهاد',
    keys: ['btn_bg', 'btn_text'],
  },
  {
    id: 'offers',
    label: 'پیشنهادها',
    keys: [
      'offer_chip_bg',
      'offer_chip_text',
      'offer_chip_top_bg',
      'offer_chip_top_text',
    ],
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

export const SECONDHAND_SPACE_FIELDS = [
  { key: 'padding_top', label: 'بالا' },
  { key: 'padding_right', label: 'راست' },
  { key: 'padding_bottom', label: 'پایین' },
  { key: 'padding_left', label: 'چپ' },
]

/** پیش‌فرض هم‌تراز latest_products */
export const DEFAULT_SECONDHAND_MARKET_SETTINGS = {
  show_on_mobile: true,
  show_on_desktop: true,
  section_full: false,
  title_text: 'بازارچه دست دوم',
  subtitle: '',
  show_title: true,
  show_more_link: true,
  more_href: '/bazar2',
  more_label: 'همه',
  sort: 'newest',
  limit: 8,
  display_mode: 'recycler',
  image_shape: 'rounded',
  image_overflow: 'half_top',
  image_placement: 'top',
  image_ratio: '1_1',
  image_size: 112,
  image_radius: 18,
  image_radius_tl: 18,
  image_radius_tr: 18,
  image_radius_br: 18,
  image_radius_bl: 18,
  padding_top: 16,
  padding_bottom: 28,
  padding_right: 0,
  padding_left: 0,
  margin_top: 0,
  margin_right: 0,
  margin_bottom: 0,
  margin_left: 0,
  gap: 20,
  recycler_card_width: 168,
  recycler_show_arrows: true,
  recycler_arrow_place: 'outside',
  recycler_arrow_style: 'circle',
  recycler_arrow_size: 36,
  recycler_arrow_gap: 10,
  recycler_show_scrollbar: false,
  show_price: true,
  show_brand: true,
  show_year: true,
  show_offers: true,
  show_lid: true,
  card_style: 'soft',
  hover_effect: 'fill',
  surface_mode: 'transparent',
  surface_span: 'full',
  surface_bg: '#f5f5f5',
  accent_color: '#2C481E',
  ink_color: '#3f3f3f',
  lid_color: '#5c6658',
  price_color: '#3f3f3f',
  title_color: '#3f3f3f',
  head_title_color: '#3f3f3f',
  more_link_color: '#2C481E',
  card_bg: '#ffffff',
  hover_fill: '#f3f6f0',
  btn_bg: '#2C481E',
  btn_text: '#ffffff',
  btn_height: 30,
  btn_pad_x: 12,
  btn_font_size: 11,
  btn_radius: 10,
  recycler_arrow_bg: '#ffffff',
  recycler_arrow_color: '#3f3f3f',
  recycler_arrow_border: '#dbdbdb',
  offer_chip_bg: '#f0f3ee',
  offer_chip_text: '#3d463a',
  offer_chip_top_bg: '#e8f2e2',
  offer_chip_top_text: '#2c481e',
  theme_id: '',
  max_width: 0,
}

export function isSecondhandMarketWidgetType(type) {
  return SECONDHAND_MARKET_WIDGET_TYPES.has(type)
}

function pxNum(v, fallback = 0, max = 240) {
  const n = Number(v)
  if (!Number.isFinite(n)) return fallback
  return Math.max(0, Math.min(max, Math.round(n)))
}

function bool(raw, key, d) {
  return raw && Object.prototype.hasOwnProperty.call(raw, key)
    ? !!raw[key]
    : d[key]
}

export function normalizeSecondhandMarketSettings(raw = {}) {
  const d = DEFAULT_SECONDHAND_MARKET_SETTINGS
  const s = { ...d, ...(raw || {}) }

  s.show_on_mobile = bool(raw, 'show_on_mobile', d)
  s.show_on_desktop = bool(raw, 'show_on_desktop', d)
  s.section_full = bool(raw, 'section_full', d)
  s.show_title = bool(raw, 'show_title', d)
  s.show_more_link = bool(raw, 'show_more_link', d)
  s.show_price = bool(raw, 'show_price', d)
  s.show_brand = bool(raw, 'show_brand', d)
  s.show_year = bool(raw, 'show_year', d)
  s.show_offers = bool(raw, 'show_offers', d)
  s.show_lid = bool(raw, 'show_lid', d)
  s.recycler_show_arrows = bool(raw, 'recycler_show_arrows', d)
  s.recycler_show_scrollbar = bool(raw, 'recycler_show_scrollbar', d)

  if (!s.title_text && s.title) s.title_text = s.title
  s.title_text = String(s.title_text ?? d.title_text)
  s.subtitle = String(s.subtitle ?? '')
  s.more_href = String(s.more_href || d.more_href)
  s.more_label = String(s.more_label || d.more_label)
  s.theme_id = String(s.theme_id || '')

  if (!SECONDHAND_SORT_OPTIONS.some((o) => o.id === s.sort)) s.sort = 'newest'
  s.limit = Math.max(1, Math.min(24, pxNum(s.limit, d.limit, 24)))
  s.display_mode = s.display_mode === 'grid' ? 'grid' : 'recycler'

  if (raw?.image_shape == null) s.image_shape = 'rounded'
  else if (!SECONDHAND_IMAGE_SHAPES.some((x) => x.id === s.image_shape)) {
    s.image_shape = 'rounded'
  }
  if (raw?.image_overflow == null) s.image_overflow = 'half_top'
  else if (!SECONDHAND_IMAGE_OVERFLOWS.some((x) => x.id === s.image_overflow)) {
    s.image_overflow = 'half_top'
  }

  s.image_placement = 'top'
  s.image_ratio = '1_1'
  s.image_size = pxNum(s.image_size, d.image_size, 220)
  ;[
    'image_radius',
    'image_radius_tl',
    'image_radius_tr',
    'image_radius_br',
    'image_radius_bl',
  ].forEach((k) => {
    s[k] = pxNum(s[k], d[k], 999)
  })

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

  s.gap = pxNum(s.gap, d.gap, 48)
  s.recycler_card_width = pxNum(s.recycler_card_width, d.recycler_card_width, 320)
  s.recycler_arrow_size = pxNum(s.recycler_arrow_size, d.recycler_arrow_size, 72)
  s.recycler_arrow_gap = pxNum(s.recycler_arrow_gap, d.recycler_arrow_gap, 40)
  s.btn_height = pxNum(s.btn_height, d.btn_height, 64)
  s.btn_pad_x = pxNum(s.btn_pad_x, d.btn_pad_x, 40)
  s.btn_font_size = pxNum(s.btn_font_size, d.btn_font_size, 18)
  s.btn_radius = pxNum(s.btn_radius, d.btn_radius, 999)
  s.max_width = pxNum(s.max_width, d.max_width, 1600)

  if (!SECONDHAND_ARROW_STYLES.some((x) => x.id === s.recycler_arrow_style)) {
    s.recycler_arrow_style = d.recycler_arrow_style
  }
  if (!SECONDHAND_ARROW_PLACES.some((x) => x.id === s.recycler_arrow_place)) {
    s.recycler_arrow_place = d.recycler_arrow_place
  }
  if (!SECONDHAND_SURFACE_MODES.some((x) => x.id === s.surface_mode)) {
    s.surface_mode = d.surface_mode
  }
  if (!SECONDHAND_SURFACE_SPANS.some((x) => x.id === s.surface_span)) {
    s.surface_span = d.surface_span
  }

  SECONDHAND_COLOR_FIELDS.forEach(({ key, fallback }) => {
    const v = s[key]
    s[key] = v == null || v === '' ? d[key] || fallback : String(v)
  })

  return s
}

export function createDefaultSecondhandMarketSettings() {
  return { ...DEFAULT_SECONDHAND_MARKET_SETTINGS }
}

/** هم‌قالب shopWidgetCssVars تا شل یکسان رفتار کند */
export function secondhandMarketCssVars(settings) {
  const s = normalizeSecondhandMarketSettings(settings)
  const r = s.image_radius
  const imgRadii =
    s.image_shape === 'circle'
      ? '50%'
      : s.image_shape === 'square'
        ? '0'
        : `${r}px ${r}px ${r}px ${r}px`
  const surface =
    s.surface_mode === 'color' ? s.surface_bg || '#f5f5f5' : 'transparent'

  const iran = "var(--font-iran, 'iran', Tahoma, sans-serif)"
  const iranBold = "var(--font-iran-bold, 'iran_bold', Tahoma, sans-serif)"

  return {
    '--shop-pad-t': `${s.padding_top || 0}px`,
    '--shop-pad-r': `${s.padding_right || 0}px`,
    '--shop-pad-b': `${s.padding_bottom || 0}px`,
    '--shop-pad-l': `${s.padding_left || 0}px`,
    '--shop-mar-t': `${s.margin_top || 0}px`,
    '--shop-mar-r': `${s.margin_right || 0}px`,
    '--shop-mar-b': `${s.margin_bottom || 0}px`,
    '--shop-mar-l': `${s.margin_left || 0}px`,
    '--shop-gap': `${s.gap || 20}px`,
    '--shop-max': s.max_width ? `${s.max_width}px` : '1140px',
    '--shop-surface': surface,
    '--shop-ink': s.ink_color || '#3f3f3f',
    '--shop-accent': s.accent_color || '#2C481E',
    '--shop-success-light': s.accent_color || '#2C481E',
    '--shop-lid': s.lid_color || '#5c6658',
    '--shop-price': s.price_color || '#3f3f3f',
    '--shop-card-bg': s.card_bg || '#ffffff',
    '--shop-hover-fill': s.hover_fill || '#f3f6f0',
    '--shop-title': s.title_color || '#3f3f3f',
    '--shop-head-title': s.head_title_color || '#3f3f3f',
    '--shop-more': s.more_link_color || s.accent_color || '#2C481E',
    '--shop-ratio': '1 / 1',
    '--shop-img-size': `${s.image_size || 112}px`,
    '--shop-img-radius': imgRadii,
    '--shop-card-radius': '16px',
    '--shop-recycler-w': `${s.recycler_card_width || 168}px`,
    '--shop-recycler-arrow': `${s.recycler_arrow_size || 36}px`,
    '--shop-recycler-arrow-gap': `${s.recycler_arrow_gap ?? 10}px`,
    '--shop-recycler-arrow-bg': s.recycler_arrow_bg || '#ffffff',
    '--shop-recycler-arrow-color': s.recycler_arrow_color || '#3f3f3f',
    '--shop-recycler-arrow-border': s.recycler_arrow_border || '#dbdbdb',
    '--shop-btn-bg': s.btn_bg || s.accent_color || '#2C481E',
    '--shop-btn-text': s.btn_text || '#ffffff',
    '--shop-btn-h': `${s.btn_height || 30}px`,
    '--shop-btn-px': `${s.btn_pad_x || 12}px`,
    '--shop-btn-fs': `${s.btn_font_size || 11}px`,
    '--shop-btn-radius': `${s.btn_radius || 10}px`,
    /* فقط ایران / ایران‌بولد */
    '--shop-head-ff': iranBold,
    '--shop-card-title-ff': iranBold,
    '--shop-btn-ff': iranBold,
    '--mkt-font': iran,
    '--mkt-font-bold': iranBold,
    '--mkt-offer-bg': s.offer_chip_bg || '#f0f3ee',
    '--mkt-offer-text': s.offer_chip_text || '#3d463a',
    '--mkt-offer-top-bg': s.offer_chip_top_bg || '#e8f2e2',
    '--mkt-offer-top-text': s.offer_chip_top_text || '#2c481e',
    '--mkt-meta': s.lid_color || '#5c6658',
  }
}
