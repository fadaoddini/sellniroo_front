'use client'

/**
 * هاب پروفایل رزرو غرفه — هم‌سبک SchoolProfileHub
 * تب‌ها و دسترسی بر اساس نقش: superuser / organizer / exhibitor
 */
import { useCallback, useEffect, useMemo, useState, Suspense, lazy } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import axios from 'axios'
import moment from 'moment-jalaali'
import {
  BadgeCheck,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LayoutGrid,
  Loader2,
  Mail,
  Phone,
  Shield,
  User,
} from 'lucide-react'
import Config from '@/config/config'
import { useAuth } from '@/contexts/AuthContext'
import {
  buildFestivalOverviewCards,
  buildFestivalProfileTabs,
  canFestivalManage,
  canFestivalSeeDashboard,
  defaultFestivalProfileTab,
  festivalRoleLabel,
  resolveFestivalRole,
} from '@/components/Festival/festivalRoleNav'
import ProfileHeader from './ProfileHeader'
import ProfileTabs from './ProfileTabs'
import FestivalReservationsPanel from './FestivalReservationsPanel'
import FestivalBrowsePanel from './FestivalBrowsePanel'
import FestivalApprovalsPanel from './FestivalApprovalsPanel'
import styles from '../styles/ProfilePage.module.css'
import domainStyles from '../styles/DomainProfilePage.module.css'
import hubStyles from '../styles/FestivalProfileHub.module.css'

const FestivalManagePanel = lazy(() =>
  import('@/modules/festival/FestivalManagePanel'),
)

function PanelFallback() {
  return (
    <div className={styles.panelFallback} role="status">
      <Loader2 className={styles.spinner} size={22} />
    </div>
  )
}

function RoleBadge({ role }) {
  return (
    <div className={hubStyles.roleBadge}>
      <span>{festivalRoleLabel(role)}</span>
    </div>
  )
}

function accountRow(icon, label, value, opts = {}) {
  const { dir, href } = opts
  return (
    <li>
      <span className={hubStyles.accountLabel}>
        {icon}
        {label}
      </span>
      {href && value && value !== '—' ? (
        <Link href={href} className={hubStyles.accountLink} dir={dir || undefined}>
          {value}
          <ExternalLink size={12} aria-hidden />
        </Link>
      ) : (
        <strong dir={dir || undefined}>{value || '—'}</strong>
      )}
    </li>
  )
}

function AccountPanel({ user, role, stats }) {
  const fullName =
    [user?.first_name, user?.last_name].filter(Boolean).join(' ') || '—'
  const joined = user?.date_joined
    ? moment(user.date_joined).format('jYYYY/jMM/jDD')
    : '—'
  const canManage = canFestivalManage(user)
  const canDash = canFestivalSeeDashboard(user)
  const accessItems = [
    { ok: true, label: 'رزروهای من' },
    { ok: true, label: 'نقشه غرفه‌ها' },
    { ok: canManage, label: 'مدیریت نمایشگاه' },
    { ok: canManage, label: 'تایید رزروها' },
    { ok: canDash, label: 'داشبورد سایت' },
  ]

  return (
    <section className={hubStyles.accountGrid} aria-label="اطلاعات حساب">
      <article className={hubStyles.accountCol}>
        <header className={hubStyles.accountColHead}>
          <User size={16} aria-hidden />
          <h3>حساب کاربری</h3>
        </header>
        <ul className={hubStyles.accountList}>
          {accountRow(null, 'نام و نام خانوادگی', fullName)}
          {accountRow(<Phone size={13} aria-hidden />, 'موبایل', user?.mobile || '—', {
            dir: 'ltr',
          })}
          {accountRow(<Mail size={13} aria-hidden />, 'ایمیل', user?.email || '—', {
            dir: 'ltr',
          })}
          {accountRow(<Calendar size={13} aria-hidden />, 'عضویت از', joined)}
          {accountRow(null, 'شناسه کاربر', user?.id != null ? String(user.id) : '—', {
            dir: 'ltr',
          })}
          {accountRow(
            <Shield size={13} aria-hidden />,
            'سطح سیستم',
            user?.is_superuser ? 'سوپریوزر' : user?.is_staff ? 'استف' : 'کاربر',
          )}
        </ul>
      </article>

      <article className={hubStyles.accountCol}>
        <header className={hubStyles.accountColHead}>
          <BadgeCheck size={16} aria-hidden />
          <h3>نقش و دسترسی غرفه</h3>
        </header>
        <ul className={hubStyles.accountList}>
          {accountRow(null, 'نقش فعال', festivalRoleLabel(role))}
          {accessItems.map((a) => (
            <li key={a.label}>
              <span className={hubStyles.accountLabel}>{a.label}</span>
              <strong className={a.ok ? hubStyles.accountOk : hubStyles.accountMuted}>
                {a.ok ? 'فعال' : 'ندارد'}
              </strong>
            </li>
          ))}
        </ul>
      </article>

      <article className={hubStyles.accountCol}>
        <header className={hubStyles.accountColHead}>
          <LayoutGrid size={16} aria-hidden />
          <h3>وضعیت نمایشگاه</h3>
        </header>
        <ul className={hubStyles.accountList}>
          {accountRow(null, 'تعداد نمایشگاه', String(stats.festivals ?? '—'))}
          {accountRow(null, 'غرفه تعریف‌شده', String(stats.rooms ?? '—'))}
          {accountRow(null, 'آزاد', String(stats.free ?? '—'))}
          {accountRow(null, 'رزرو موقت', String(stats.reserved ?? '—'))}
          {accountRow(null, 'قطعی', String(stats.confirmed ?? '—'))}
          {accountRow(null, 'صفحه عمومی', '/festival', { href: '/festival', dir: 'ltr' })}
        </ul>
      </article>
    </section>
  )
}

function OverviewPanel({ user, stats, onOpenTab }) {
  const role = resolveFestivalRole(user)
  const cards = useMemo(() => buildFestivalOverviewCards(user), [user])

  return (
    <div className={hubStyles.overview}>
      <div className={hubStyles.overviewIntro}>
        <h2>نمای کلی — {festivalRoleLabel(role)}</h2>
        <p>
          {role === 'superuser'
            ? 'دسترسی کامل مدیریت نمایشگاه، تایید رزرو و داشبورد سایت.'
            : role === 'organizer'
              ? 'چیدمان غرفه و تایید رزروها — بدون دسترسی به داشبورد سایت.'
              : 'رزرو غرفه، پیگیری وضعیت و مشاهده نقشه.'}
        </p>
      </div>

      {canFestivalManage(user) ? (
        <div className={hubStyles.statStrip}>
          <div>
            <strong>{stats.festivals ?? 0}</strong>
            <span>نمایشگاه</span>
          </div>
          <div>
            <strong>{stats.free ?? 0}</strong>
            <span>غرفه آزاد</span>
          </div>
          <div>
            <strong>{stats.reserved ?? 0}</strong>
            <span>رزرو موقت</span>
          </div>
          <div>
            <strong>{stats.confirmed ?? 0}</strong>
            <span>قطعی</span>
          </div>
        </div>
      ) : null}

      <div className={hubStyles.cardGrid}>
        {cards.map((card) => {
          const Icon = card.icon
          if (card.tab) {
            return (
              <button
                key={card.key}
                type="button"
                className={hubStyles.card}
                onClick={() => onOpenTab(card.tab)}
              >
                <span className={hubStyles.cardIcon}>
                  <Icon size={18} />
                </span>
                <strong>{card.title}</strong>
                <span>{card.desc}</span>
              </button>
            )
          }
          return (
            <Link key={card.key} href={card.href} className={hubStyles.card}>
              <span className={hubStyles.cardIcon}>
                <Icon size={18} />
              </span>
              <strong>{card.title}</strong>
              <span>{card.desc}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

function FestivalProfileHubInner() {
  const { user, isAuthenticated, loading: authLoading, getAuthHeaders } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [stats, setStats] = useState({
    festivals: 0,
    rooms: 0,
    free: 0,
    reserved: 0,
    confirmed: 0,
  })
  const [ready, setReady] = useState(false)

  const role = resolveFestivalRole(user)
  const tabs = useMemo(() => buildFestivalProfileTabs(user), [user])
  const tabKeys = useMemo(() => new Set(tabs.map((t) => t.key)), [tabs])
  const defaultTab = useMemo(() => defaultFestivalProfileTab(user), [user])

  const initialTab = useMemo(() => {
    const q = searchParams.get('tab')
    if (q && tabKeys.has(q)) return q
    return defaultTab
  }, [searchParams, tabKeys, defaultTab])

  const [activeTab, setActiveTab] = useState(initialTab)

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      const qs = searchParams.toString()
      const next = qs ? `/profile?${qs}` : '/profile'
      router.replace(`/login?next=${encodeURIComponent(next)}`)
    }
  }, [authLoading, isAuthenticated, router, searchParams])

  useEffect(() => {
    setActiveTab(initialTab)
  }, [initialTab])

  useEffect(() => {
    if (!tabKeys.has(activeTab)) setActiveTab(defaultTab)
  }, [tabKeys, activeTab, defaultTab])

  useEffect(() => {
    if (!isAuthenticated) return undefined
    let cancelled = false
    ;(async () => {
      try {
        const festRes = await axios.get(Config.endpoints.festival.list(), {
          headers: getAuthHeaders(),
        })
        const festivals = Array.isArray(festRes.data)
          ? festRes.data
          : festRes.data?.data || []
        let rooms = 0
        let free = 0
        let reserved = 0
        let confirmed = 0
        if (canFestivalManage(user) && festivals[0]?.id) {
          const mRes = await axios.get(Config.endpoints.festival.matrix(festivals[0].id), {
            headers: getAuthHeaders(),
          })
          const matrix = mRes.data?.matrix || []
          matrix.forEach((row) => {
            ;(row || []).forEach((cell) => {
              if (!cell || cell.empty) return
              rooms += 1
              if (cell.status === 0) free += 1
              else if (cell.status === 1) reserved += 1
              else if (cell.status === 2) confirmed += 1
            })
          })
        }
        if (!cancelled) {
          setStats({
            festivals: festivals.length,
            rooms,
            free,
            reserved,
            confirmed,
          })
        }
      } catch {
        /* آمار اختیاری */
      } finally {
        if (!cancelled) setReady(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [isAuthenticated, user, getAuthHeaders])

  const handleTabChange = useCallback(
    (key) => {
      if (!tabKeys.has(key)) return
      setActiveTab(key)
      const params = new URLSearchParams(searchParams.toString())
      params.set('tab', key)
      router.replace(`/profile?${params.toString()}`, { scroll: false })
    },
    [router, searchParams, tabKeys],
  )

  const shortcuts = useMemo(() => {
    const items = [
      { href: '/profile?tab=reservations', label: 'رزروها', icon: ClipboardList },
      { href: '/profile?tab=map', label: 'نقشه', icon: LayoutGrid },
      { href: '/festival', label: 'صفحه غرفه', icon: LayoutGrid, primary: true },
    ]
    if (canFestivalManage(user)) {
      items.push({ href: '/profile?tab=manage', label: 'مدیریت', icon: Building2 })
      items.push({ href: '/profile?tab=approvals', label: 'تایید', icon: CheckCircle2 })
    }
    if (canFestivalSeeDashboard(user)) {
      items.unshift({ href: '/dashboard', label: 'داشبورد', icon: LayoutDashboard })
    }
    return items
  }, [user])

  const panelFlush = activeTab === 'manage' || activeTab === 'map'

  if (authLoading || !isAuthenticated) {
    return (
      <div
        className={`${styles.loadingContainer} ${domainStyles.pageFestival} ${hubStyles.page}`}
        role="status"
      >
        <Loader2 className={styles.spinner} size={28} />
      </div>
    )
  }

  if (!ready) {
    return (
      <div
        className={`${styles.loadingContainer} ${domainStyles.pageFestival} ${hubStyles.page}`}
        role="status"
      >
        <Loader2 className={styles.spinner} size={28} />
      </div>
    )
  }

  return (
    <div
      className={`${styles.profilePage} ${domainStyles.page} ${domainStyles.pageFestival} ${hubStyles.page}`}
    >
      <div className={`${styles.container} ${domainStyles.container}`}>
        <ProfileHeader
          user={user}
          variant="festival"
          showShortcuts={activeTab === 'account'}
          shortcuts={shortcuts}
          chromeOnly={activeTab !== 'account'}
          roleChip={<RoleBadge role={role} />}
          footer={
            <div className={hubStyles.headerChrome}>
              <div className={hubStyles.headerTabs}>
                <ProfileTabs
                  tabs={tabs}
                  activeTab={activeTab}
                  onChange={handleTabChange}
                  tone="festival"
                />
              </div>
            </div>
          }
        />

        <div
          className={`${styles.tabContent} ${panelFlush ? styles.tabContentFlush : ''}`}
          role="tabpanel"
          id={`panel-${activeTab}`}
        >
          {activeTab === 'account' ? (
            <AccountPanel user={user} role={role} stats={stats} />
          ) : null}

          {activeTab === 'overview' ? (
            <OverviewPanel user={user} stats={stats} onOpenTab={handleTabChange} />
          ) : null}

          <Suspense fallback={<PanelFallback />}>
            {activeTab === 'manage' ? (
              canFestivalManage(user) ? (
                <FestivalManagePanel embedded requireSuperuser={false} />
              ) : (
                <div className={hubStyles.locked}>
                  دسترسی مدیریت فقط برای برگزارکننده و مدیر کل است.
                </div>
              )
            ) : null}
          </Suspense>

          {activeTab === 'approvals' ? (
            canFestivalManage(user) ? (
              <FestivalApprovalsPanel />
            ) : (
              <div className={hubStyles.locked}>دسترسی تایید رزرو ندارید.</div>
            )
          ) : null}

          {activeTab === 'reservations' ? <FestivalReservationsPanel /> : null}
          {activeTab === 'map' ? <FestivalBrowsePanel /> : null}
        </div>
      </div>
    </div>
  )
}

export default function FestivalProfileHub() {
  return (
    <Suspense
      fallback={
        <div className={`${styles.loadingContainer} ${domainStyles.pageFestival}`}>
          <Loader2 className={styles.spinner} size={28} />
        </div>
      }
    >
      <FestivalProfileHubInner />
    </Suspense>
  )
}
