/**
 * نقش‌ها و لینک‌های پروفایل/منو برای سیستم رزرو غرفه نمایشگاهی
 * الگوی مدرسه: سطوح دسترسی جدا + داشبورد فقط سوپریوزر
 */
import {
  Building2,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  LayoutGrid,
  User,
} from 'lucide-react'

/**
 * @param {object|null} user
 * @returns {'superuser'|'organizer'|'exhibitor'|'none'}
 */
export function resolveFestivalRole(user = null) {
  if (!user) return 'none'
  if (user.is_superuser) return 'superuser'
  if (user.is_staff) return 'organizer'
  return 'exhibitor'
}

export function festivalRoleLabel(roleOrUser = null) {
  const role =
    typeof roleOrUser === 'string'
      ? roleOrUser
      : resolveFestivalRole(roleOrUser)
  switch (role) {
    case 'superuser':
      return 'مدیر کل نمایشگاه'
    case 'organizer':
      return 'برگزارکننده / کارشناس غرفه'
    case 'exhibitor':
      return 'متقاضی / غرفه‌دار'
    default:
      return 'کاربر'
  }
}

export function canFestivalManage(user = null) {
  const role = resolveFestivalRole(user)
  return role === 'superuser' || role === 'organizer'
}

export function canFestivalSeeDashboard(user = null) {
  return resolveFestivalRole(user) === 'superuser'
}

/**
 * لینک‌های کشوی پروفایل نوار بالا — بر اساس نقش
 * داشبورد فقط برای سوپریوزر
 */
export function buildFestivalProfileMenuLinks(user = null) {
  const role = resolveFestivalRole(user)
  const links = [
    {
      href: '/profile',
      icon: User,
      label: 'پروفایل غرفه',
      key: 'hub',
    },
  ]

  if (role === 'superuser') {
    links.push({
      href: '/dashboard',
      icon: LayoutDashboard,
      label: 'داشبورد',
      key: 'dashboard',
    })
  }

  if (role === 'superuser' || role === 'organizer') {
    links.push({
      href: '/profile?tab=manage',
      icon: Building2,
      label: 'مدیریت نمایشگاه',
      key: 'manage',
    })
    links.push({
      href: '/profile?tab=approvals',
      icon: CheckCircle2,
      label: 'تایید رزروها',
      key: 'approvals',
    })
  }

  links.push(
    {
      href: '/profile?tab=reservations',
      icon: ClipboardList,
      label: 'رزروهای من',
      key: 'reservations',
    },
    {
      href: '/profile?tab=map',
      icon: LayoutGrid,
      label: 'نقشه غرفه‌ها',
      key: 'map',
    },
    {
      href: '/festival',
      icon: LayoutGrid,
      label: 'صفحه عمومی غرفه',
      key: 'festival',
    },
  )

  return links
}

/**
 * تب‌های پروفایل غرفه بر اساس نقش
 */
export function buildFestivalProfileTabs(user = null) {
  const role = resolveFestivalRole(user)
  const canManage = role === 'superuser' || role === 'organizer'
  const tabs = [
    { key: 'overview', label: 'نمای کلی', icon: 'layout' },
  ]

  if (canManage) {
    tabs.push({ key: 'manage', label: 'مدیریت', icon: 'building' })
    tabs.push({ key: 'approvals', label: 'تایید رزرو', icon: 'clipboard' })
  }

  tabs.push({ key: 'reservations', label: 'رزروهای من', icon: 'clipboard' })
  tabs.push({ key: 'map', label: 'نقشه', icon: 'pin' })
  tabs.push({ key: 'account', label: 'حساب', icon: 'user' })
  return tabs
}

export function defaultFestivalProfileTab(user = null) {
  const tabs = buildFestivalProfileTabs(user)
  const keys = new Set(tabs.map((t) => t.key))
  if (keys.has('overview')) return 'overview'
  return tabs[0]?.key || 'account'
}

/** کارت‌های نمای کلی پروفایل */
export function buildFestivalOverviewCards(user = null) {
  const role = resolveFestivalRole(user)
  const cards = []

  if (role === 'superuser') {
    cards.push({
      key: 'dash',
      href: '/dashboard',
      title: 'داشبورد',
      desc: 'پنل مدیریت کل سایت — فقط مدیر کل',
      icon: LayoutDashboard,
    })
  }

  if (role === 'superuser' || role === 'organizer') {
    cards.push(
      {
        key: 'manage',
        href: '/profile?tab=manage',
        title: 'مدیریت نمایشگاه',
        desc: 'ساخت نمایشگاه و چیدمان غرفه‌ها',
        icon: Building2,
        tab: 'manage',
      },
      {
        key: 'approvals',
        href: '/profile?tab=approvals',
        title: 'تایید رزروها',
        desc: 'بررسی فیش و تایید / رد رزرو',
        icon: CheckCircle2,
        tab: 'approvals',
      },
    )
  }

  cards.push(
    {
      key: 'reservations',
      href: '/profile?tab=reservations',
      title: 'رزروهای من',
      desc: 'پیگیری وضعیت غرفه‌های رزروشده',
      icon: ClipboardList,
      tab: 'reservations',
    },
    {
      key: 'map',
      href: '/profile?tab=map',
      title: 'نقشه غرفه‌ها',
      desc: 'انتخاب غرفه آزاد و ثبت رزرو',
      icon: LayoutGrid,
      tab: 'map',
    },
    {
      key: 'public',
      href: '/festival',
      title: 'صفحه عمومی',
      desc: 'نمای عمومی ماتریس غرفه‌ها',
      icon: LayoutGrid,
    },
  )

  return cards
}

/**
 * فیلتر آیتم‌های فهرست منوی سفارشی (festival_menu و …)
 * داشبورد فقط سوپریوزر؛ لینک‌های مدیریت فقط برگزارکننده/سوپر
 */
export function filterFestivalMenuListItems(items = [], user = null) {
  const role = resolveFestivalRole(user)
  const canManage = role === 'superuser' || role === 'organizer'
  const canDash = role === 'superuser'

  return (items || []).filter((item) => {
    const href = String(item?.href || '')
      .split('#')[0]
      .trim()
    const path = href.split('?')[0] || ''
    const qs = href.includes('?') ? href.slice(href.indexOf('?') + 1) : ''
    const tab = new URLSearchParams(qs).get('tab')

    if (path === '/dashboard') return canDash
    if (path === '/festival-manage') return canManage
    if (path === '/profile' && (tab === 'manage' || tab === 'approvals')) {
      return canManage
    }
    return true
  })
}
