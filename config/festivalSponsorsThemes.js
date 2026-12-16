/**
 * تم‌های ویجت حامیان نمایشگاه
 */
import { BREAKING_NEWS_STANDARD_PALETTES } from './breakingNewsPalettes'
import { buildLatestProductsPaletteSettings } from './latestProductsPalettes'

export const FESTIVAL_SPONSORS_THEME_KEYS = [
  'surface_mode',
  'surface_bg',
  'surface_span',
  'accent_color',
  'ink_color',
  'muted_color',
  'hover_fill',
  'card_bg',
  'card_border',
  'head_title_color',
  'more_link_color',
  'contact_color',
  'logo_bg',
  'recycler_arrow_bg',
  'recycler_arrow_color',
  'recycler_arrow_border',
]

function toFestivalSponsorsThemeSettings(paletteColors) {
  const base = buildLatestProductsPaletteSettings(paletteColors)
  return {
    surface_mode: base.surface_mode,
    surface_bg: base.surface_bg,
    surface_span: base.surface_span || 'full',
    accent_color: base.accent_color,
    ink_color: base.ink_color || base.title_color,
    muted_color: base.lid_color || '#5c6658',
    hover_fill: base.hover_fill,
    card_bg: base.card_bg,
    card_border: base.btn_border
      ? `${base.btn_border}33`
      : 'rgba(44, 72, 30, 0.12)',
    head_title_color: base.head_title_color,
    more_link_color: base.more_link_color || base.accent_color,
    contact_color: base.accent_color || base.more_link_color,
    logo_bg: '#FFFFFF',
    recycler_arrow_bg: base.recycler_arrow_bg || '#ffffff',
    recycler_arrow_color: base.recycler_arrow_color || '#3f3f3f',
    recycler_arrow_border: base.recycler_arrow_border || '#dbdbdb',
  }
}

export function makeFestivalSponsorsPaletteTheme({ id, name, colors }) {
  const palette = colors.map((c) => String(c).toUpperCase())
  return {
    id,
    name,
    builtIn: true,
    swatch: palette.slice(0, 4),
    settings: toFestivalSponsorsThemeSettings(palette),
  }
}

export const FESTIVAL_SPONSORS_BUILTIN_THEMES =
  BREAKING_NEWS_STANDARD_PALETTES.map(makeFestivalSponsorsPaletteTheme)

export function cloneFestivalSponsorsThemeSettings(settings) {
  try {
    return JSON.parse(JSON.stringify(settings || {}))
  } catch {
    return settings && typeof settings === 'object' ? { ...settings } : {}
  }
}

function pickThemeColors(src = {}) {
  const out = {}
  FESTIVAL_SPONSORS_THEME_KEYS.forEach((k) => {
    if (src[k] !== undefined && src[k] !== null) out[k] = src[k]
  })
  return out
}

export function applyFestivalSponsorsTheme(currentSettings, theme) {
  const cur =
    currentSettings && typeof currentSettings === 'object'
      ? { ...currentSettings }
      : {}
  return {
    ...cur,
    ...pickThemeColors(theme?.settings || {}),
    theme_id: theme?.id || '',
  }
}

export function snapshotFestivalSponsorsAsTheme(settings, { id, name } = {}) {
  const colors = pickThemeColors(
    settings && typeof settings === 'object' ? settings : {},
  )
  return {
    id: id || `festival_sponsors_custom_${Date.now().toString(36)}`,
    name: String(name || 'تم حامیان').trim() || 'تم حامیان',
    builtIn: false,
    swatch: [
      colors.surface_bg || colors.card_bg || '#333333',
      colors.accent_color || '#888888',
      colors.logo_bg || colors.hover_fill || '#888888',
      colors.head_title_color || colors.ink_color || '#ffffff',
    ],
    settings: colors,
    created_at: new Date().toISOString(),
  }
}

export function normalizeCustomFestivalSponsorsThemes(raw) {
  const list = Array.isArray(raw)
    ? raw
    : raw?.festival_sponsors && Array.isArray(raw.festival_sponsors)
      ? raw.festival_sponsors
      : []
  return list
    .map((t, i) => {
      if (!t || typeof t !== 'object') return null
      const id = String(t.id || `festival_sponsors_custom_${i}`).trim()
      const name = String(t.name || 'تم حامیان').trim() || 'تم حامیان'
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
        settings: cloneFestivalSponsorsThemeSettings(pickThemeColors(settings)),
        created_at: t.created_at || null,
      }
    })
    .filter(Boolean)
}

export function listFestivalSponsorsThemes(customList = []) {
  return [
    ...FESTIVAL_SPONSORS_BUILTIN_THEMES,
    ...normalizeCustomFestivalSponsorsThemes(customList),
  ]
}
