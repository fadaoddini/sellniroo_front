/**
 * تم محتوای صفحات داخلی — فقط سایدبار / کارت / نوشته / پس‌زمینه
 * (هدر و منو از تب هدر جداست و اینجا دست نمی‌خورد)
 *
 * پالت‌ها با استاندارد خبر فوری / منو هم‌ترازند؛ پپسی ۱ و ۲ دستی دقیق شده‌اند.
 */

import { BREAKING_NEWS_STANDARD_PALETTES } from './breakingNewsPalettes'

function hexToRgb(hex) {
  const h = String(hex || '').replace('#', '').trim()
  if (h.length === 3) {
    return {
      r: parseInt(h[0] + h[0], 16),
      g: parseInt(h[1] + h[1], 16),
      b: parseInt(h[2] + h[2], 16),
    }
  }
  if (h.length !== 6) return { r: 44, g: 72, b: 30 }
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  }
}

function luminance(hex) {
  const { r, g, b } = hexToRgb(hex)
  const lin = [r, g, b].map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]
}

function isLight(hex) {
  return luminance(hex) > 0.55
}

function contrastRatio(fg, bg) {
  const a = luminance(fg) + 0.05
  const b = luminance(bg) + 0.05
  return a > b ? a / b : b / a
}

function rgba(hex, a) {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${a})`
}

function pickReadable(bg, candidates, minRatio = 4.2) {
  const list = (candidates || []).filter(Boolean)
  const darkBg = !isLight(bg)
  let best = null
  let bestRatio = 0
  let bestLight = null
  let bestLightRatio = 0
  for (const c of list) {
    const r = contrastRatio(c, bg)
    if (r > bestRatio) {
      bestRatio = r
      best = c
    }
    if (darkBg && isLight(c) && r >= minRatio && r > bestLightRatio) {
      bestLightRatio = r
      bestLight = c
    }
  }
  if (bestLight) return bestLight
  if (best && bestRatio >= minRatio) return best
  return darkBg ? '#FFFFFF' : '#14181F'
}

/**
 * از پالت ۴رنگ → رنگ‌های دقیق UI صفحه
 * ترتیب استاندارد: [عمیق، میانی، اکسنت، زمینه]
 */
export function buildPageContentColors(palette) {
  const colors = (palette || []).map((c) => String(c || '').toUpperCase())
  while (colors.length < 4) colors.push('#FFFFFF')
  const [c0, c1, c2, c3] = colors

  const sorted = [...colors].sort((a, b) => luminance(a) - luminance(b))
  const deepest = sorted[0]
  const lightest = sorted[sorted.length - 1]

  const lightLead = isLight(c0) && !isLight(c3)
  let deep
  let mid
  let accent
  let soft
  if (lightLead) {
    soft = c0
    mid = c1
    accent = c2
    deep = c3
  } else {
    deep = c0
    mid = c1
    accent = isLight(c2) ? c1 : c2
    soft = isLight(c3) ? c3 : isLight(c2) ? c2 : lightest
  }

  const pageBg = isLight(soft) ? soft : '#F7FAF5'
  const wash = isLight(lightest) ? lightest : rgba(accent, 0.1)
  const mint = isLight(c2) && c2 !== pageBg ? c2 : rgba(accent, 0.14)
  const ink = isLight(deep) ? '#1A1F18' : deep
  const muted =
    mid && !isLight(mid) && contrastRatio(mid, pageBg) >= 2.8
      ? mid
      : rgba(ink, 0.58)
  const brand = accent && !isLight(accent) ? accent : mid
  const brand2 = brand === mid ? deep : mid
  const ctaBg = brand && !isLight(brand) ? brand : deep
  const ctaText = pickReadable(ctaBg, ['#FFFFFF', soft, deep, '#14181F'])

  return {
    accent: brand || deep,
    accent_2: brand2 || brand || deep,
    ink: isLight(ink) ? '#1A1F18' : ink,
    muted: typeof muted === 'string' ? muted : '#5C6658',
    soft: typeof muted === 'string' ? muted : '#5C6658',
    page_bg: pageBg,
    wash: typeof wash === 'string' ? wash : pageBg,
    mint: typeof mint === 'string' ? mint : rgba(brand || deep, 0.16),
    sidebar_bg: '#FFFFFF',
    card_bg: '#FFFFFF',
    line: rgba(brand || deep, 0.16),
    cta_bg: ctaBg,
    cta_text: ctaText,
    chip_bg: typeof mint === 'string' ? mint : rgba(brand || deep, 0.14),
    chip_text: brand || deep,
  }
}

/** پپسی ۱ — قرمز برند + آبی مکمل روی صفحه روشن */
const CONTENT_PEPSI_1_COLORS = {
  accent: '#ED1A38',
  accent_2: '#005992',
  ink: '#14181F',
  muted: '#5A6570',
  soft: '#5A6570',
  page_bg: '#F7F8FA',
  wash: '#FFF0F2',
  mint: 'color-mix(in srgb, #005992 12%, #FFFFFF)',
  sidebar_bg: '#FFFFFF',
  card_bg: '#FFFFFF',
  line: 'color-mix(in srgb, #ED1A38 16%, transparent)',
  cta_bg: '#ED1A38',
  cta_text: '#FFFFFF',
  chip_bg: 'color-mix(in srgb, #ED1A38 12%, #FFFFFF)',
  chip_text: '#ED1A38',
}

/** پپسی ۲ — آبی برند + قرمز مکمل روی صفحه روشن */
const CONTENT_PEPSI_2_COLORS = {
  accent: '#005992',
  accent_2: '#ED1A38',
  ink: '#0B1C2C',
  muted: '#4A6070',
  soft: '#4A6070',
  page_bg: '#F3F7FB',
  wash: '#E8F1F8',
  mint: 'color-mix(in srgb, #ED1A38 10%, #FFFFFF)',
  sidebar_bg: '#FFFFFF',
  card_bg: '#FFFFFF',
  line: 'color-mix(in srgb, #005992 16%, transparent)',
  cta_bg: '#005992',
  cta_text: '#FFFFFF',
  chip_bg: 'color-mix(in srgb, #005992 12%, #FFFFFF)',
  chip_text: '#005992',
}

/** سبز یاقوتی / صدرا — پیش‌فرض مناسب تعمیرات */
const CONTENT_RUBY_GREEN_COLORS = {
  accent: '#1E3B2F',
  accent_2: '#7F8C6A',
  ink: '#1E3B2F',
  muted: '#7F8C6A',
  soft: '#7F8C6A',
  page_bg: '#F5F0E6',
  wash: '#F5F0E6',
  mint: 'color-mix(in srgb, #C8B48A 35%, #FFFFFF)',
  sidebar_bg: '#FFFFFF',
  card_bg: '#FFFFFF',
  line: 'color-mix(in srgb, #7F8C6A 28%, transparent)',
  cta_bg: '#1E3B2F',
  cta_text: '#F5F0E6',
  chip_bg: 'color-mix(in srgb, #C8B48A 40%, #FFFFFF)',
  chip_text: '#1E3B2F',
}

const CONTENT_HAND_TUNED = {
  content_pepsi: CONTENT_PEPSI_1_COLORS,
  content_pepsi_2: CONTENT_PEPSI_2_COLORS,
  content_ruby_green: CONTENT_RUBY_GREEN_COLORS,
  palette_pepsi: CONTENT_PEPSI_1_COLORS,
  palette_pepsi_2: CONTENT_PEPSI_2_COLORS,
  palette_ruby_green: CONTENT_RUBY_GREEN_COLORS,
}

/** پالت‌های اضافی مخصوص صفحات داخلی (علاوه بر استاندارد خبر) */
const PAGE_ONLY_PALETTES = [
  {
    id: 'content_green',
    name: 'سبز بازارچه',
    colors: ['#2C481E', '#3D6A2A', '#E8F2E2', '#F4F7F2'],
  },
  {
    id: 'content_slate',
    name: 'خاکستری',
    colors: ['#1F2937', '#4B5563', '#E5E7EB', '#F9FAFB'],
  },
]

/** نگاشت id پالت خبر → id تم محتوا (سازگاری با تم‌های قدیمی) */
const BN_TO_CONTENT_ID = {
  palette_warm: 'content_warm',
  palette_blue: 'content_blue',
  palette_ruby_green: 'content_ruby_green',
  palette_blue_special: 'content_blue_special',
  palette_cream: 'content_cream',
  palette_persepolis: 'content_persepolis',
  palette_blue_light: 'content_blue_light',
  palette_pink: 'content_pink',
  palette_pepsi: 'content_pepsi',
  palette_pepsi_2: 'content_pepsi_2',
}

export function makePageContentTheme({ id, name, colors }) {
  const palette = (colors || []).map((c) => String(c).toUpperCase())
  const themeId = String(id || '')
  const tuned = CONTENT_HAND_TUNED[themeId]
  const built = tuned ? { ...tuned } : buildPageContentColors(palette)
  return {
    id: themeId,
    name,
    builtIn: true,
    swatch: palette.slice(0, 4),
    colors: built,
  }
}

function bnAsContentPalette(p) {
  const contentId = BN_TO_CONTENT_ID[p.id] || `content_${p.id.replace(/^palette_/, '')}`
  return {
    id: contentId,
    name: p.name,
    colors: p.colors,
  }
}

export const PAGE_CONTENT_STANDARD_PALETTES = [
  ...PAGE_ONLY_PALETTES,
  ...BREAKING_NEWS_STANDARD_PALETTES.map(bnAsContentPalette),
]

export const PAGE_CONTENT_BUILTIN_THEMES = PAGE_CONTENT_STANDARD_PALETTES.map(
  makePageContentTheme,
)

export function listPageContentThemes() {
  return PAGE_CONTENT_BUILTIN_THEMES
}

export function findPageContentTheme(themeId) {
  const id = String(themeId || '').trim()
  if (!id) return null
  const direct = PAGE_CONTENT_BUILTIN_THEMES.find((t) => t.id === id)
  if (direct) return direct
  /* سازگاری با id قدیمی palette_* */
  const mapped = BN_TO_CONTENT_ID[id]
  if (mapped) {
    return PAGE_CONTENT_BUILTIN_THEMES.find((t) => t.id === mapped) || null
  }
  return null
}

export function normalizePageContentTheme(raw) {
  if (!raw || typeof raw !== 'object') return null
  const id = String(raw.id || raw.theme_id || '').trim()
  const builtin = findPageContentTheme(id)
  if (builtin) {
    return {
      id: builtin.id,
      name: builtin.name,
      colors: { ...builtin.colors },
    }
  }
  if (raw.colors && typeof raw.colors === 'object') {
    return {
      id: id || 'custom',
      name: String(raw.name || 'سفارشی'),
      colors: { ...raw.colors },
    }
  }
  return null
}

/** خواندن تم محتوا از چیدمان صفحه */
export function getLayoutContentTheme(layout) {
  return normalizePageContentTheme(layout?.content_theme)
}

/** ست کردن تم محتوا روی چیدمان (بدون دست‌زدن به chrome) */
export function withLayoutContentTheme(layout, themeOrId) {
  const L = layout && typeof layout === 'object' ? { ...layout } : {}
  if (!themeOrId) {
    const next = { ...L }
    delete next.content_theme
    return next
  }
  const theme =
    typeof themeOrId === 'string'
      ? findPageContentTheme(themeOrId)
      : normalizePageContentTheme(themeOrId)
  if (!theme) {
    const next = { ...L }
    delete next.content_theme
    return next
  }
  return {
    ...L,
    content_theme: {
      id: theme.id,
      name: theme.name,
      colors: { ...theme.colors },
    },
  }
}

/** CSS variables دقیق برای سایدبار / کارت / متن */
export function pageContentThemeToCssVars(theme) {
  const t = normalizePageContentTheme(theme)
  if (!t?.colors) return {}
  const c = t.colors
  return {
    '--page-accent': c.accent,
    '--page-accent-2': c.accent_2 || c.accent,
    '--page-ink': c.ink,
    '--page-muted': c.muted,
    '--page-soft': c.soft || c.muted,
    '--page-bg': c.page_bg,
    '--page-wash': c.wash,
    '--page-mint': c.mint,
    '--page-sidebar-bg': c.sidebar_bg || '#fff',
    '--page-card-bg': c.card_bg || '#fff',
    '--page-line': c.line,
    '--page-btn-bg': c.cta_bg || c.accent,
    '--page-btn-text': c.cta_text || '#fff',
    '--page-chip-bg': c.chip_bg || c.mint,
    '--page-chip-text': c.chip_text || c.accent,
    /* alias بازارچه / تعمیرات */
    '--bazar-green': c.accent,
    '--bazar-green-2': c.accent_2 || c.accent,
    '--bazar-ink': c.ink,
    '--bazar-muted': c.muted,
    '--bazar-soft': c.soft || c.muted,
    '--bazar-wash': c.wash,
    '--bazar-mint': c.mint,
    '--bazar-line': c.line,
    '--bazar-card': c.card_bg || '#fff',
    '--bazar-sidebar': c.sidebar_bg || '#fff',
  }
}

/**
 * رنگ‌های ویجت‌های تعمیرات از تم چیدمان صفحه
 * تا فرم / تکنسین / خدمات / پیگیری با تم صفحه هم‌خوان شوند
 */
export function pageContentThemeToRepairsColors(theme) {
  const t = normalizePageContentTheme(theme)
  if (!t?.colors) return null
  const c = t.colors
  const accent = c.accent
  const accent2 = c.accent_2 || c.accent
  const ink = c.ink
  const muted = c.muted
  const card = c.card_bg || '#FFFFFF'
  const wash = c.wash || c.page_bg || '#F5F0E6'
  const line = c.line
  const btn = c.cta_bg || accent
  const btnText = c.cta_text || '#FFFFFF'
  return {
    ink,
    muted,
    eyebrow_color: muted,
    accent: accent2 && isLight(accent) ? accent2 : accent,
    accent_deep: ink,
    panel_from: card,
    panel_to: wash,
    panel_border: line,
    input_border: line,
    input_bg: card,
    button_from: btn,
    button_to: accent2 || btn,
    button_text: btnText,
    card_bg: card,
    card_border: line,
    avatar_from: c.mint || accent,
    avatar_to: accent2 || accent,
    avatar_text: ink,
    cta_color: accent,
    result_bg: card,
  }
}
