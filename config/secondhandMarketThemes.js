/**
 * تم‌های ویجت بازارچه دست دوم — همان پالت‌های خبر فوری / منو / محصولات
 */
import {
  BREAKING_NEWS_STANDARD_PALETTES,
} from './breakingNewsPalettes'
import { buildLatestProductsPaletteSettings } from './latestProductsPalettes'

export const SECONDHAND_THEME_KEYS = [
  'surface_mode',
  'surface_bg',
  'surface_span',
  'accent_color',
  'ink_color',
  'hover_fill',
  'card_bg',
  'title_color',
  'lid_color',
  'price_color',
  'head_title_color',
  'more_link_color',
  'btn_bg',
  'btn_text',
  'recycler_arrow_bg',
  'recycler_arrow_color',
  'recycler_arrow_border',
  'offer_chip_bg',
  'offer_chip_text',
  'offer_chip_top_bg',
  'offer_chip_top_text',
]

function toSecondhandThemeSettings(paletteColors) {
  const base = buildLatestProductsPaletteSettings(paletteColors)
  return {
    surface_mode: base.surface_mode,
    surface_bg: base.surface_bg,
    surface_span: base.surface_span,
    accent_color: base.accent_color,
    ink_color: base.ink_color,
    hover_fill: base.hover_fill,
    card_bg: base.card_bg,
    title_color: base.title_color,
    lid_color: base.lid_color,
    price_color: base.price_color,
    head_title_color: base.head_title_color,
    more_link_color: base.more_link_color,
    btn_bg: base.btn_bg || base.accent_color,
    btn_text: base.btn_text || '#ffffff',
    recycler_arrow_bg: base.recycler_arrow_bg,
    recycler_arrow_color: base.recycler_arrow_color,
    recycler_arrow_border: base.recycler_arrow_border,
    offer_chip_bg: base.hover_fill,
    offer_chip_text: base.lid_color,
    offer_chip_top_bg: base.discount_bg || base.accent_color,
    offer_chip_top_text: base.discount_text || '#ffffff',
  }
}

export function makeSecondhandPaletteTheme({ id, name, colors }) {
  const palette = colors.map((c) => String(c).toUpperCase())
  return {
    id,
    name,
    builtIn: true,
    swatch: palette.slice(0, 4),
    settings: toSecondhandThemeSettings(palette),
  }
}

export const SECONDHAND_PALETTE_THEMES = BREAKING_NEWS_STANDARD_PALETTES.map(
  makeSecondhandPaletteTheme,
)

export const SECONDHAND_BUILTIN_THEMES = [...SECONDHAND_PALETTE_THEMES]

export function cloneSecondhandThemeSettings(settings) {
  try {
    return JSON.parse(JSON.stringify(settings || {}))
  } catch {
    return settings && typeof settings === 'object' ? { ...settings } : {}
  }
}

function pickThemeColors(src = {}) {
  const out = {}
  SECONDHAND_THEME_KEYS.forEach((k) => {
    if (src[k] !== undefined && src[k] !== null) out[k] = src[k]
  })
  return out
}

export function applySecondhandMarketTheme(currentSettings, theme) {
  const cur =
    currentSettings && typeof currentSettings === 'object'
      ? { ...currentSettings }
      : {}
  const themeColors = pickThemeColors(theme?.settings || {})
  return {
    ...cur,
    ...themeColors,
    theme_id: theme?.id || '',
  }
}

export function snapshotSecondhandMarketAsTheme(settings, { id, name } = {}) {
  const raw = settings && typeof settings === 'object' ? settings : {}
  const colors = pickThemeColors(raw)
  return {
    id: id || `secondhand_custom_${Date.now().toString(36)}`,
    name: String(name || 'تم بازارچه').trim() || 'تم بازارچه',
    builtIn: false,
    swatch: [
      colors.surface_bg || colors.card_bg || '#333333',
      colors.accent_color || '#888888',
      colors.offer_chip_top_bg || colors.hover_fill || '#888888',
      colors.title_color || colors.head_title_color || '#ffffff',
    ],
    settings: colors,
    created_at: new Date().toISOString(),
  }
}

export function normalizeCustomSecondhandThemes(raw) {
  const list = Array.isArray(raw)
    ? raw
    : raw?.secondhand_market && Array.isArray(raw.secondhand_market)
      ? raw.secondhand_market
      : []
  return list
    .map((t, i) => {
      if (!t || typeof t !== 'object') return null
      const id = String(t.id || `secondhand_custom_${i}`).trim()
      const name = String(t.name || 'تم بازارچه').trim() || 'تم بازارچه'
      const settings =
        t.settings && typeof t.settings === 'object' ? t.settings : {}
      const swatch = Array.isArray(t.swatch)
        ? t.swatch.map((c) => String(c || '')).slice(0, 4)
        : []
      return {
        id,
        name,
        builtIn: false,
        swatch,
        settings: cloneSecondhandThemeSettings(pickThemeColors(settings)),
        created_at: t.created_at || null,
      }
    })
    .filter(Boolean)
}

export function listSecondhandMarketThemes(customList = []) {
  return [
    ...SECONDHAND_BUILTIN_THEMES,
    ...normalizeCustomSecondhandThemes(customList),
  ]
}

export function findSecondhandMarketTheme(themeId, customList = []) {
  const id = String(themeId || '')
  if (!id) return null
  return listSecondhandMarketThemes(customList).find((t) => t.id === id) || null
}
