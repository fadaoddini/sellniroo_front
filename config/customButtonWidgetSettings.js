// config/customButtonWidgetSettings.js — ویجت دکمه سفارشی (چنددکمه + چیدمان)

export const CUSTOM_BUTTON_WIDGET_TYPES = new Set(['custom_button'])

export const CUSTOM_BUTTON_MAX_ITEMS = 8

export const CUSTOM_BUTTON_COL_OPTIONS = [
  { id: 1, label: '۱ در ردیف' },
  { id: 2, label: '۲ در ردیف' },
  { id: 3, label: '۳ در ردیف' },
  { id: 4, label: '۴ در ردیف' },
]

export const CUSTOM_BUTTON_ICON_PLACES = [
  { id: 'start', label: 'قبل از متن' },
  { id: 'end', label: 'بعد از متن' },
  { id: 'only', label: 'فقط آیکن' },
  { id: 'none', label: 'بدون آیکن' },
]

export const CUSTOM_BUTTON_THEMES = [
  {
    id: 'green',
    name: 'سبز',
    swatch: ['#2C481E', '#3D6A2A'],
    settings: {
      gradient: true,
      color_bg: '#2C481E',
      color_bg_2: '#3D6A2A',
      gradient_angle: 135,
      color_text: '#FFFFFF',
      color_hover_bg: '#1F3516',
      color_border: 'transparent',
      border_width: 0,
    },
  },
  {
    id: 'warm',
    name: 'وارم',
    swatch: ['#D53E0F', '#9B0F06'],
    settings: {
      gradient: true,
      color_bg: '#D53E0F',
      color_bg_2: '#9B0F06',
      gradient_angle: 120,
      color_text: '#FFF7ED',
      color_hover_bg: '#7A0C05',
      color_border: 'transparent',
      border_width: 0,
    },
  },
  {
    id: 'blue',
    name: 'آبی',
    swatch: ['#005A9C', '#1B365D'],
    settings: {
      gradient: true,
      color_bg: '#005A9C',
      color_bg_2: '#1B365D',
      gradient_angle: 135,
      color_text: '#FFFFFF',
      color_hover_bg: '#0B3A5C',
      color_border: 'transparent',
      border_width: 0,
    },
  },
  {
    id: 'cream',
    name: 'کرم',
    swatch: ['#F2A900', '#CC6F00'],
    settings: {
      gradient: true,
      color_bg: '#F2A900',
      color_bg_2: '#CC6F00',
      gradient_angle: 120,
      color_text: '#4D2A00',
      color_hover_bg: '#A85A00',
      color_border: 'transparent',
      border_width: 0,
    },
  },
  {
    id: 'dark',
    name: 'تیره',
    swatch: ['#14181F', '#2A303C'],
    settings: {
      gradient: false,
      color_bg: '#14181F',
      color_bg_2: '#2A303C',
      gradient_angle: 135,
      color_text: '#FFFFFF',
      color_hover_bg: '#2A303C',
      color_border: 'transparent',
      border_width: 0,
    },
  },
  {
    id: 'outline',
    name: 'خطی',
    swatch: ['#FFFFFF', '#2C481E'],
    settings: {
      gradient: false,
      color_bg: 'transparent',
      color_bg_2: 'transparent',
      gradient_angle: 135,
      color_text: '#2C481E',
      color_border: '#2C481E',
      border_width: 2,
      color_hover_bg: 'rgba(44,72,30,0.08)',
    },
  },
]

export const DEFAULT_CUSTOM_BUTTON_ITEM = {
  label: 'دکمه سفارشی',
  href: '/',
  open_new_tab: false,
  icon: 'Sparkles',
  icon_place: 'start',
  font_size: 14,
  padding_x: 20,
  padding_y: 11,
  radius: 12,
  border_width: 0,
  gradient: true,
  gradient_angle: 135,
  color_bg: '#2C481E',
  color_bg_2: '#3D6A2A',
  color_text: '#FFFFFF',
  color_border: 'transparent',
  color_hover_bg: '#1F3516',
  shadow: true,
  theme_id: 'green',
}

export const DEFAULT_CUSTOM_BUTTON_SETTINGS = {
  show_on_mobile: true,
  show_on_desktop: true,
  desktop_cols: 1,
  mobile_cols: 1,
  gap: 10,
  items: [{ id: 'btn_1', ...DEFAULT_CUSTOM_BUTTON_ITEM }],
}

export function isCustomButtonWidgetType(type) {
  return CUSTOM_BUTTON_WIDGET_TYPES.has(type)
}

function pxNum(v, fallback = 0, max = 240) {
  const n = Number(v)
  if (!Number.isFinite(n)) return fallback
  return Math.max(0, Math.min(max, Math.round(n)))
}

function colorStr(v) {
  const s = String(v ?? '').trim()
  if (!s) return ''
  if (s.toLowerCase() === 'transparent') return 'transparent'
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(s)) return s
  if (/^rgba?\(/i.test(s) || /^hsla?\(/i.test(s)) return s
  return ''
}

function uid(prefix = 'btn') {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`
}

function colsNum(v, fallback = 1) {
  const n = Number(v)
  if (!Number.isFinite(n)) return fallback
  return Math.max(1, Math.min(4, Math.round(n)))
}

/** فیلدهای ظاهر/محتوای یک دکمه (برای مهاجرت از ساختار قدیمی) */
const ITEM_FIELD_KEYS = [
  'label',
  'href',
  'open_new_tab',
  'icon',
  'icon_place',
  'font_size',
  'padding_x',
  'padding_y',
  'radius',
  'border_width',
  'gradient',
  'gradient_angle',
  'color_bg',
  'color_bg_2',
  'color_text',
  'color_border',
  'color_hover_bg',
  'shadow',
  'theme_id',
]

function pickItemFields(source = {}) {
  const out = {}
  ITEM_FIELD_KEYS.forEach((key) => {
    if (source[key] !== undefined) out[key] = source[key]
  })
  return out
}

export function createDefaultCustomButtonItem(overrides = {}) {
  return normalizeCustomButtonItem(
    { id: uid('btn'), ...DEFAULT_CUSTOM_BUTTON_ITEM, ...overrides },
    0,
  )
}

export function normalizeCustomButtonItem(raw = {}, index = 0) {
  const src =
    raw && typeof raw === 'object' ? raw : {}
  const s = { ...DEFAULT_CUSTOM_BUTTON_ITEM, ...src }
  s.id = String(s.id || `btn_${index + 1}`)
  // بدون trim روی label — فاصله هنگام تایپ حفظ شود
  s.label = String(s.label ?? DEFAULT_CUSTOM_BUTTON_ITEM.label)
  s.href = String(s.href || '/').trim() || '/'
  s.open_new_tab = !!s.open_new_tab
  s.icon = String(s.icon || 'Sparkles').trim() || 'Sparkles'
  if (!CUSTOM_BUTTON_ICON_PLACES.some((p) => p.id === s.icon_place)) {
    s.icon_place = 'start'
  }
  s.font_size = Math.min(28, Math.max(11, pxNum(s.font_size, 14, 28)))
  s.padding_x = pxNum(s.padding_x, 20, 64)
  s.padding_y = pxNum(s.padding_y, 11, 40)
  s.radius = pxNum(s.radius, 12, 999)
  s.border_width = pxNum(s.border_width, 0, 8)
  s.gradient = !!s.gradient
  s.gradient_angle = Math.min(
    360,
    Math.max(0, pxNum(s.gradient_angle, 135, 360)),
  )
  s.color_bg = colorStr(s.color_bg) || DEFAULT_CUSTOM_BUTTON_ITEM.color_bg
  s.color_bg_2 =
    colorStr(s.color_bg_2) || DEFAULT_CUSTOM_BUTTON_ITEM.color_bg_2
  s.color_text =
    colorStr(s.color_text) || DEFAULT_CUSTOM_BUTTON_ITEM.color_text
  s.color_border =
    colorStr(s.color_border) || DEFAULT_CUSTOM_BUTTON_ITEM.color_border
  s.color_hover_bg =
    colorStr(s.color_hover_bg) || DEFAULT_CUSTOM_BUTTON_ITEM.color_hover_bg
  s.shadow = s.shadow !== false
  s.theme_id = String(s.theme_id || '')
  return s
}

function resolveItems(raw = {}) {
  const root = raw && typeof raw === 'object' ? raw : {}
  if (Array.isArray(root.items) && root.items.length > 0) {
    return root.items
      .slice(0, CUSTOM_BUTTON_MAX_ITEMS)
      .map((it, i) => normalizeCustomButtonItem(it, i))
  }
  // مهاجرت از ویجت تک‌دکمه‌ای قدیمی
  const legacy = pickItemFields(root)
  const hasLegacy =
    Object.keys(legacy).length > 0 &&
    (legacy.label !== undefined ||
      legacy.href !== undefined ||
      legacy.icon !== undefined ||
      legacy.color_bg !== undefined)
  if (hasLegacy) {
    return [normalizeCustomButtonItem({ id: 'btn_1', ...legacy }, 0)]
  }
  return [createDefaultCustomButtonItem()]
}

export function normalizeCustomButtonSettings(raw = {}) {
  const root = raw && typeof raw === 'object' ? raw : {}
  const items = resolveItems(root)
  return {
    show_on_mobile: root.show_on_mobile !== false,
    show_on_desktop: root.show_on_desktop !== false,
    desktop_cols: colsNum(root.desktop_cols, 1),
    mobile_cols: colsNum(root.mobile_cols, 1),
    gap: pxNum(root.gap, 10, 48),
    items,
  }
}

export function getCustomButtonVisibilityFlags(raw = {}) {
  const s = raw && typeof raw === 'object' ? raw : {}
  return {
    show_on_desktop: s.show_on_desktop !== false,
    show_on_mobile: s.show_on_mobile !== false,
  }
}

export function createDefaultCustomButtonSettings() {
  return {
    show_on_mobile: true,
    show_on_desktop: true,
    desktop_cols: 1,
    mobile_cols: 1,
    gap: 10,
    items: [createDefaultCustomButtonItem({ id: 'btn_1' })],
  }
}

export function applyCustomButtonTheme(item, theme) {
  const cur = item && typeof item === 'object' ? item : {}
  const patch =
    theme?.settings && typeof theme.settings === 'object' ? theme.settings : {}
  return normalizeCustomButtonItem(
    {
      ...cur,
      ...patch,
      theme_id: theme?.id || '',
    },
    0,
  )
}

export function customButtonItemCssVars(item = {}) {
  const s = normalizeCustomButtonItem(item)
  const bg = s.gradient
    ? `linear-gradient(${s.gradient_angle}deg, ${s.color_bg}, ${s.color_bg_2})`
    : s.color_bg
  return {
    '--cb-bg': bg,
    '--cb-hover-bg': s.gradient
      ? `linear-gradient(${s.gradient_angle}deg, ${s.color_hover_bg}, ${s.color_bg})`
      : s.color_hover_bg,
    '--cb-text': s.color_text,
    '--cb-border': s.color_border,
    '--cb-bw': `${s.border_width}px`,
    '--cb-radius': `${s.radius}px`,
    '--cb-fs': `${s.font_size}px`,
    '--cb-px': `${s.padding_x}px`,
    '--cb-py': `${s.padding_y}px`,
    '--cb-shadow': s.shadow
      ? '0 10px 28px rgba(20, 24, 31, 0.18)'
      : 'none',
  }
}

/** @deprecated استفاده از customButtonItemCssVars */
export function customButtonCssVars(raw = {}) {
  const s = normalizeCustomButtonSettings(raw)
  return customButtonItemCssVars(s.items[0] || {})
}

export function customButtonGridCssVars(raw = {}) {
  const s = normalizeCustomButtonSettings(raw)
  return {
    '--cb-desktop-cols': String(s.desktop_cols),
    '--cb-mobile-cols': String(s.mobile_cols),
    '--cb-gap': `${s.gap}px`,
  }
}
