/**
 * تم‌های ویجت ماتریس غرفه‌ها — همان پالت‌های خبر فوری / منو / محصولات
 */
import { BREAKING_NEWS_STANDARD_PALETTES } from './breakingNewsPalettes'
import { buildLatestProductsPaletteSettings } from './latestProductsPalettes'

export const FESTIVAL_MATRIX_THEME_KEYS = [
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
  'subtitle_color',
  'eyebrow_color',
  'more_link_color',
  'card_title_color',
  'card_desc_color',
  'card_meta_color',
  'badge_bg',
  'badge_text',
  'cta_bg',
  'cta_text',
  'countdown_bg',
  'countdown_text',
  'occ_taken_color',
  'occ_remain_color',
  'recycler_arrow_bg',
  'recycler_arrow_color',
  'recycler_arrow_border',
]

function toFestivalMatrixThemeSettings(paletteColors) {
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
    subtitle_color: base.lid_color || base.muted_color || '#5c6b52',
    eyebrow_color: base.accent_color || base.more_link_color,
    more_link_color: base.more_link_color || base.accent_color,
    card_title_color: base.title_color || base.ink_color,
    card_desc_color: base.lid_color || '#5c6b52',
    card_meta_color: base.lid_color || '#5c6b52',
    badge_bg: base.hover_fill || base.discount_bg,
    badge_text: base.accent_color || base.title_color,
    cta_bg: base.btn_bg || base.accent_color,
    cta_text: base.btn_text || '#ffffff',
    countdown_bg: base.hover_fill || '#f3f6f0',
    countdown_text: base.title_color || base.ink_color || '#1a2e14',
    occ_taken_color: base.accent_color || base.btn_bg || '#2c481e',
    occ_remain_color: base.hover_fill || '#c5d4b8',
    recycler_arrow_bg: base.recycler_arrow_bg || '#ffffff',
    recycler_arrow_color: base.recycler_arrow_color || '#3f3f3f',
    recycler_arrow_border: base.recycler_arrow_border || '#dbdbdb',
  }
}

export function makeFestivalMatrixPaletteTheme({ id, name, colors }) {
  const palette = colors.map((c) => String(c).toUpperCase())
  return {
    id,
    name,
    builtIn: true,
    swatch: palette.slice(0, 4),
    settings: toFestivalMatrixThemeSettings(palette),
  }
}

export const FESTIVAL_MATRIX_PALETTE_THEMES = BREAKING_NEWS_STANDARD_PALETTES.map(
  makeFestivalMatrixPaletteTheme,
)

export const FESTIVAL_MATRIX_BUILTIN_THEMES = [...FESTIVAL_MATRIX_PALETTE_THEMES]

export function cloneFestivalMatrixThemeSettings(settings) {
  try {
    return JSON.parse(JSON.stringify(settings || {}))
  } catch {
    return settings && typeof settings === 'object' ? { ...settings } : {}
  }
}

function pickThemeColors(src = {}) {
  const out = {}
  FESTIVAL_MATRIX_THEME_KEYS.forEach((k) => {
    if (src[k] !== undefined && src[k] !== null) out[k] = src[k]
  })
  return out
}

/** اعمال تم رنگ — چیدمان / عنوان / تصویر حفظ می‌شود */
export function applyFestivalMatrixTheme(currentSettings, theme) {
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

export function snapshotFestivalMatrixAsTheme(settings, { id, name } = {}) {
  const raw = settings && typeof settings === 'object' ? settings : {}
  const colors = pickThemeColors(raw)
  return {
    id: id || `festival_matrix_custom_${Date.now().toString(36)}`,
    name: String(name || 'تم ماتریس غرفه').trim() || 'تم ماتریس غرفه',
    builtIn: false,
    swatch: [
      colors.surface_bg || colors.card_bg || '#333333',
      colors.accent_color || colors.cta_bg || '#888888',
      colors.cta_bg || colors.badge_bg || '#888888',
      colors.head_title_color || colors.ink_color || '#ffffff',
    ],
    settings: colors,
    created_at: new Date().toISOString(),
  }
}

export function normalizeCustomFestivalMatrixThemes(raw) {
  const list = Array.isArray(raw)
    ? raw
    : raw?.festival_matrix && Array.isArray(raw.festival_matrix)
      ? raw.festival_matrix
      : []
  return list
    .map((t, i) => {
      if (!t || typeof t !== 'object') return null
      const id = String(t.id || `festival_matrix_custom_${i}`).trim()
      const name =
        String(t.name || 'تم ماتریس غرفه').trim() || 'تم ماتریس غرفه'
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
        settings: cloneFestivalMatrixThemeSettings(pickThemeColors(settings)),
        created_at: t.created_at || null,
      }
    })
    .filter(Boolean)
}

export function listFestivalMatrixThemes(customList = []) {
  return [
    ...FESTIVAL_MATRIX_BUILTIN_THEMES,
    ...normalizeCustomFestivalMatrixThemes(customList),
  ]
}

export function findFestivalMatrixTheme(themeId, customList = []) {
  const id = String(themeId || '')
  if (!id) return null
  return listFestivalMatrixThemes(customList).find((t) => t.id === id) || null
}
