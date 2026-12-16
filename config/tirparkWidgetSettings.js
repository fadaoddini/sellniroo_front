// config/tirparkWidgetSettings.js — تنظیمات ویجت صف تیرپارک

export const TIRPARK_WIDGET_TYPES = new Set([
  'tirpark_cta',
  'tirpark_stats',
  'tirpark_queue',
  'tirpark_page',
])

export function isTirparkWidgetType(type) {
  return TIRPARK_WIDGET_TYPES.has(String(type || ''))
}

export const DEFAULT_TIRPARK_CTA_SETTINGS = {
  show_on_mobile: true,
  show_on_desktop: true,
  section_full: false,
  title: 'صف پارکینگ تیرپارک',
  subtitle: 'مشاهده آمار صف و مدیریت همگام‌سازی',
  primary_label: 'مشاهده صف',
  secondary_label: 'مدیریت تیرپارک',
  primary_href: '/tirpark',
  secondary_href: '/tirpark-manage',
  show_secondary: true,
  bg: '#b45309',
  text_color: '#fff7ed',
  muted_color: 'rgba(255, 247, 237, 0.9)',
  btn_bg: '#fff7ed',
  btn_text: '#9a3412',
}

export const DEFAULT_TIRPARK_STATS_SETTINGS = {
  show_on_mobile: true,
  show_on_desktop: true,
  section_full: false,
  title: 'آمار صف تیرپارک',
  subtitle: '',
  show_queue: true,
  show_today: true,
  show_overdue: true,
  show_exits: false,
  link_href: '/tirpark-manage',
  link_label: 'پنل مدیریت',
}

export const DEFAULT_TIRPARK_QUEUE_SETTINGS = {
  show_on_mobile: true,
  show_on_desktop: true,
  section_full: false,
  title: 'کامیون‌های در صف',
  subtitle: 'لیست به‌روز صف پارکینگ',
  per_page: 15,
  show_driver: true,
  show_load: true,
  show_procedure: true,
  show_wait: true,
  show_manage_link: true,
  manage_href: '/tirpark-manage',
}

export function normalizeTirparkCtaSettings(raw = {}) {
  const d = DEFAULT_TIRPARK_CTA_SETTINGS
  const r = raw && typeof raw === 'object' ? raw : {}
  return {
    show_on_mobile: r.show_on_mobile === undefined ? d.show_on_mobile : !!r.show_on_mobile,
    show_on_desktop: r.show_on_desktop === undefined ? d.show_on_desktop : !!r.show_on_desktop,
    section_full: !!r.section_full,
    title: r.title != null ? String(r.title) : d.title,
    subtitle: r.subtitle != null ? String(r.subtitle) : d.subtitle,
    primary_label: r.primary_label != null ? String(r.primary_label) : d.primary_label,
    secondary_label: r.secondary_label != null ? String(r.secondary_label) : d.secondary_label,
    primary_href: r.primary_href != null ? String(r.primary_href) : d.primary_href,
    secondary_href: r.secondary_href != null ? String(r.secondary_href) : d.secondary_href,
    show_secondary: r.show_secondary === undefined ? d.show_secondary : !!r.show_secondary,
    bg: r.bg || d.bg,
    text_color: r.text_color || d.text_color,
    muted_color: r.muted_color || d.muted_color,
    btn_bg: r.btn_bg || d.btn_bg,
    btn_text: r.btn_text || d.btn_text,
  }
}

export function normalizeTirparkStatsSettings(raw = {}) {
  const d = DEFAULT_TIRPARK_STATS_SETTINGS
  const r = raw && typeof raw === 'object' ? raw : {}
  return {
    show_on_mobile: r.show_on_mobile === undefined ? d.show_on_mobile : !!r.show_on_mobile,
    show_on_desktop: r.show_on_desktop === undefined ? d.show_on_desktop : !!r.show_on_desktop,
    section_full: !!r.section_full,
    title: r.title != null ? String(r.title) : d.title,
    subtitle: r.subtitle != null ? String(r.subtitle) : d.subtitle,
    show_queue: r.show_queue === undefined ? d.show_queue : !!r.show_queue,
    show_today: r.show_today === undefined ? d.show_today : !!r.show_today,
    show_overdue: r.show_overdue === undefined ? d.show_overdue : !!r.show_overdue,
    show_exits: r.show_exits === undefined ? d.show_exits : !!r.show_exits,
    link_href: r.link_href != null ? String(r.link_href) : d.link_href,
    link_label: r.link_label != null ? String(r.link_label) : d.link_label,
  }
}

export function normalizeTirparkQueueSettings(raw = {}) {
  const d = DEFAULT_TIRPARK_QUEUE_SETTINGS
  const r = raw && typeof raw === 'object' ? raw : {}
  const per = Number(r.per_page)
  return {
    show_on_mobile: r.show_on_mobile === undefined ? d.show_on_mobile : !!r.show_on_mobile,
    show_on_desktop: r.show_on_desktop === undefined ? d.show_on_desktop : !!r.show_on_desktop,
    section_full: !!r.section_full,
    title: r.title != null ? String(r.title) : d.title,
    subtitle: r.subtitle != null ? String(r.subtitle) : d.subtitle,
    per_page: Number.isFinite(per) && per > 0 ? Math.min(50, Math.floor(per)) : d.per_page,
    show_driver: r.show_driver === undefined ? d.show_driver : !!r.show_driver,
    show_load: r.show_load === undefined ? d.show_load : !!r.show_load,
    show_procedure: r.show_procedure === undefined ? d.show_procedure : !!r.show_procedure,
    show_wait: r.show_wait === undefined ? d.show_wait : !!r.show_wait,
    show_manage_link: r.show_manage_link === undefined ? d.show_manage_link : !!r.show_manage_link,
    manage_href: r.manage_href != null ? String(r.manage_href) : d.manage_href,
  }
}

export function getTirparkWidgetDefaults(type) {
  if (type === 'tirpark_cta') return { ...DEFAULT_TIRPARK_CTA_SETTINGS }
  if (type === 'tirpark_stats') return { ...DEFAULT_TIRPARK_STATS_SETTINGS }
  if (type === 'tirpark_queue') return { ...DEFAULT_TIRPARK_QUEUE_SETTINGS }
  return {}
}
