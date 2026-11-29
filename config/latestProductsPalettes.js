/**
 * پالت‌های رنگی ویجت جدیدترین محصولات
 * همان پالت‌های خبر فوری / منو (وارم، پپسی، پپسی دو، …)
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
 * از ۴ رنگ، رنگ‌های کارت/دکمه/سکشن محصولات را می‌سازد
 * @param {[string,string,string,string]} colors
 */
export function buildLatestProductsPaletteSettings(colors) {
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

  const fallbacks = ['#FFFFFF', '#14181F', '#F8FAFC', '#0F172A', soft, accent, primary, deep]

  const surfaceBg = lightTheme
    ? isLight(soft)
      ? soft
      : '#F5F5F7'
    : deep
  const surfaceMode = 'color'

  const cardBg = lightTheme
    ? '#FFFFFF'
    : isLight(soft)
      ? soft
      : '#FFFFFF'
  const titleColor = pickReadable(cardBg, [deep, primary, soft, ...fallbacks])
  const lidColor = pickReadable(cardBg, [primary, accent, deep, ...fallbacks], 3)
  const priceColor = pickReadable(cardBg, [deep, primary, ...fallbacks])
  const priceOld = pickReadable(cardBg, [accent, primary, lidColor, ...fallbacks], 2.5)

  const brand = lightTheme ? primary : isLight(accent) ? primary : accent
  const brandAlt = lightTheme ? accent : primary

  const discountBg = brandAlt || brand
  const discountText = pickReadable(discountBg, ['#FFFFFF', deep, soft, ...fallbacks])

  const btnBg = brand
  const btnText = pickReadable(btnBg, ['#FFFFFF', soft, deep, ...fallbacks])
  const btnBorder = brandAlt || brand

  const headTitle = lightTheme
    ? pickReadable(surfaceBg, [deep, primary, ...fallbacks])
    : pickReadable(surfaceBg, [soft, '#FFFFFF', accent, ...fallbacks])

  const moreLink = lightTheme ? primary : pickReadable(surfaceBg, [accent, soft, '#FFFFFF', ...fallbacks])

  const arrowBg = lightTheme ? '#FFFFFF' : soft && isLight(soft) ? soft : '#FFFFFF'
  const arrowColor = pickReadable(arrowBg, [deep, primary, ...fallbacks])
  const arrowBorder = lightTheme ? '#E5E5EA' : brandAlt

  const hoverFill = lightTheme
    ? soft
    : isLight(soft)
      ? soft
      : '#F5F5F7'

  return {
    surface_mode: surfaceMode,
    surface_bg: surfaceBg,
    surface_span: 'full',
    accent_color: brand,
    ink_color: headTitle,
    hover_fill: hoverFill,
    card_bg: cardBg,
    title_color: titleColor,
    lid_color: lidColor,
    price_color: priceColor,
    price_old_color: priceOld,
    discount_bg: discountBg,
    discount_text: discountText,
    rating_color: brandAlt || brand,
    btn_bg: btnBg,
    btn_text: btnText,
    btn_border: btnBorder,
    like_color: brandAlt || brand,
    head_title_color: headTitle,
    more_link_color: moreLink,
    recycler_arrow_bg: arrowBg,
    recycler_arrow_color: arrowColor,
    recycler_arrow_border: arrowBorder,
  }
}

export function makeLatestProductsPaletteTheme({ id, name, colors }) {
  const palette = colors.map((c) => String(c).toUpperCase())
  return {
    id,
    name,
    builtIn: true,
    swatch: palette.slice(0, 4),
    settings: buildLatestProductsPaletteSettings(palette),
  }
}

/** همان پالت‌های استاندارد خبر فوری / منو */
export const LATEST_PRODUCTS_STANDARD_PALETTES = BREAKING_NEWS_STANDARD_PALETTES

export const LATEST_PRODUCTS_PALETTE_THEMES =
  LATEST_PRODUCTS_STANDARD_PALETTES.map(makeLatestProductsPaletteTheme)
