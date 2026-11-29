// config/orbitCarouselWidgetSettings.js — اسلایدر سه‌بعدی دایره‌ای

export const ORBIT_CAROUSEL_TYPE = 'orbit_carousel'

export const ORBIT_CAROUSEL_WIDGET_TYPES = new Set([ORBIT_CAROUSEL_TYPE])

export function isOrbitCarouselWidgetType(type) {
  return ORBIT_CAROUSEL_WIDGET_TYPES.has(String(type || ''))
}

export const ORBIT_CARD_BG_MODES = [
  { id: 'solid', label: 'رنگ ثابت' },
  { id: 'gradient', label: 'گرادیان' },
  { id: 'image', label: 'تصویر پس‌زمینه' },
]

export const DEFAULT_ORBIT_CARDS = [
  {
    title: 'نوآوری',
    desc: 'ایده‌های تازه برای رشد برند',
    image: '',
    bg_mode: 'gradient',
    bg_color: '#0f172a',
    bg_from: '#0ea5e9',
    bg_to: '#6366f1',
    bg_image: '',
    href: '',
  },
  {
    title: 'کیفیت',
    desc: 'جزئیات دقیق و ساخت تمیز',
    image: '',
    bg_mode: 'gradient',
    bg_color: '#0f172a',
    bg_from: '#f97316',
    bg_to: '#ef4444',
    bg_image: '',
    href: '',
  },
  {
    title: 'سرعت',
    desc: 'اجرای سریع بدون شلوغی',
    image: '',
    bg_mode: 'gradient',
    bg_color: '#0f172a',
    bg_from: '#22c55e',
    bg_to: '#14b8a6',
    bg_image: '',
    href: '',
  },
  {
    title: 'اعتماد',
    desc: 'مسیر شفاف برای مشتری',
    image: '',
    bg_mode: 'gradient',
    bg_color: '#0f172a',
    bg_from: '#a855f7',
    bg_to: '#ec4899',
    bg_image: '',
    href: '',
  },
  {
    title: 'طراحی',
    desc: 'ظاهر متفاوت و ماندگار',
    image: '',
    bg_mode: 'gradient',
    bg_color: '#0f172a',
    bg_from: '#eab308',
    bg_to: '#f97316',
    bg_image: '',
    href: '',
  },
  {
    title: 'پشتیبانی',
    desc: 'همراهی بعد از تحویل',
    image: '',
    bg_mode: 'gradient',
    bg_color: '#0f172a',
    bg_from: '#38bdf8',
    bg_to: '#2563eb',
    bg_image: '',
    href: '',
  },
  {
    title: 'رشد',
    desc: 'مسیر مقیاس‌پذیر برای تیم',
    image: '',
    bg_mode: 'gradient',
    bg_color: '#0f172a',
    bg_from: '#10b981',
    bg_to: '#0ea5e9',
    bg_image: '',
    href: '',
  },
  {
    title: 'امنیت',
    desc: 'حفظ داده و آرامش خاطر',
    image: '',
    bg_mode: 'gradient',
    bg_color: '#0f172a',
    bg_from: '#64748b',
    bg_to: '#1e293b',
    bg_image: '',
    href: '',
  },
]

export const DEFAULT_ORBIT_CAROUSEL_SETTINGS = {
  show_on_mobile: true,
  show_on_desktop: true,
  section_full: true,
  show_section_title: true,
  show_section_subtitle: true,
  show_card_title: true,
  show_card_desc: true,
  show_card_image: true,
  pause_on_hover: true,
  auto_spin: true,
  reverse: false,
  section_title: 'ویترین سه‌بعدی',
  section_subtitle: 'کارت‌ها روی مدار دایره‌ای می‌چرخند',
  cards: DEFAULT_ORBIT_CARDS,
  card_count_hint: 8,
  /** ۸ کارت · ۴ تای جلو · فاصله بین کارت‌ها حداکثر ۲۰px */
  visible_front: 4,
  stage_max_width: 1200,
  card_gap: 20,
  card_width: 285,
  card_height: 168,
  card_radius: 18,
  orbit_radius: 400,
  perspective: 1400,
  speed_seconds: 28,
  auto_orbit: true,
  show_back_cards: true,
  section_bg_mode: 'solid',
  section_bg: '#05070f',
  section_bg_from: '#05070f',
  section_bg_to: '#111827',
  section_bg_image: '',
  title_color: '#f8fafc',
  subtitle_color: '#94a3b8',
  card_title_color: '#ffffff',
  card_desc_color: 'rgba(248,250,252,0.88)',
  card_overlay: 'rgba(2,6,23,0.35)',
  padding_top: 28,
  padding_right: 0,
  padding_bottom: 36,
  padding_left: 0,
  margin_top: 0,
  margin_right: 0,
  margin_bottom: 0,
  margin_left: 0,
}

function pxNum(v, fallback = 0, max = 2000) {
  const n = Number(v)
  if (!Number.isFinite(n)) return fallback
  return Math.max(0, Math.min(max, Math.round(n)))
}

function bool(raw, key, d) {
  if (raw?.[key] === undefined) return !!d[key]
  return !!raw[key]
}

function str(v, fallback = '') {
  const s = String(v ?? '').trim()
  return s || fallback
}

function normalizeCard(it = {}, i = 0) {
  const mode = ORBIT_CARD_BG_MODES.some((m) => m.id === it.bg_mode)
    ? it.bg_mode
    : 'gradient'
  return {
    title: str(it.title, `کارت ${i + 1}`),
    desc: str(it.desc, ''),
    image: str(it.image, ''),
    bg_mode: mode,
    bg_color: str(it.bg_color, '#0f172a'),
    bg_from: str(it.bg_from, '#0ea5e9'),
    bg_to: str(it.bg_to, '#6366f1'),
    bg_image: str(it.bg_image, ''),
    href: str(it.href, ''),
  }
}

export function normalizeOrbitCarouselSettings(raw = {}) {
  const d = DEFAULT_ORBIT_CAROUSEL_SETTINGS
  const r = raw && typeof raw === 'object' ? raw : {}
  const cardsSrc =
    Array.isArray(r.cards) && r.cards.length ? r.cards : d.cards
  const cards = cardsSrc.slice(0, 16).map((c, i) => normalizeCard(c, i))
  while (cards.length < 3) {
    cards.push(normalizeCard({}, cards.length))
  }

  const sectionBgMode = ['solid', 'gradient', 'image'].includes(r.section_bg_mode)
    ? r.section_bg_mode
    : d.section_bg_mode

  return {
    show_on_mobile: bool(r, 'show_on_mobile', d),
    show_on_desktop: bool(r, 'show_on_desktop', d),
    section_full: bool(r, 'section_full', d),
    show_section_title: bool(r, 'show_section_title', d),
    show_section_subtitle: bool(r, 'show_section_subtitle', d),
    show_card_title: bool(r, 'show_card_title', d),
    show_card_desc: bool(r, 'show_card_desc', d),
    show_card_image: bool(r, 'show_card_image', d),
    pause_on_hover: bool(r, 'pause_on_hover', d),
    auto_spin: bool(r, 'auto_spin', d),
    reverse: bool(r, 'reverse', d),
    section_title: str(r.section_title, d.section_title),
    section_subtitle: str(r.section_subtitle, d.section_subtitle),
    cards,
    card_count_hint: cards.length,
    visible_front: Math.min(
      8,
      Math.max(2, Math.round(Number(r.visible_front) || d.visible_front)),
    ),
    stage_max_width: pxNum(r.stage_max_width, d.stage_max_width, 1600),
    card_gap: Math.min(
      20,
      Math.max(
        0,
        Math.round(
          Number.isFinite(Number(r.card_gap)) ? Number(r.card_gap) : d.card_gap,
        ),
      ),
    ),
    card_width: pxNum(r.card_width, d.card_width, 480),
    card_height: pxNum(r.card_height, d.card_height, 360),
    card_radius: pxNum(r.card_radius, d.card_radius, 64),
    orbit_radius: pxNum(r.orbit_radius, d.orbit_radius, 1200),
    perspective: pxNum(r.perspective, d.perspective, 2800),
    speed_seconds: Math.max(6, Math.min(120, Number(r.speed_seconds) || d.speed_seconds)),
    auto_orbit: bool(r, 'auto_orbit', d),
    show_back_cards: bool(r, 'show_back_cards', d),
    section_bg_mode: sectionBgMode,
    section_bg: str(r.section_bg, d.section_bg),
    section_bg_from: str(r.section_bg_from, d.section_bg_from),
    section_bg_to: str(r.section_bg_to, d.section_bg_to),
    section_bg_image: str(r.section_bg_image, d.section_bg_image),
    title_color: str(r.title_color, d.title_color),
    subtitle_color: str(r.subtitle_color, d.subtitle_color),
    card_title_color: str(r.card_title_color, d.card_title_color),
    card_desc_color: str(r.card_desc_color, d.card_desc_color),
    card_overlay: str(r.card_overlay, d.card_overlay),
    padding_top: pxNum(r.padding_top, d.padding_top, 240),
    padding_right: pxNum(r.padding_right, d.padding_right, 120),
    padding_bottom: pxNum(r.padding_bottom, d.padding_bottom, 240),
    padding_left: pxNum(r.padding_left, d.padding_left, 120),
    margin_top: pxNum(r.margin_top, d.margin_top, 240),
    margin_right: pxNum(r.margin_right, d.margin_right, 120),
    margin_bottom: pxNum(r.margin_bottom, d.margin_bottom, 240),
    margin_left: pxNum(r.margin_left, d.margin_left, 120),
  }
}

export function createDefaultOrbitCarouselSettings() {
  return normalizeOrbitCarouselSettings({ ...DEFAULT_ORBIT_CAROUSEL_SETTINGS })
}

export function orbitCarouselCssVars(settings) {
  const s = normalizeOrbitCarouselSettings(settings || {})
  let sectionBg = s.section_bg || '#05070f'
  if (s.section_bg_mode === 'gradient') {
    sectionBg = `linear-gradient(180deg, ${s.section_bg_from} 0%, ${s.section_bg_to} 100%)`
  } else if (s.section_bg_mode === 'image' && s.section_bg_image) {
    sectionBg = `linear-gradient(180deg, rgba(5,7,15,0.55), rgba(5,7,15,0.72)), url(${s.section_bg_image}) center / cover no-repeat`
  }

  return {
    '--oc-pt': `${s.padding_top}px`,
    '--oc-pr': `${s.padding_right}px`,
    '--oc-pb': `${s.padding_bottom}px`,
    '--oc-pl': `${s.padding_left}px`,
    '--oc-mt': `${s.margin_top}px`,
    '--oc-mr': `${s.margin_right}px`,
    '--oc-mb': `${s.margin_bottom}px`,
    '--oc-ml': `${s.margin_left}px`,
    '--oc-section-bg': sectionBg,
    '--oc-title': s.title_color,
    '--oc-subtitle': s.subtitle_color,
    '--oc-card-w': `${s.card_width}px`,
    '--oc-card-h': `${s.card_height}px`,
    '--oc-card-radius': `${s.card_radius}px`,
    '--oc-card-title': s.card_title_color,
    '--oc-card-desc': s.card_desc_color,
    '--oc-card-overlay': s.card_overlay,
    '--oc-perspective': `${s.perspective}px`,
    '--oc-orbit': `${s.orbit_radius}px`,
    '--oc-stage-max': `${s.stage_max_width}px`,
  }
}

export function cardBackgroundStyle(card, resolveUrl) {
  const c = normalizeCard(card)
  if (c.bg_mode === 'image' && c.bg_image) {
    const url = resolveUrl ? resolveUrl(c.bg_image) : c.bg_image
    return {
      backgroundImage: `linear-gradient(180deg, rgba(2,6,23,0.15), rgba(2,6,23,0.55)), url(${url})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    }
  }
  if (c.bg_mode === 'solid') {
    return { background: c.bg_color || '#0f172a' }
  }
  return {
    background: `linear-gradient(145deg, ${c.bg_from || '#0ea5e9'} 0%, ${c.bg_to || '#6366f1'} 100%)`,
  }
}
