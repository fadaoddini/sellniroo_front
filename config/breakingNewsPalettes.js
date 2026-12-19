/**
 * پالت‌های رنگی استاندارد ویجت خبر فوری
 * نوار + دراور همبرگر + دراپ‌داون/شیت پروفایل با کنتراست خوانا
 */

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

/** بهترین رنگ خوانا روی پس‌زمینه از بین کاندیدها */
function pickReadable(bg, candidates, minRatio = 4.2) {
  const list = (candidates || []).filter(Boolean)
  const darkBg = !isLight(bg)
  let best = null
  let bestRatio = 0
  // روی پس‌زمینه تیره/اشباع (مثل قرمز پپسی) متن روشن را ترجیح بده
  // حتی اگر مشکی کمی کنتراست عددی بالاتری داشته باشد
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

/** لایهٔ مشترک چیدمان — فقط رنگ‌ها فرق می‌کنند */
const BASE_VIEWPORT = {
  blur: 0,
  height: 40,
  shadow: false,
  sticky: true,
  nav_gap: 6,
  sheet_ms: 350,
  font_size: 13,
  show_cart: true,
  show_date: true,
  show_lang: false,
  underline: false,
  bar_radius: 0,
  guest_href: '/login',
  guest_icon: 'LogIn',
  margin_top: 0,
  guest_label: 'ورود',
  link_radius: 6,
  margin_left: 0,
  padding_top: 8,
  show_ticker: true,
  avatar_shape: 'circle',
  border_width: 0,
  drawer_width: 280,
  margin_right: 0,
  padding_left: 12,
  profile_mode: 'avatar',
  bar_radius_bl: 0,
  bar_radius_br: 0,
  bar_radius_tl: 0,
  bar_radius_tr: 0,
  guest_visible: true,
  margin_bottom: 0,
  padding_right: 12,
  sticky_offset: 0,
  bar_full_bleed: true,
  date_font_size: 11,
  padding_bottom: 8,
  show_hamburger: true,
  show_menu_icons: true,
  show_menu_items: true,
  color_profile_bg: 'transparent',
  date_font_weight: 400,
  avatar_border_width: 2,
  cart_icon: 'ShoppingCart',
  cart_show_empty: true,
  cart_show_badge: true,
  cart_place: 'before_profile',
  cart_icon_size: 16,
  cart_btn_size: 32,
  cart_btn_radius: 8,
  cart_badge_size: 16,
  show_search: false,
  show_resume_cta: false,
  show_company_cta: false,
}

/**
 * از ۴ رنگ، تنظیمات استاندارد دسکتاپ/موبایل می‌سازد
 * نوار، دراور همبرگر و منوی پروفایل همگی با کنتراست ایده‌آل
 * @param {[string,string,string,string]} colors
 */
export function buildBreakingNewsPaletteSettings(colors) {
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

  /* —— نوار —— */
  const barBg = lightTheme ? soft : deep
  const barText = pickReadable(barBg, [soft, deep, accent, primary, ...fallbacks])
  const barMuted = pickReadable(barBg, [accent, primary, soft, deep, ...fallbacks], 3)
  const btnBg = lightTheme ? primary : accent
  const btnText = pickReadable(btnBg, [deep, soft, '#FFFFFF', '#14181F'])

  /* —— سطح مشترک دراور + پروفایل —— */
  // تم روشن: رنگ روشن پالت اگر کنتراست با متن کافی باشد، وگرنه سفید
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
    /* نوار */
    color_bg: barBg,
    color_text: barText,
    color_accent: accent,
    color_border: 'transparent',
    color_date: barMuted,
    color_link: barMuted,
    color_btn_bg: btnBg,
    color_btn_text: btnText,
    color_profile_text: barText,
    color_avatar_border: accent,

    /* همبرگر + لینک‌های سطح */
    color_drawer_bg: surfaceBg,
    color_menu_icon: surfaceIcon,
    color_menu_hover_bg: surfaceHoverBg,
    color_menu_hover_text: surfaceHoverText,

    /* سبد روی نوار */
    color_cart_icon: barText,
    color_cart_bg: 'transparent',
    color_cart_border: 'transparent',
    color_cart_hover_bg: surfaceHoverBg,
    color_cart_hover_icon: surfaceHoverText,
    color_cart_badge_bg: btnBg,
    color_cart_badge_text: btnText,
    color_cart_badge_border: 'transparent',

    /* دراپ‌داون / شیت پروفایل — همان سطح دراور */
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
    padding_left: 10,
    padding_right: 10,
    show_date: false,
  }

  return { desktop, mobile }
}

export function makeBreakingNewsPaletteTheme({ id, name, colors }) {
  const palette = colors.map((c) => String(c).toUpperCase())
  return {
    id,
    name,
    builtIn: true,
    swatch: palette.slice(0, 4),
    settings: buildBreakingNewsPaletteSettings(palette),
  }
}

/** پالت‌های استاندارد درخواستی */
export const BREAKING_NEWS_STANDARD_PALETTES = [
  {
    id: 'palette_warm',
    name: 'وارم',
    colors: ['#5E0006', '#9B0F06', '#D53E0F', '#EED9B9'],
  },
  {
    id: 'palette_blue',
    name: 'آبی',
    colors: ['#1B365D', '#005A9C', '#60C1E5', '#A0E0EF'],
  },
  {
    id: 'palette_ruby_green',
    name: 'سبز یاقوتی',
    colors: ['#1E3B2F', '#7F8C6A', '#C8B48A', '#F5F0E6'],
  },
  {
    id: 'palette_blue_special',
    name: 'آبی ویژه',
    colors: ['#0B132B', '#1C2541', '#3A506B', '#5BC0BE'],
  },
  {
    id: 'palette_cream',
    name: 'کرم',
    colors: ['#F9E6A8', '#F2A900', '#CC6F00', '#4D2A00'],
  },
  {
    id: 'palette_persepolis',
    name: 'پرسپولیس',
    colors: ['#280905', '#740A03', '#C3110C', '#E6501B'],
  },
  {
    id: 'palette_blue_light',
    name: 'آبی روشن',
    colors: ['#F9F7F7', '#DBE2EF', '#3F72AF', '#112D4E'],
  },
  {
    id: 'palette_pink',
    name: 'صورتی',
    colors: ['#FFC7C7', '#FFE2E2', '#F6F6F6', '#8785A2'],
  },
  {
    id: 'palette_pepsi',
    name: 'طرح پپسی',
    colors: ['#ED1A38', '#005992', '#FFFFFF', '#000000'],
  },
  {
    id: 'palette_pepsi_2',
    name: 'طرح پپسی دو',
    colors: ['#005992', '#ED1A38', '#FFFFFF', '#000000'],
  },
]

export const BREAKING_NEWS_PALETTE_THEMES = BREAKING_NEWS_STANDARD_PALETTES.map(
  makeBreakingNewsPaletteTheme,
)
