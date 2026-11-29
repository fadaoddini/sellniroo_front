/**
 * تم‌های ویجت تماس و درخواست — پالت‌های مشترک + تم سایت + سفارشی
 */
import { CTA_PALETTE_THEMES, CTA_SITE_THEME } from './ctaPalettes'

export const CTA_THEME_KEYS = [
  'use_site_theme',
  'bg_from',
  'bg_to',
  'bg_accent',
  'text_color',
  'muted_color',
  'title_color',
  'accent_color',
  'accent_deep',
  'card_from',
  'card_to',
  'card_border',
  'input_bg',
  'input_border',
  'button_from',
  'button_to',
  'button_text',
  'channel_bg',
  'title_font',
  'body_font',
  'form_font',
]

export const CTA_BUILTIN_THEMES = [CTA_SITE_THEME, ...CTA_PALETTE_THEMES]

export function cloneCtaThemeSettings(settings) {
  try {
    return JSON.parse(JSON.stringify(settings || {}))
  } catch {
    return settings && typeof settings === 'object' ? { ...settings } : {}
  }
}

function pickThemeColors(src = {}) {
  const out = {}
  CTA_THEME_KEYS.forEach((k) => {
    if (src[k] !== undefined && src[k] !== null) out[k] = src[k]
  })
  return out
}

/** اعمال تم رنگ — چیدمان / محتوا حفظ می‌شود */
export function applyCtaTheme(currentSettings, theme) {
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

export function snapshotCtaAsTheme(settings, { id, name } = {}) {
  const raw = settings && typeof settings === 'object' ? settings : {}
  const colors = pickThemeColors(raw)
  return {
    id: id || `cta_custom_${Date.now().toString(36)}`,
    name: String(name || 'تم تماس').trim() || 'تم تماس',
    builtIn: false,
    swatch: [
      colors.bg_from || '#2A1A0E',
      colors.accent_color || colors.button_from || '#F4AE52',
      colors.button_from || '#D4621A',
      colors.card_from || colors.text_color || '#FEF3E2',
    ],
    settings: colors,
    created_at: new Date().toISOString(),
  }
}

export function normalizeCustomCtaThemes(raw) {
  const list = Array.isArray(raw)
    ? raw
    : raw?.cta_contact && Array.isArray(raw.cta_contact)
      ? raw.cta_contact
      : []
  return list
    .map((t, i) => {
      if (!t || typeof t !== 'object') return null
      const id = String(t.id || `cta_custom_${i}`).trim()
      const name = String(t.name || 'تم تماس').trim() || 'تم تماس'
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
        settings: cloneCtaThemeSettings(pickThemeColors(settings)),
        created_at: t.created_at || null,
      }
    })
    .filter(Boolean)
}

export function listCtaThemes(customList = []) {
  return [...CTA_BUILTIN_THEMES, ...normalizeCustomCtaThemes(customList)]
}

export function findCtaTheme(themeId, customList = []) {
  const id = String(themeId || '')
  if (!id) return null
  return listCtaThemes(customList).find((t) => t.id === id) || null
}
