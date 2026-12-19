'use client'

import { useCallback, useEffect, useMemo, useState, Suspense, lazy } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  ArrowLeft,
  HelpCircle,
  Loader2,
  MapPin,
  Newspaper,
  Package,
  ShoppingBag,
  Store,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { isSiteModuleActive } from '@/services/siteModules'
import { fetchSiteSettings } from '@/services/siteSettings'
import { SITE_MODULE_KEYS } from '@/config/siteModules'
import orderApi from '@/services/orderApi'
import ProfileHeader from './ProfileHeader'
import ProfileTabs from './ProfileTabs'
import ShopProfilePanel from './ShopProfilePanel'
import styles from '../styles/ProfilePage.module.css'
import shopStyles from '../styles/ShopProfilePage.module.css'

const QuizProfilePanel = lazy(() => import('./QuizProfilePanel'))
const SchoolProfilePanel = lazy(() => import('@/components/School/SchoolProfilePanel'))
const ReboPackageOrdersPanel = lazy(() => import('./ReboPackageOrdersPanel'))

const BASE_TABS = [
  { key: 'overview', label: 'پیشخوان', label_en: 'Overview', icon: 'layout' },
  { key: 'orders', label: 'سفارش‌ها', label_en: 'Orders', icon: 'package' },
  { key: 'addresses', label: 'آدرس‌ها', label_en: 'Addresses', icon: 'pin' },
  { key: 'account', label: 'حساب', label_en: 'Account', icon: 'user' },
]
const QUIZ_TAB = { key: 'quiz', label: 'آزمون', label_en: 'Quiz', icon: 'brain' }
const SCHOOL_TAB = { key: 'school', label: 'مدرسه', label_en: 'School', icon: 'school' }
const REBO_TAB = { key: 'rebo', label: 'سفارش ربو', label_en: 'Rebo orders', icon: 'package' }

function PanelFallback() {
  return (
    <div className={styles.panelFallback} role="status">
      <Loader2 className={styles.spinner} size={22} />
    </div>
  )
}

function ShopProfileHub({ user, siteName, faqOn, newsOn, onOpenTab }) {
  const { language } = useLanguage()
  const isEn = String(language || '').toLowerCase().startsWith('en')
  const t = (fa, en) => (isEn ? en : fa)
  const cards = [
    {
      key: 'orders',
      href: '/profile?tab=orders',
      tab: 'orders',
      title: t('سفارش‌های من', 'My orders'),
      desc: t(
        'پیگیری خرید، وضعیت پرداخت، رسید و ارسال سفارش‌ها',
        'Track purchases, payment status, receipts, and shipping',
      ),
      icon: Package,
      cta: t('مشاهده سفارش‌ها', 'View orders'),
    },
    {
      key: 'shop',
      href: '/shop',
      title: t('ورود به فروشگاه', 'Go to shop'),
      desc: t(
        'مشاهده محصولات، دسته‌بندی‌ها و ثبت سفارش جدید',
        'Browse products, categories, and place a new order',
      ),
      icon: Store,
      cta: t('مشاهده فروشگاه', 'Browse shop'),
    },
    {
      key: 'cart',
      href: '/cart',
      title: t('سبد خرید', 'Cart'),
      desc: t(
        'بررسی کالاهای انتخابی و نهایی‌کردن پرداخت آنلاین',
        'Review selected items and complete online payment',
      ),
      icon: ShoppingBag,
      cta: t('باز کردن سبد', 'Open cart'),
    },
    {
      key: 'addresses',
      href: '/profile?tab=addresses',
      tab: 'addresses',
      title: t('آدرس‌های تحویل', 'Delivery addresses'),
      desc: t(
        'ثبت و مدیریت آدرس‌های ارسال روی نقشه',
        'Add and manage shipping addresses on the map',
      ),
      icon: MapPin,
      cta: t('مدیریت آدرس‌ها', 'Manage addresses'),
    },
  ]

  if (faqOn) {
    cards.push({
      key: 'faq',
      href: '/faq',
      title: t('سوالات متداول', 'FAQ'),
      desc: t(
        'پاسخ پرسش‌های رایج درباره خرید، ارسال و نگهداری',
        'Answers about buying, shipping, and storage',
      ),
      icon: HelpCircle,
      cta: t('مشاهده راهنما', 'View help'),
    })
  }

  if (newsOn) {
    cards.push({
      key: 'news',
      href: '/news',
      title: t('مجله و مقالات', 'Magazine'),
      desc: t(
        'تازه‌ترین مطالب، راهنماهای خرید و اخبار مجموعه',
        'Latest articles, buying guides, and news',
      ),
      icon: Newspaper,
      cta: t('مطالعه مجله', 'Read magazine'),
    })
  }

  if (user?.is_superuser || user?.is_staff) {
    cards.push({
      key: 'my-shop',
      href: '/dashboard/my-shop',
      title: t('پنل مدیریت فروشگاه', 'Shop admin'),
      desc: t(
        'مدیریت محصولات، موجودی، قیمت‌ها و سفارش‌های مشتریان',
        'Manage products, stock, prices, and customer orders',
      ),
      icon: Store,
      cta: t('ورود به پنل', 'Open panel'),
    })
  }

  const handleClick = (card, e) => {
    if (card.tab && typeof onOpenTab === 'function') {
      e.preventDefault()
      onOpenTab(card.tab)
    }
  }

  return (
    <div className={shopStyles.hub}>
      <div className={shopStyles.hubIntro}>
        <h2>
          {siteName
            ? t(`پیشخوان ${siteName}`, `${siteName} overview`)
            : t('پیشخوان فروشگاه شما', 'Your shop overview')}
        </h2>
        <p>
          {t(
            'دسترسی سریع به سفارش‌ها، سبد خرید، آدرس‌های تحویل و بخش‌های فعال سایت.',
            'Quick access to orders, cart, delivery addresses, and active site sections.',
          )}
        </p>
      </div>

      <div className={shopStyles.hubGrid}>
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.key}
              href={card.href}
              className={shopStyles.hubCard}
              onClick={(e) => handleClick(card, e)}
            >
              <span className={shopStyles.hubIcon} aria-hidden>
                <Icon size={18} strokeWidth={2.2} />
              </span>
              <strong>{card.title}</strong>
              <span>{card.desc}</span>
              <span className={shopStyles.hubCta}>
                {card.cta}
                <ArrowLeft
                  size={13}
                  style={isEn ? { transform: 'scaleX(-1)' } : undefined}
                />
              </span>
            </Link>
          )
        })}
      </div>

      <section className={shopStyles.accountCard}>
        <h3 className={shopStyles.accountHeading}>{t('اطلاعات حساب', 'Account details')}</h3>
        <ul className={shopStyles.infoList}>
          <li>
            <span>{t('موبایل', 'Mobile')}</span>
            <strong dir="ltr">{user?.mobile || '—'}</strong>
          </li>
          <li>
            <span>{t('ایمیل', 'Email')}</span>
            <strong dir="ltr">{user?.email || '—'}</strong>
          </li>
          <li>
            <span>{t('نام', 'Name')}</span>
            <strong>
              {[user?.first_name, user?.last_name].filter(Boolean).join(' ') ||
                '—'}
            </strong>
          </li>
        </ul>
      </section>
    </div>
  )
}

function ShopProfileInner() {
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const { language, dir } = useLanguage()
  const isEn = String(language || '').toLowerCase().startsWith('en')
  const t = (fa, en) => (isEn ? en : fa)
  const router = useRouter()
  const searchParams = useSearchParams()
  const [quizOn, setQuizOn] = useState(false)
  const [schoolOn, setSchoolOn] = useState(false)
  const [reboOn, setReboOn] = useState(false)
  const [faqOn, setFaqOn] = useState(false)
  const [newsOn, setNewsOn] = useState(false)
  const [siteName, setSiteName] = useState('')
  const [wallet, setWallet] = useState(null)

  const tabs = useMemo(() => {
    const list = [...BASE_TABS]
    if (quizOn) list.push(QUIZ_TAB)
    if (schoolOn) list.push(SCHOOL_TAB)
    if (reboOn) list.push(REBO_TAB)
    return list.map((tab) => ({
      ...tab,
      label: isEn ? tab.label_en || tab.label : tab.label,
    }))
  }, [quizOn, schoolOn, reboOn, isEn])
  const tabKeys = useMemo(() => new Set(tabs.map((t) => t.key)), [tabs])

  const initialTab = useMemo(() => {
    const q = searchParams.get('tab')
    if (q === 'shop') return 'orders'
    if (q && tabKeys.has(q)) return q
    return 'overview'
  }, [searchParams, tabKeys])

  const [activeTab, setActiveTab] = useState(initialTab)

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      const qs = searchParams.toString()
      const next = qs ? `/profile?${qs}` : '/profile'
      router.replace(`/login?next=${encodeURIComponent(next)}`)
    }
  }, [authLoading, isAuthenticated, router, searchParams])

  useEffect(() => {
    let cancelled = false
    const refresh = () => {
      Promise.all([
        isSiteModuleActive(SITE_MODULE_KEYS.QUIZ, { force: true }),
        isSiteModuleActive(SITE_MODULE_KEYS.SCHOOL, { force: true }),
        isSiteModuleActive(SITE_MODULE_KEYS.DATA_PACK_REBO_THEME_ONE, {
          force: true,
        }),
        isSiteModuleActive(SITE_MODULE_KEYS.FAQ, { force: true }),
        isSiteModuleActive(SITE_MODULE_KEYS.NEWS, { force: true }),
        fetchSiteSettings({ force: false }).catch(() => null),
      ]).then(([quiz, school, rebo, faq, news, settings]) => {
        if (cancelled) return
        setQuizOn(!!quiz)
        setSchoolOn(!!school)
        setReboOn(!!rebo)
        setFaqOn(!!faq)
        setNewsOn(!!news)
        setSiteName(
          isEn
            ? settings?.site_name_en || settings?.site_name || ''
            : settings?.site_name || settings?.site_name_en || '',
        )
      })
    }
    refresh()
    window.addEventListener('site-modules-changed', refresh)
    return () => {
      cancelled = true
      window.removeEventListener('site-modules-changed', refresh)
    }
  }, [isEn])

  useEffect(() => {
    setActiveTab(initialTab)
  }, [initialTab])

  useEffect(() => {
    if (!tabKeys.has(activeTab)) setActiveTab('overview')
  }, [tabKeys, activeTab])

  useEffect(() => {
    if (!isAuthenticated) return undefined
    let cancelled = false
    orderApi
      .getWalletBalance()
      .then((data) => {
        if (!cancelled) setWallet(data)
      })
      .catch(() => {
        if (!cancelled) setWallet(null)
      })
    return () => {
      cancelled = true
    }
  }, [isAuthenticated])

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

  const walletLabel = useMemo(() => {
    const bal = Number(wallet?.balance ?? wallet?.amount ?? NaN)
    if (!Number.isFinite(bal)) return null
    return `${bal.toLocaleString(isEn ? 'en-US' : 'fa-IR')} ${t('تومان', 'Toman')}`
  }, [wallet, isEn])

  useEffect(() => {
    if (typeof document === 'undefined') return
    document.title = isEn ? 'My profile' : 'پروفایل من'
  }, [isEn])

  if (authLoading || !isAuthenticated) {
    return (
      <div
        className={`${styles.loadingContainer} ${shopStyles.loading}`}
        role="status"
        lang={isEn ? 'en' : 'fa'}
        dir={dir}
      >
        <Loader2 className={styles.spinner} size={28} />
      </div>
    )
  }

  return (
    <div
      className={`${styles.profilePage} ${shopStyles.page}`}
      lang={isEn ? 'en' : 'fa'}
      dir={dir}
    >
      <div className={`${styles.container} ${shopStyles.container}`}>
        <ProfileHeader
          user={user}
          variant="shop"
          showShortcuts
          welcome={
            siteName
              ? t(
                  `${siteName} — سفارش‌ها، آدرس‌های تحویل و کیف پول`,
                  `${siteName} — orders, delivery addresses, and wallet`,
                )
              : undefined
          }
        />

        {walletLabel ? (
          <div className={shopStyles.walletBar}>
            <span>{t('موجودی کیف پول', 'Wallet balance')}</span>
            <strong>{walletLabel}</strong>
          </div>
        ) : null}

        <ProfileTabs
          tabs={tabs}
          activeTab={activeTab}
          onChange={handleTabChange}
          tone="shop"
        />

        <div className={styles.tabContent} role="tabpanel" id={`panel-${activeTab}`}>
          {activeTab === 'overview' ? (
            <ShopProfileHub
              user={user}
              siteName={siteName}
              faqOn={faqOn}
              newsOn={newsOn}
              onOpenTab={handleTabChange}
            />
          ) : null}

          {activeTab === 'orders' || activeTab === 'addresses' ? (
            <ShopProfilePanel
              section={activeTab}
              showOwnerLinks={activeTab === 'orders'}
            />
          ) : null}

          {activeTab === 'account' ? (
            <section className={shopStyles.accountCard}>
              <ul className={shopStyles.infoList}>
                <li>
                  <span>{t('موبایل', 'Mobile')}</span>
                  <strong dir="ltr">{user?.mobile || '—'}</strong>
                </li>
                <li>
                  <span>{t('ایمیل', 'Email')}</span>
                  <strong dir="ltr">{user?.email || '—'}</strong>
                </li>
                <li>
                  <span>{t('نام', 'Name')}</span>
                  <strong>
                    {[user?.first_name, user?.last_name].filter(Boolean).join(' ') ||
                      '—'}
                  </strong>
                </li>
              </ul>
            </section>
          ) : null}

          {activeTab === 'quiz' && quizOn ? (
            <Suspense fallback={<PanelFallback />}>
              <QuizProfilePanel variant="standalone" />
            </Suspense>
          ) : null}

          {activeTab === 'school' && schoolOn ? (
            <Suspense fallback={<PanelFallback />}>
              <SchoolProfilePanel />
            </Suspense>
          ) : null}

          {activeTab === 'rebo' && reboOn ? (
            <Suspense fallback={<PanelFallback />}>
              <ReboPackageOrdersPanel />
            </Suspense>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export default function ShopProfilePage() {
  return (
    <Suspense
      fallback={
        <div className={`${styles.loadingContainer} ${shopStyles.loading}`}>
          <Loader2 className={styles.spinner} size={28} />
        </div>
      }
    >
      <ShopProfileInner />
    </Suspense>
  )
}
