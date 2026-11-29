/**
 * پالت‌های ویجت تماس و درخواست — همان پالت‌های خبر فوری / منو / محصولات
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
  if (h.length !== 6) return { r: 0, g: 0, b: 0 }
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
  return luminance(hex) > 0.42
}

function contrastRatio(fg, bg) {
  const a = luminance(fg) + 0.05
  const b = luminance(bg) + 0.05
  return a > b ? a / b : b / a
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
 * پپسی ۱ — قرمز زمینه، نوشته سفید، اکسنت/دکمه آبی، فرم سفید
 * پالت: #ED1A38 · #005992 · #FFFFFF · #000000
 */
const CTA_PEPSI_1_SETTINGS = {
  use_site_theme: false,
  bg_from: '#ED1A38',
  bg_to: '#B8102C',
  bg_accent: '#005992',
  text_color: '#FFFFFF',
  muted_color: '#FFD0D7',
  title_color: '#FFFFFF',
  /* eyebrow / هایلایت روی قرمز */
  accent_color: '#FFFFFF',
  /* زیرفرم و لینک‌های ثانویه = آبی برند */
  accent_deep: '#005992',
  card_from: '#FFFFFF',
  card_to: '#EEF3F9',
  card_border: 'transparent',
  input_bg: 'color-mix(in srgb, #005992 8%, #FFFFFF)',
  input_border: 'color-mix(in srgb, #005992 14%, transparent)',
  button_from: '#005992',
  button_to: '#003D66',
  button_text: '#FFFFFF',
  channel_bg: 'color-mix(in srgb, #FFFFFF 18%, transparent)',
  title_font: 'iran_extra',
  body_font: 'iran',
  form_font: 'iran_bold',
}

/**
 * پپسی ۲ — آبی زمینه، نوشته سفید، اکسنت/دکمه قرمز، فرم سفید
 * پالت: #005992 · #ED1A38 · #FFFFFF · #000000
 */
const CTA_PEPSI_2_SETTINGS = {
  use_site_theme: false,
  bg_from: '#005992',
  bg_to: '#003D66',
  bg_accent: '#ED1A38',
  text_color: '#FFFFFF',
  muted_color: '#B8D4E8',
  title_color: '#FFFFFF',
  /* eyebrow / هایلایت = قرمز برند */
  accent_color: '#ED1A38',
  accent_deep: '#C4122E',
  card_from: '#FFFFFF',
  card_to: '#F0F5FA',
  card_border: 'transparent',
  input_bg: 'color-mix(in srgb, #005992 7%, #FFFFFF)',
  input_border: 'color-mix(in srgb, #005992 14%, transparent)',
  button_from: '#ED1A38',
  button_to: '#C4122E',
  button_text: '#FFFFFF',
  channel_bg: 'color-mix(in srgb, #FFFFFF 16%, transparent)',
  title_font: 'iran_extra',
  body_font: 'iran',
  form_font: 'iran_bold',
}

/** تم‌های دستی برای هماهنگی دقیق نوشته / فرم / دکمه */
const CTA_HAND_TUNED = {
  palette_pepsi: CTA_PEPSI_1_SETTINGS,
  palette_pepsi_2: CTA_PEPSI_2_SETTINGS,
}

/**
 * از ۴ رنگ، رنگ‌های سکشن CTA می‌سازد
 * @param {[string,string,string,string]} colors
 */
export function buildCtaPaletteSettings(colors, paletteId = '') {
  const tuned = CTA_HAND_TUNED[String(paletteId || '')]
  if (tuned) return { ...tuned }

  const palette = colors.map((x) => String(x).toUpperCase())
  const [a, b, c, d] = palette
  const lightTheme = isLight(a) && !isLight(d)

  let deep, primary, accent, soft
  if (lightTheme) {
    soft = a
    accent = b
    primary = c
    deep = d
  } else {
    deep = a
    primary = b
    accent = c
    soft = d
  }

  const fallbacks = ['#FFFFFF', '#14181F', '#F8FAFC', soft, accent, primary, deep]
  const sectionBg = lightTheme ? soft : deep
  const title = pickReadable(sectionBg, [soft, '#FFFFFF', deep, ...fallbacks])
  const text = pickReadable(sectionBg, [soft, accent, title, ...fallbacks], 3)
  const muted = pickReadable(sectionBg, [accent, primary, soft, ...fallbacks], 2.8)

  const cardBg = lightTheme
    ? '#FFFFFF'
    : isLight(soft)
      ? soft
      : '#FFFFFF'
  const brand = lightTheme ? primary : isLight(accent) ? primary : accent
  const brandAlt = lightTheme ? accent : primary
  const btnBg = brand
  const btnText = pickReadable(btnBg, ['#FFFFFF', soft, deep, ...fallbacks])
  const btnTo = brandAlt && contrastRatio(btnText, brandAlt) >= 3 ? brandAlt : brand

  const channelBg = lightTheme
    ? `color-mix(in srgb, ${deep} 8%, transparent)`
    : `color-mix(in srgb, ${soft} 12%, transparent)`

  const inputBg = lightTheme
    ? `color-mix(in srgb, ${deep} 5%, ${cardBg})`
    : `color-mix(in srgb, ${deep} 6%, ${cardBg})`

  return {
    use_site_theme: false,
    bg_from: sectionBg,
    bg_to: sectionBg,
    bg_accent: brandAlt || brand,
    text_color: text,
    muted_color: muted,
    title_color: title,
    accent_color: brand,
    accent_deep: brandAlt || brand,
    card_from: cardBg,
    card_to: cardBg,
    card_border: 'transparent',
    input_bg: inputBg,
    input_border: 'transparent',
    button_from: btnBg,
    button_to: btnTo,
    button_text: btnText,
    channel_bg: channelBg,
    title_font: 'iran_extra',
    body_font: 'iran',
    form_font: 'iran_bold',
  }
}

export function makeCtaPaletteTheme({ id, name, colors }) {
  const palette = colors.map((c) => String(c).toUpperCase())
  return {
    id,
    name,
    builtIn: true,
    swatch: palette.slice(0, 4),
    settings: buildCtaPaletteSettings(palette, id),
  }
}

export const CTA_STANDARD_PALETTES = BREAKING_NEWS_STANDARD_PALETTES

export const CTA_PALETTE_THEMES = CTA_STANDARD_PALETTES.map(makeCtaPaletteTheme)

/** تم پیش‌فرض سایت (کرم/طلایی) */
export const CTA_SITE_THEME = {
  id: 'cta_site_cream',
  name: 'تم سایت',
  builtIn: true,
  swatch: ['#2A1A0E', '#D4621A', '#F4AE52', '#FEF3E2'],
  settings: {
    use_site_theme: true,
    title_font: 'iran_extra',
    body_font: 'iran',
    form_font: 'iran_bold',
  },
}
