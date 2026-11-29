/**
 * تم‌های ویجت جدیدترین محصولات — پالت‌های مشترک با خبر فوری / منو + سفارشی
 */
import { LATEST_PRODUCTS_PALETTE_THEMES } from './latestProductsPalettes'

/** کلیدهایی که تم رنگ روی ویجت اعمال می‌کند */
export const LATEST_PRODUCTS_THEME_KEYS = [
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
  'price_old_color',
  'discount_bg',
  'discount_text',
  'rating_color',
  'btn_bg',
  'btn_text',
  'btn_border',
  'like_color',
  'head_title_color',
  'more_link_color',
  'recycler_arrow_bg',
  'recycler_arrow_color',
  'recycler_arrow_border',
]

export const LATEST_PRODUCTS_BUILTIN_THEMES = [...LATEST_PRODUCTS_PALETTE_THEMES]

export function cloneLatestProductsThemeSettings(settings) {
  try {
    return JSON.parse(JSON.stringify(settings || {}))
  } catch {
    return settings && typeof settings === 'object' ? { ...settings } : {}
  }
}

function pickThemeColors(src = {}) {
  const out = {}
  LATEST_PRODUCTS_THEME_KEYS.forEach((k) => {
    if (src[k] !== undefined && src[k] !== null) out[k] = src[k]
  })
  return out
}

/** اعمال تم رنگ — چیدمان / عنوان / اسکلتون حفظ می‌شود */
export function applyLatestProductsTheme(currentSettings, theme) {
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

export function snapshotLatestProductsAsTheme(settings, { id, name } = {}) {
  const raw = settings && typeof settings === 'object' ? settings : {}
  const colors = pickThemeColors(raw)
  return {
    id: id || `latest_custom_${Date.now().toString(36)}`,
    name: String(name || 'تم محصولات').trim() || 'تم محصولات',
    builtIn: false,
    swatch: [
      colors.surface_bg || colors.card_bg || '#333333',
      colors.accent_color || colors.btn_bg || '#888888',
      colors.btn_bg || colors.discount_bg || '#888888',
      colors.title_color || colors.head_title_color || '#ffffff',
    ],
    settings: colors,
    created_at: new Date().toISOString(),
  }
}

export function normalizeCustomLatestProductsThemes(raw) {
  const list = Array.isArray(raw)
    ? raw
    : raw?.latest_products && Array.isArray(raw.latest_products)
      ? raw.latest_products
      : []
  return list
    .map((t, i) => {
      if (!t || typeof t !== 'object') return null
      const id = String(t.id || `latest_custom_${i}`).trim()
      const name = String(t.name || 'تم محصولات').trim() || 'تم محصولات'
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
        settings: cloneLatestProductsThemeSettings(pickThemeColors(settings)),
        created_at: t.created_at || null,
      }
    })
    .filter(Boolean)
}

export function listLatestProductsThemes(customList = []) {
  return [
    ...LATEST_PRODUCTS_BUILTIN_THEMES,
    ...normalizeCustomLatestProductsThemes(customList),
  ]
}

export function findLatestProductsTheme(themeId, customList = []) {
  const id = String(themeId || '')
  if (!id) return null
  return listLatestProductsThemes(customList).find((t) => t.id === id) || null
}
