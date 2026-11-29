/**
 * پالت‌های استاندارد ویجت منو — همان پالت‌های خبر فوری
 * نوار + کشوی همبرگر + پروفایل با کنتراست خوانا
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

function mixHint(bg, lightTheme) {
  return lightTheme ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.14)'
}

const BASE_VIEWPORT = {
  sticky: true,
  sticky_offset: 0,
  height: 56,
  full_bleed: true,
  blur: 0,
  shadow: false,
  border_width: 0,
  radius: 0,
  radius_tl: 0,
  radius_tr: 0,
  radius_br: 0,
  radius_bl: 0,
  show_logo: true,
  logo_height: 36,
  show_nav: true,
  show_icons: true,
  show_labels: true,
  nav_align: 'end',
  nav_gap: 6,
  link_radius: 8,
  font_size: 13,
  underline: false,
  show_cta: false,
  mobile_mode: 'drawer',
  drawer_width: 300,
  padding_top: 0,
  padding_right: 16,
  padding_bottom: 0,
  padding_left: 16,
  margin_top: 0,
  margin_right: 0,
  margin_bottom: 0,
  margin_left: 0,
}

/**
 * @param {[string,string,string,string]} colors
 */
export function buildSiteMenuPaletteSettings(colors) {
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

  const fallbacks = [
    '#FFFFFF',
    '#14181F',
    '#F8FAFC',
    '#0F172A',
    soft,
    accent,
    primary,
    deep,
  ]

  const barBg = lightTheme ? soft : deep
  const barText = pickReadable(barBg, [soft, deep, accent, primary, ...fallbacks])
  const barMuted = pickReadable(
    barBg,
    [accent, primary, soft, deep, ...fallbacks],
    3,
  )
  const btnBg = lightTheme ? primary : accent
  const btnText = pickReadable(btnBg, [deep, soft, '#FFFFFF', '#14181F'])

  const surfaceBg = lightTheme
    ? isLight(soft) && contrastRatio(deep, soft) >= 4.5
      ? soft
      : '#FFFFFF'
    : deep
  const surfaceText = pickReadable(surfaceBg, [
    deep,
    primary,
    soft,
    accent,
    ...fallbacks,
  ])
  const surfaceMuted = pickReadable(
    surfaceBg,
    [primary, accent, deep, soft, ...fallbacks],
    3,
  )
  const surfaceHoverBg = lightTheme ? accent : primary
  const surfaceHoverText = pickReadable(surfaceHoverBg, [
    deep,
    soft,
    surfaceText,
    ...fallbacks,
  ])
  const surfaceIcon = pickReadable(
    surfaceBg,
    [primary, accent, surfaceMuted, surfaceText, ...fallbacks],
    3,
  )
  const surfaceBorder = mixHint(surfaceBg, isLight(surfaceBg))
  const surfaceDivider = mixHint(surfaceBg, isLight(surfaceBg))

  const colorsMap = {
    color_bg: barBg,
    color_text: barText,
    color_icon: barMuted,
    color_hover: barText,
    color_accent: accent,
    color_border: 'transparent',
    color_cta_bg: btnBg,
    color_cta_text: btnText,
    color_hamburger: barText,
    color_drawer_bg: surfaceBg,
    color_drawer_text: surfaceText,
    color_drawer_icon: surfaceIcon,
    color_drawer_hover_bg: surfaceHoverBg,
    color_drawer_hover_text: surfaceHoverText,
  }

  const rootColors = {
    color_date: barMuted,
    color_profile_bg: 'transparent',
    color_profile_text: barText,
    color_avatar_border: accent,
    color_btn_bg: btnBg,
    color_btn_text: btnText,
    color_profile_menu_bg: surfaceBg,
    color_profile_menu_border: surfaceBorder,
    color_profile_menu_text: surfaceText,
    color_profile_menu_muted: surfaceMuted,
    color_profile_menu_icon: surfaceIcon,
    color_profile_menu_hover_bg: surfaceHoverBg,
    color_profile_menu_hover_text: surfaceHoverText,
    color_profile_menu_divider: surfaceDivider,
  }

  const desktop = {
    ...BASE_VIEWPORT,
    ...colorsMap,
    shadow: lightTheme,
  }
  const mobile = {
    ...desktop,
    height: 52,
    padding_left: 12,
    padding_right: 12,
    logo_height: 32,
    show_labels: true,
    mobile_mode: 'drawer',
  }

  return {
    ...rootColors,
    show_date: true,
    date_font_size: 11,
    date_font_weight: 400,
    profile_mode: 'avatar',
    avatar_shape: 'circle',
    guest_visible: true,
    desktop,
    mobile,
  }
}

export function makeSiteMenuPaletteTheme({ id, name, colors }) {
  const palette = colors.map((c) => String(c).toUpperCase())
  return {
    id,
    name,
    builtIn: true,
    swatch: palette.slice(0, 4),
    settings: buildSiteMenuPaletteSettings(palette),
  }
}

export const SITE_MENU_STANDARD_PALETTES = BREAKING_NEWS_STANDARD_PALETTES

export const SITE_MENU_PALETTE_THEMES = SITE_MENU_STANDARD_PALETTES.map(
  makeSiteMenuPaletteTheme,
)
