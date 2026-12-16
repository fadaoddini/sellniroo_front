'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import axios from 'axios'
import {
  ArrowLeft,
  Building2,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  ExternalLink,
  Globe,
  LayoutGrid,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Tags,
  Wrench,
  X,
} from 'lucide-react'
import Config from '@/config/config'
import {
  festivalMatrixCssVars,
  festivalServicesCssVars,
  festivalSponsorsCssVars,
  normalizeFestivalCtaSettings,
  normalizeFestivalMatrixSettings,
  normalizeFestivalServicesSettings,
  normalizeFestivalSponsorsSettings,
} from '@/config/festivalWidgetSettings'
import { formatJalaliShort } from '@/utils/dateUtils'
import {
  festivalEndIso,
  festivalStartIso,
  festivalTargetDate,
  getCountdownParts,
  getFestivalScheduleStatus,
  listActiveUpcomingFestivals,
} from '@/modules/festival/festivalSchedule'
import styles from './FestivalWidgets.module.css'

function telHref(phone) {
  const cleaned = String(phone || '').replace(/[^\d+]/g, '')
  return cleaned ? `tel:${cleaned}` : '#'
}

function smsHref(phone) {
  const cleaned = String(phone || '').replace(/[^\d+]/g, '')
  return cleaned ? `sms:${cleaned}` : '#'
}

async function copyText(value) {
  const text = String(value || '').trim()
  if (!text) return false
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fallback below */
  }
  try {
    const el = document.createElement('textarea')
    el.value = text
    el.setAttribute('readonly', '')
    el.style.position = 'fixed'
    el.style.opacity = '0'
    document.body.appendChild(el)
    el.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(el)
    return ok
  } catch {
    return false
  }
}

const CONTACT_KINDS = {
  phone: {
    title: 'تماس تلفنی',
    Icon: Phone,
    valueLabel: 'شماره تماس',
  },
  email: {
    title: 'ایمیل',
    Icon: Mail,
    valueLabel: 'آدرس ایمیل',
  },
  website: {
    title: 'وب‌سایت',
    Icon: Globe,
    valueLabel: 'آدرس سایت',
  },
}

function ContactActionDialog({ kind, value, companyName, onClose }) {
  const [copied, setCopied] = useState(false)
  const meta = CONTACT_KINDS[kind]
  const panelRef = useRef(null)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  useEffect(() => {
    panelRef.current?.querySelector('button, a')?.focus?.()
  }, [])

  if (!meta || !value) return null

  const Icon = meta.Icon
  const actions =
    kind === 'phone'
      ? [
          {
            id: 'call',
            label: 'تماس',
            hint: 'باز کردن شماره‌گیر',
            href: telHref(value),
            Icon: Phone,
            primary: true,
          },
          {
            id: 'sms',
            label: 'پیامک',
            hint: 'ارسال پیام کوتاه',
            href: smsHref(value),
            Icon: MessageSquare,
          },
          {
            id: 'copy',
            label: copied ? 'کپی شد' : 'کپی شماره',
            hint: value,
            onClick: async () => {
              const ok = await copyText(value)
              if (ok) {
                setCopied(true)
                window.setTimeout(() => setCopied(false), 1600)
              }
            },
            Icon: Copy,
          },
        ]
      : kind === 'email'
        ? [
            {
              id: 'mail',
              label: 'ارسال ایمیل',
              hint: 'باز کردن برنامه ایمیل',
              href: `mailto:${value}`,
              Icon: Mail,
              primary: true,
            },
            {
              id: 'copy',
              label: copied ? 'کپی شد' : 'کپی ایمیل',
              hint: value,
              onClick: async () => {
                const ok = await copyText(value)
                if (ok) {
                  setCopied(true)
                  window.setTimeout(() => setCopied(false), 1600)
                }
              },
              Icon: Copy,
            },
          ]
        : [
            {
              id: 'open',
              label: 'باز کردن سایت',
              hint: 'در تب جدید',
              href: value,
              external: true,
              Icon: ExternalLink,
              primary: true,
            },
            {
              id: 'copy',
              label: copied ? 'کپی شد' : 'کپی لینک',
              hint: value,
              onClick: async () => {
                const ok = await copyText(value)
                if (ok) {
                  setCopied(true)
                  window.setTimeout(() => setCopied(false), 1600)
                }
              },
              Icon: Copy,
            },
          ]

  return createPortal(
    <div
      className={styles.contactDlgBackdrop}
      role="presentation"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        className={styles.contactDlg}
        role="dialog"
        aria-modal="true"
        aria-labelledby="fest-contact-dlg-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.contactDlgHead}>
          <div className={styles.contactDlgTitleWrap}>
            <span className={styles.contactDlgIcon} aria-hidden>
              <Icon size={18} />
            </span>
            <div>
              <p id="fest-contact-dlg-title" className={styles.contactDlgTitle}>
                {meta.title}
              </p>
              {companyName ? (
                <p className={styles.contactDlgSub}>{companyName}</p>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            className={styles.contactDlgClose}
            onClick={onClose}
            aria-label="بستن"
          >
            <X size={16} />
          </button>
        </header>

        <div className={styles.contactDlgValue}>
          <span className={styles.contactDlgValueLabel}>{meta.valueLabel}</span>
          <strong dir="ltr">{value}</strong>
        </div>

        <div className={styles.contactDlgActions}>
          {actions.map((action) => {
            const AIcon = action.Icon
            const inner = (
              <>
                <span className={styles.contactDlgActionIcon}>
                  <AIcon size={16} />
                </span>
                <span className={styles.contactDlgActionText}>
                  <span>{action.label}</span>
                  {action.hint ? <small>{action.hint}</small> : null}
                </span>
              </>
            )
            if (action.href) {
              return (
                <a
                  key={action.id}
                  href={action.href}
                  className={[
                    styles.contactDlgAction,
                    action.primary ? styles.contactDlgActionPrimary : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  target={action.external ? '_blank' : undefined}
                  rel={action.external ? 'noopener noreferrer' : undefined}
                  onClick={onClose}
                >
                  {inner}
                </a>
              )
            }
            return (
              <button
                key={action.id}
                type="button"
                className={styles.contactDlgAction}
                onClick={action.onClick}
              >
                {inner}
              </button>
            )
          })}
        </div>
      </div>
    </div>,
    document.body,
  )
}

function ContactActionIcons({ phone, email, website, companyName }) {
  const [open, setOpen] = useState(null)
  const items = [
    phone
      ? {
          kind: 'phone',
          value: phone,
          label: 'تماس',
          Icon: Phone,
        }
      : null,
    email
      ? {
          kind: 'email',
          value: email,
          label: 'ایمیل',
          Icon: Mail,
        }
      : null,
    website
      ? {
          kind: 'website',
          value: website,
          label: 'وب‌سایت',
          Icon: Globe,
        }
      : null,
  ].filter(Boolean)

  if (!items.length) return null

  const active = items.find((x) => x.kind === open)

  return (
    <>
      <div className={styles.contactRow} role="group" aria-label="راه‌های ارتباطی">
        {items.map((item) => {
          const Icon = item.Icon
          return (
            <button
              key={item.kind}
              type="button"
              className={styles.contactIconBtn}
              aria-label={item.label}
              title={item.label}
              onClick={() => setOpen(item.kind)}
            >
              <Icon size={15} strokeWidth={2.1} />
            </button>
          )
        })}
      </div>
      {active ? (
        <ContactActionDialog
          kind={active.kind}
          value={active.value}
          companyName={companyName}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </>
  )
}

function useIsMobile(breakpoint = 768) {
  const [mobile, setMobile] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`)
    const apply = () => setMobile(!!mq.matches)
    apply()
    mq.addEventListener?.('change', apply)
    return () => mq.removeEventListener?.('change', apply)
  }, [breakpoint])
  return mobile
}

function useNowTick(ms = 1000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms)
    return () => clearInterval(id)
  }, [ms])
  return now
}

const MS_DAY = 24 * 60 * 60 * 1000

/** حالت نمایش زمان: گوشهٔ عمودی روز / تایمر افقی / زنده */
function resolveFestivalCountdown(festival, now) {
  const status = getFestivalScheduleStatus(festival, now)
  const target = festivalTargetDate(festival)
  const parts = getCountdownParts(target, now)

  if (status === 'undated') {
    return { kind: 'undated' }
  }

  if (status === 'live') {
    if (!parts.done && parts.total > 0 && parts.total < MS_DAY) {
      return {
        kind: 'timer',
        tone: 'live',
        label: 'تا پایان',
        hours: parts.hours,
        minutes: parts.minutes,
        seconds: parts.seconds,
      }
    }
    return { kind: 'live' }
  }

  if (status === 'upcoming' && !parts.done && target) {
    if (parts.total < MS_DAY) {
      return {
        kind: 'timer',
        tone: 'upcoming',
        label: 'تا شروع',
        hours: parts.hours,
        minutes: parts.minutes,
        seconds: parts.seconds,
      }
    }
    return {
      kind: 'days',
      days: Math.max(1, parts.days),
    }
  }

  return null
}

function FestivalDaysCorner({ days }) {
  const n = Number(days) || 0
  return (
    <div
      className={styles.daysCorner}
      aria-label={`${n} روز مانده`}
    >
      <span className={styles.daysCornerCircle}>
        <strong>{n.toLocaleString('fa-IR')}</strong>
      </span>
      <span className={styles.daysCornerLabel}>روز مانده</span>
    </div>
  )
}

function FestivalLiveCorner() {
  return (
    <div className={styles.liveCorner} aria-label="در حال برگزاری">
      <span className={styles.daysBadgeDot} aria-hidden />
      <em>زنده</em>
    </div>
  )
}

function FestivalTimerBar({ label, hours, minutes, seconds, tone }) {
  const cells = [
    { v: hours, u: 'ساعت' },
    { v: minutes, u: 'دقیقه' },
    { v: seconds, u: 'ثانیه' },
  ]
  return (
    <div
      className={[
        styles.timerUnder,
        tone === 'live' ? styles.timerUnderLive : '',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label={`${label} ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`}
    >
      <span className={styles.timerUnderLabel}>
        <Clock3 size={12} />
        {label}
      </span>
      <div className={styles.timerUnderDigits} dir="ltr">
        {cells.map((c, i) => (
          <React.Fragment key={c.u}>
            {i > 0 ? <i className={styles.timerColon}>:</i> : null}
            <span className={styles.timerCell}>
              <strong>{String(c.v).padStart(2, '0')}</strong>
              <small>{c.u}</small>
            </span>
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}

export function FestivalCtaWidget({ settings: rawSettings = {} }) {
  const isMobile = useIsMobile()
  const cfg = useMemo(() => normalizeFestivalCtaSettings(rawSettings), [rawSettings])

  if ((isMobile && !cfg.show_on_mobile) || (!isMobile && !cfg.show_on_desktop)) {
    return null
  }

  const cssVars = {
    '--fest-bg': cfg.bg,
    '--fest-text': cfg.text_color,
    '--fest-muted': cfg.muted_color,
    '--fest-btn-bg': cfg.btn_bg,
    '--fest-btn-text': cfg.btn_text,
  }

  return (
    <section
      className={[styles.ctaShell, cfg.section_full ? styles.ctaShellFull : ''].filter(Boolean).join(' ')}
      style={cssVars}
      dir="rtl"
    >
      <div className={styles.ctaBand}>
        <div className={styles.ctaText}>
          <h2>
            <LayoutGrid size={18} style={{ display: 'inline', marginLeft: 8, verticalAlign: -3 }} />
            {cfg.title}
          </h2>
          {cfg.subtitle ? <p>{cfg.subtitle}</p> : null}
        </div>
        <div className={styles.ctaActions}>
          <Link href={cfg.primary_href || '/festival'} className={styles.ctaBtnPrimary}>
            {cfg.primary_label}
          </Link>
          {cfg.show_secondary ? (
            <Link href={cfg.secondary_href || '/festival-manage'} className={styles.ctaBtnSecondary}>
              {cfg.secondary_label}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  )
}

function resolveBoothStats(festival) {
  const raw = festival?.booth_stats
  if (raw && typeof raw === 'object') {
    const capacity = Number(raw.capacity) || 0
    const available = Number(raw.available) || 0
    const taken = Number(raw.taken) || 0
    const reserved = Number(raw.reserved) || 0
    const confirmed = Number(raw.confirmed) || 0
    const percent_taken =
      raw.percent_taken != null
        ? Number(raw.percent_taken) || 0
        : capacity
          ? Math.round((taken / capacity) * 100)
          : 0
    return {
      capacity,
      available,
      taken,
      reserved,
      confirmed,
      percent_taken: Math.max(0, Math.min(100, percent_taken)),
      percent_available: Math.max(0, 100 - percent_taken),
    }
  }
  const available = Number(festival?.available_rooms_count) || 0
  return {
    capacity: available,
    available,
    taken: 0,
    reserved: 0,
    confirmed: 0,
    percent_taken: 0,
    percent_available: available ? 100 : 0,
  }
}

function BoothOccupancyBar({ festival }) {
  const stats = resolveBoothStats(festival)
  if (!stats.capacity) return null

  const pct = stats.percent_taken
  const remainPct = stats.percent_available

  return (
    <div
      className={styles.boothOcc}
      aria-label={`ظرفیت غرفه‌ها: ${stats.taken} رزرو یا قطعی از ${stats.capacity}، ${stats.available} قابل رزرو`}
    >
      <div className={styles.boothOccHead}>
        <span className={styles.boothOccAvail}>
          <strong>{stats.available.toLocaleString('fa-IR')}</strong>
          <em>قابل رزرو</em>
        </span>
        <span className={styles.boothOccPct}>
          {pct.toLocaleString('fa-IR')}٪ پر
        </span>
      </div>
      <div
        className={styles.boothOccTrack}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-valuetext={`${pct} درصد رزرو یا قطعی شده`}
      >
        <span
          className={styles.boothOccFill}
          style={{ width: `${pct}%` }}
        />
        <span className={styles.boothOccRemainGlow} style={{ width: `${remainPct}%` }} />
      </div>
      <div className={styles.boothOccFoot}>
        <span>
          رزرو/قطعی{' '}
          <b>{stats.taken.toLocaleString('fa-IR')}</b>
          <i> از {stats.capacity.toLocaleString('fa-IR')}</i>
        </span>
        <span>
          مانده{' '}
          <b>{stats.available.toLocaleString('fa-IR')}</b>
        </span>
      </div>
    </div>
  )
}

function FestivalMatrixCard({ festival: f, cfg, now }) {
  const status = getFestivalScheduleStatus(f, now)
  const start = festivalStartIso(f)
  const end = festivalEndIso(f)
  const countdown = cfg.show_countdown ? resolveFestivalCountdown(f, now) : null
  const shape = cfg.image_shape || 'circle'
  const overflow = cfg.image_overflow || 'half_top'
  const overflowHalf = overflow === 'half_top'
  const imageInside = overflow === 'inside'
  const cardClass = [
    styles.upcomingCard,
    styles.shopLikeCard,
    overflowHalf ? styles.shopLikeOverflow : '',
    imageInside || overflow === 'none' ? styles.shopLikeCardInside : '',
    status === 'live' ? styles.upcomingCardLive : '',
    cfg.card_style === 'border' ? styles.upcomingCardBorder : '',
    cfg.card_style === 'flat' ? styles.upcomingCardFlat : '',
    cfg.hover_effect === 'fill' ? styles.upcomingCardHoverFill : '',
    cfg.hover_effect === 'none' ? styles.upcomingCardHoverNone : '',
  ]
    .filter(Boolean)
    .join(' ')

  const imgClass = [
    styles.shopImgWrap,
    imageInside
      ? styles.shopImgInside
      : shape === 'circle'
        ? styles.shopImgCircle
        : shape === 'square'
          ? styles.shopImgSquare
          : styles.shopImgRounded,
    overflowHalf ? styles.shopImgFloat : '',
  ]
    .filter(Boolean)
    .join(' ')

  const showSponsorsCount = cfg.show_sponsors_count && f.sponsors_count
  /* بج «به‌زودی» حذف شده — فقط وضعیت زنده در صورت نیاز */
  const showLiveBadge = cfg.show_badge && status === 'live' && countdown?.kind !== 'live'

  return (
    <Link
      href={`/festival/${f.id}`}
      className={cardClass}
      data-img-shape={shape}
      data-img-overflow={overflow}
    >
      {countdown?.kind === 'days' ? (
        <FestivalDaysCorner days={countdown.days} />
      ) : null}
      {countdown?.kind === 'live' ? <FestivalLiveCorner /> : null}

      {cfg.show_cover ? (
        <div className={imgClass}>
          {f.cover_image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={f.cover_image_url} alt={f.name} />
          ) : (
            <span className={styles.shopImgPlaceholder}>
              <LayoutGrid size={shape === 'circle' ? 28 : 24} />
            </span>
          )}
        </div>
      ) : null}

      {countdown?.kind === 'timer' ? (
        <FestivalTimerBar
          label={countdown.label}
          hours={countdown.hours}
          minutes={countdown.minutes}
          seconds={countdown.seconds}
          tone={countdown.tone}
        />
      ) : null}

      {countdown?.kind === 'undated' ? (
        <div className={`${styles.countBox} ${styles.countMuted}`}>
          <CalendarRange size={13} />
          <span>تاریخ اعلام نشده</span>
        </div>
      ) : null}

      <div className={styles.shopCardBody}>
        {(showLiveBadge || showSponsorsCount) ? (
          <div className={styles.upcomingTop}>
            {showLiveBadge ? (
              <span className={styles.upcomingBadge}>در حال برگزاری</span>
            ) : (
              <span />
            )}
            {showSponsorsCount ? (
              <span className={styles.upcomingMeta}>{f.sponsors_count} حامی</span>
            ) : null}
          </div>
        ) : null}

        <h3>{f.name}</h3>

        {cfg.show_description && f.description ? (
          <p className={styles.upcomingDesc}>{f.description}</p>
        ) : null}

        {cfg.show_dates && (start || end) ? (
          <div className={styles.upcomingDates}>
            <CalendarRange size={13} />
            <span>
              {formatJalaliShort(start) || '—'}
              {' — '}
              {formatJalaliShort(end) || '—'}
              {f.delay_days > 0 ? ` · تأخیر ${f.delay_days} روز` : ''}
            </span>
          </div>
        ) : null}

        {cfg.show_booth_capacity !== false ? (
          <BoothOccupancyBar festival={f} />
        ) : null}

        {cfg.show_cta ? (
          <span className={styles.upcomingCta}>
            {cfg.cta_label || 'مشاهده نقشه غرفه‌ها'}
            <ArrowLeft size={13} />
          </span>
        ) : null}

        {cfg.show_sponsors !== false && Array.isArray(f.sponsors) && f.sponsors.length ? (
          <div className={styles.sponsorLogos} aria-label="حامیان">
            {f.sponsors
              .filter((s) => s?.logo_url)
              .map((s) => (
                <span
                  key={s.id}
                  className={styles.sponsorLogo}
                  title={s.company_name || ''}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.logo_url} alt={s.company_name || 'حامی'} />
                </span>
              ))}
          </div>
        ) : null}
      </div>
    </Link>
  )
}

export function FestivalMatrixWidget({ settings: rawSettings = {} }) {
  const isMobile = useIsMobile()
  const now = useNowTick(1000)
  const cfg = useMemo(() => normalizeFestivalMatrixSettings(rawSettings), [rawSettings])
  const vars = useMemo(() => festivalMatrixCssVars(cfg), [cfg])
  const stripRef = useRef(null)
  const [festivals, setFestivals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        const res = await axios.get(Config.endpoints.festival.list())
        const list = Array.isArray(res.data) ? res.data : res.data?.data || []
        if (!cancelled) setFestivals(list)
      } catch (e) {
        if (!cancelled) {
          setError(e.response?.data?.message || e.message || 'خطا در خواندن نمایشگاه‌ها')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const upcoming = useMemo(() => {
    let list = listActiveUpcomingFestivals(festivals, now)
    if (cfg.festival_id) {
      const preferred = list.find((f) => f.id === cfg.festival_id)
      if (preferred) {
        list = [preferred, ...list.filter((f) => f.id !== preferred.id)]
      }
    }
    const limit = cfg.limit > 0 ? cfg.limit : list.length
    return list.slice(0, limit)
  }, [festivals, now, cfg.festival_id, cfg.limit])

  if ((isMobile && !cfg.show_on_mobile) || (!isMobile && !cfg.show_on_desktop)) {
    return null
  }

  const isRecycler = cfg.display_mode === 'recycler'
  const surfaceOn = cfg.surface_mode === 'color'
  const surfaceFull = surfaceOn && cfg.surface_span === 'full'
  const surfaceContained = surfaceOn && cfg.surface_span === 'container'
  const floatPad = (cfg.image_overflow || 'half_top') === 'half_top'
  const headAlign = cfg.head_title_align || 'space'
  const scrollBy = (dir) => {
    const el = stripRef.current
    if (!el) return
    const amount = (cfg.recycler_card_width || 280) + (cfg.gap || 12)
    el.scrollBy({ left: dir * amount, behavior: 'smooth' })
  }

  return (
    <section
      className={[
        styles.matrixShell,
        cfg.section_full && !surfaceFull ? styles.matrixShellFull : '',
        surfaceFull ? styles.matrixShellSurfaceFull : '',
        surfaceContained ? styles.matrixShellSurfaceContained : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={vars}
      dir="rtl"
      data-fest-matrix="1"
      data-display={cfg.display_mode}
      data-surface={cfg.surface_mode}
      data-surface-span={cfg.surface_span}
    >
      <div className={styles.matrixInner}>
        {(cfg.show_title || cfg.show_more_link) ? (
          <div
            className={[
              styles.matrixHead,
              headAlign === 'center' ? styles.matrixHeadCenter : '',
              headAlign === 'start' ? styles.matrixHeadStart : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <div>
              {cfg.show_title ? <h2>{cfg.title_text || cfg.title}</h2> : null}
              {cfg.show_title && cfg.show_subtitle && cfg.subtitle ? (
                <p>{cfg.subtitle}</p>
              ) : null}
            </div>
            {cfg.show_more_link ? (
              <Link href={cfg.more_href || '/festival'} className={styles.headLink}>
                {cfg.more_label || 'همه نمایشگاه‌ها'}
                <ArrowLeft size={13} />
              </Link>
            ) : null}
          </div>
        ) : null}

        {error ? <div className={styles.matrixErr}>{error}</div> : null}

        {loading ? (
          <div className={styles.matrixMsg}>
            <Loader2 size={15} className={styles.spin} />
            در حال بارگذاری نمایشگاه‌های پیش‌رو…
          </div>
        ) : null}

        {!loading && !upcoming.length ? (
          <div className={styles.matrixMsg}>
            نمایشگاه پیش‌رویی ثبت نشده است.
          </div>
        ) : null}

        {isRecycler ? (
          <div
            className={[
              styles.recyclerWrap,
              cfg.recycler_arrow_place === 'overlay' ? styles.recyclerWrapOverlay : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {cfg.recycler_show_arrows ? (
              <button
                type="button"
                className={`${styles.recyclerArrow} ${styles.recyclerArrowNext} ${styles[`arrow_${cfg.recycler_arrow_style}`] || ''}`}
                aria-label="بعدی"
                onClick={() => scrollBy(1)}
              >
                <ChevronRight size={18} />
              </button>
            ) : null}
            <div
              ref={stripRef}
              className={[
                styles.recyclerStrip,
                floatPad ? styles.recyclerStripFloatPad : '',
                cfg.recycler_show_scrollbar ? '' : styles.recyclerStripHideBar,
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {upcoming.map((f) => (
                <div key={f.id} className={styles.recyclerItem}>
                  <FestivalMatrixCard festival={f} cfg={cfg} now={now} />
                </div>
              ))}
            </div>
            {cfg.recycler_show_arrows ? (
              <button
                type="button"
                className={`${styles.recyclerArrow} ${styles.recyclerArrowPrev} ${styles[`arrow_${cfg.recycler_arrow_style}`] || ''}`}
                aria-label="قبلی"
                onClick={() => scrollBy(-1)}
              >
                <ChevronLeft size={18} />
              </button>
            ) : null}
          </div>
        ) : (
          <div
            className={[
              styles.upcomingGrid,
              floatPad ? styles.upcomingGridFloatPad : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {upcoming.map((f) => (
              <FestivalMatrixCard key={f.id} festival={f} cfg={cfg} now={now} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function SponsorCard({ sponsor: s, cfg, compact = false }) {
  const shape = cfg.image_shape || 'rounded'
  const overflow = cfg.image_overflow || 'none'
  const overflowHalf = overflow === 'half_top'
  const imageInside = overflow === 'inside'
  const href = s.website || null

  if (compact) {
    const markClass = [
      styles.sponsorCompactMark,
      shape === 'circle'
        ? styles.sponsorMarkCircle
        : shape === 'square'
          ? styles.sponsorMarkSquare
          : styles.sponsorMarkRounded,
    ]
      .filter(Boolean)
      .join(' ')
    const inner = (
      <>
        <span className={markClass}>
          {s.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.logo_url} alt={s.company_name} />
          ) : (
            <Building2 size={18} />
          )}
        </span>
        {cfg.show_name ? <strong>{s.company_name}</strong> : null}
      </>
    )
    if (href) {
      return (
        <a
          className={styles.sponsorCompact}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          title={s.company_name}
        >
          {inner}
        </a>
      )
    }
    return (
      <div className={styles.sponsorCompact} title={s.company_name}>
        {inner}
      </div>
    )
  }

  const cardClass = [
    styles.upcomingCard,
    styles.shopLikeCard,
    styles.sponsorShopCard,
    overflowHalf ? styles.shopLikeOverflow : '',
    imageInside || overflow === 'none' ? styles.shopLikeCardInside : '',
    cfg.card_style === 'border' ? styles.upcomingCardBorder : '',
    cfg.card_style === 'flat' ? styles.upcomingCardFlat : '',
    cfg.hover_effect === 'fill' ? styles.upcomingCardHoverFill : '',
    cfg.hover_effect === 'none' ? styles.upcomingCardHoverNone : '',
  ]
    .filter(Boolean)
    .join(' ')
  const imgClass = [
    styles.shopImgWrap,
    styles.sponsorLogoWrap,
    imageInside
      ? styles.shopImgInside
      : shape === 'circle'
        ? styles.shopImgCircle
        : shape === 'square'
          ? styles.shopImgSquare
          : styles.shopImgRounded,
    overflowHalf ? styles.shopImgFloat : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <article
      className={cardClass}
      data-img-shape={shape}
      data-img-overflow={overflow}
      title={s.company_name}
    >
      {cfg.show_logo ? (
        href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={imgClass}
            aria-label={s.company_name}
          >
            {s.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.logo_url} alt={s.company_name} />
            ) : (
              <span className={styles.shopImgPlaceholder}>
                <Building2 size={shape === 'circle' ? 28 : 24} />
              </span>
            )}
          </a>
        ) : (
          <div className={imgClass}>
            {s.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.logo_url} alt={s.company_name} />
            ) : (
              <span className={styles.shopImgPlaceholder}>
                <Building2 size={shape === 'circle' ? 28 : 24} />
              </span>
            )}
          </div>
        )
      ) : null}
      <div className={styles.shopCardBody}>
        {cfg.show_name ? (
          href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.sponsorNameLink}
            >
              <h3>{s.company_name}</h3>
            </a>
          ) : (
            <h3>{s.company_name}</h3>
          )
        ) : null}
        {cfg.show_promo && s.promo_text ? (
          <p className={styles.upcomingDesc}>{s.promo_text}</p>
        ) : null}
        {cfg.show_contact ? (
          <ContactActionIcons
            phone={s.phone}
            email={s.email}
            website={s.website}
            companyName={s.company_name}
          />
        ) : null}
      </div>
    </article>
  )
}

export function FestivalSponsorsWidget({ settings: rawSettings = {} }) {
  const isMobile = useIsMobile()
  const cfg = useMemo(
    () => normalizeFestivalSponsorsSettings(rawSettings),
    [rawSettings],
  )
  const vars = useMemo(() => festivalSponsorsCssVars(cfg), [cfg])
  const stripRef = useRef(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        const res = await axios.get(Config.endpoints.festival.sponsorsCatalog(), {
          params: { active: 1 },
        })
        if (!cancelled) {
          const list = Array.isArray(res.data) ? res.data : []
          setItems(list.filter((s) => s.is_active !== false))
        }
      } catch (e) {
        if (!cancelled) {
          setError(e.response?.data?.message || e.message || 'خطا در خواندن حامیان')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const visible = useMemo(() => {
    const list = items
    if (!cfg.limit) return list
    return list.slice(0, cfg.limit)
  }, [items, cfg.limit])

  if ((isMobile && !cfg.show_on_mobile) || (!isMobile && !cfg.show_on_desktop)) {
    return null
  }

  const mode = cfg.display_mode || cfg.layout || 'recycler'
  const isRecycler = mode === 'recycler'
  const isStrip = mode === 'logo_strip'
  const surfaceOn = cfg.surface_mode === 'color'
  const surfaceFull = surfaceOn && cfg.surface_span === 'full'
  const surfaceContained = surfaceOn && cfg.surface_span === 'container'
  const floatPad =
    !isStrip && (cfg.image_overflow || 'none') === 'half_top'
  const headAlign = cfg.head_title_align || 'space'
  const scrollBy = (dir) => {
    const el = stripRef.current
    if (!el) return
    const amount = (cfg.recycler_card_width || 128) + (cfg.gap || 16)
    el.scrollBy({ left: dir * amount, behavior: 'smooth' })
  }

  return (
    <section
      className={[
        styles.matrixShell,
        styles.sponsorShell,
        cfg.section_full && !surfaceFull ? styles.matrixShellFull : '',
        surfaceFull ? styles.matrixShellSurfaceFull : '',
        surfaceContained ? styles.matrixShellSurfaceContained : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={vars}
      dir="rtl"
      data-fest-sponsors="1"
      data-display={mode}
      data-surface={cfg.surface_mode}
      data-surface-span={cfg.surface_span}
    >
      <div className={styles.matrixInner}>
        {(cfg.show_title || cfg.show_more_link) ? (
          <div
            className={[
              styles.matrixHead,
              headAlign === 'center' ? styles.matrixHeadCenter : '',
              headAlign === 'start' ? styles.matrixHeadStart : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <div>
              {cfg.show_title ? (
                <>
                  <p className={styles.catalogEyebrow}>
                    <Building2 size={12} />
                    حامیان
                  </p>
                  <h2>{cfg.title_text || cfg.title}</h2>
                </>
              ) : null}
              {cfg.show_title && cfg.show_subtitle && cfg.subtitle ? (
                <p>{cfg.subtitle}</p>
              ) : null}
            </div>
            {cfg.show_more_link ? (
              <Link href={cfg.more_href || '/festival-manage'} className={styles.headLink}>
                {cfg.more_label || 'همه حامیان'}
                <ArrowLeft size={13} />
              </Link>
            ) : null}
          </div>
        ) : null}

        {error ? <div className={styles.matrixErr}>{error}</div> : null}
        {loading ? (
          <div className={styles.matrixMsg}>
            <Loader2 size={15} className={styles.spin} />
            در حال بارگذاری حامیان…
          </div>
        ) : null}
        {!loading && !visible.length ? (
          <div className={styles.matrixMsg}>هنوز حامیی ثبت نشده است.</div>
        ) : null}

        {isStrip && visible.length ? (
          <div className={styles.sponsorCompactStrip}>
            {visible.map((s) => (
              <SponsorCard key={s.id} sponsor={s} cfg={cfg} compact />
            ))}
          </div>
        ) : null}

        {isRecycler && visible.length ? (
          <div
            className={[
              styles.recyclerWrap,
              cfg.recycler_arrow_place === 'overlay' ? styles.recyclerWrapOverlay : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {cfg.recycler_show_arrows ? (
              <button
                type="button"
                className={`${styles.recyclerArrow} ${styles.recyclerArrowNext} ${styles[`arrow_${cfg.recycler_arrow_style}`] || ''}`}
                aria-label="بعدی"
                onClick={() => scrollBy(1)}
              >
                <ChevronRight size={18} />
              </button>
            ) : null}
            <div
              ref={stripRef}
              className={[
                styles.recyclerStrip,
                floatPad ? styles.recyclerStripFloatPad : '',
                cfg.recycler_show_scrollbar ? '' : styles.recyclerStripHideBar,
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {visible.map((s) => (
                <div key={s.id} className={styles.recyclerItem}>
                  <SponsorCard sponsor={s} cfg={cfg} />
                </div>
              ))}
            </div>
            {cfg.recycler_show_arrows ? (
              <button
                type="button"
                className={`${styles.recyclerArrow} ${styles.recyclerArrowPrev} ${styles[`arrow_${cfg.recycler_arrow_style}`] || ''}`}
                aria-label="قبلی"
                onClick={() => scrollBy(-1)}
              >
                <ChevronLeft size={18} />
              </button>
            ) : null}
          </div>
        ) : null}

        {mode === 'grid' && visible.length ? (
          <div
            className={[
              styles.upcomingGrid,
              floatPad ? styles.upcomingGridFloatPad : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {visible.map((s) => (
              <SponsorCard key={s.id} sponsor={s} cfg={cfg} />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  )
}

function ServiceProviderCard({ provider: p, cfg, showCategory }) {
  const shape = cfg.image_shape || 'circle'
  const overflow = cfg.image_overflow || 'half_top'
  const overflowHalf = overflow === 'half_top'
  const imageInside = overflow === 'inside'
  const cardClass = [
    styles.upcomingCard,
    styles.shopLikeCard,
    styles.svcShopCard,
    overflowHalf ? styles.shopLikeOverflow : '',
    imageInside || overflow === 'none' ? styles.shopLikeCardInside : '',
    cfg.card_style === 'border' ? styles.upcomingCardBorder : '',
    cfg.card_style === 'flat' ? styles.upcomingCardFlat : '',
    cfg.hover_effect === 'fill' ? styles.upcomingCardHoverFill : '',
    cfg.hover_effect === 'none' ? styles.upcomingCardHoverNone : '',
  ]
    .filter(Boolean)
    .join(' ')
  const imgClass = [
    styles.shopImgWrap,
    imageInside
      ? styles.shopImgInside
      : shape === 'circle'
        ? styles.shopImgCircle
        : shape === 'square'
          ? styles.shopImgSquare
          : styles.shopImgRounded,
    overflowHalf ? styles.shopImgFloat : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <article
      className={cardClass}
      data-img-shape={shape}
      data-img-overflow={overflow}
    >
      {cfg.show_logo ? (
        <div className={imgClass}>
          {p.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.logo_url} alt={p.company_name} />
          ) : (
            <span className={styles.shopImgPlaceholder}>
              <Wrench size={shape === 'circle' ? 28 : 24} />
            </span>
          )}
        </div>
      ) : null}
      <div className={styles.shopCardBody}>
        {(showCategory || cfg.show_category) && p.category_name ? (
          <span className={styles.upcomingBadge}>{p.category_name}</span>
        ) : null}
        <h3>{p.company_name}</h3>
        {cfg.show_description && p.description ? (
          <p className={styles.upcomingDesc}>{p.description}</p>
        ) : null}
        {cfg.show_contact ? (
          <ContactActionIcons
            phone={p.phone}
            email={p.email}
            website={p.website}
            companyName={p.company_name}
          />
        ) : null}
      </div>
    </article>
  )
}

export function FestivalServicesWidget({ settings: rawSettings = {} }) {
  const isMobile = useIsMobile()
  const cfg = useMemo(
    () => normalizeFestivalServicesSettings(rawSettings),
    [rawSettings],
  )
  const vars = useMemo(() => festivalServicesCssVars(cfg), [cfg])
  const stripRef = useRef(null)
  const [categories, setCategories] = useState([])
  const [providers, setProviders] = useState([])
  const [activeCat, setActiveCat] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        const [catRes, provRes] = await Promise.all([
          axios.get(Config.endpoints.festival.serviceCategories(), {
            params: { active: 1 },
          }),
          axios.get(Config.endpoints.festival.serviceProviders(), {
            params: { active: 1 },
          }),
        ])
        if (cancelled) return
        const cats = Array.isArray(catRes.data) ? catRes.data : []
        const list = Array.isArray(provRes.data) ? provRes.data : []
        setCategories(cats.filter((c) => c.is_active !== false))
        setProviders(list.filter((p) => p.is_active !== false))
        if (cfg.category_id) setActiveCat(String(cfg.category_id))
      } catch (e) {
        if (!cancelled) {
          setError(
            e.response?.data?.message || e.message || 'خطا در خواندن خدمات‌دهندگان',
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [cfg.category_id])

  const filtered = useMemo(() => {
    let list = providers
    if (cfg.category_id) {
      list = list.filter((p) => String(p.category) === String(cfg.category_id))
    } else if (activeCat !== 'all') {
      list = list.filter((p) => String(p.category) === String(activeCat))
    }
    if (cfg.limit > 0) list = list.slice(0, cfg.limit)
    return list
  }, [providers, cfg.category_id, cfg.limit, activeCat])

  const grouped = useMemo(() => {
    if (cfg.display_mode !== 'grouped') return null
    const map = new Map()
    categories.forEach((c) => map.set(String(c.id), { category: c, items: [] }))
    filtered.forEach((p) => {
      const key = String(p.category)
      if (!map.has(key)) {
        map.set(key, {
          category: { id: p.category, name: p.category_name || 'سایر' },
          items: [],
        })
      }
      map.get(key).items.push(p)
    })
    return [...map.values()].filter((g) => g.items.length)
  }, [categories, filtered, cfg.display_mode])

  if ((isMobile && !cfg.show_on_mobile) || (!isMobile && !cfg.show_on_desktop)) {
    return null
  }

  const showCatFilter = !cfg.category_id && categories.length > 1
  const isRecycler = cfg.display_mode === 'recycler'
  const surfaceOn = cfg.surface_mode === 'color'
  const surfaceFull = surfaceOn && cfg.surface_span === 'full'
  const surfaceContained = surfaceOn && cfg.surface_span === 'container'
  const floatPad = (cfg.image_overflow || 'half_top') === 'half_top'
  const headAlign = cfg.head_title_align || 'space'
  const scrollBy = (dir) => {
    const el = stripRef.current
    if (!el) return
    const amount = (cfg.recycler_card_width || 168) + (cfg.gap || 20)
    el.scrollBy({ left: dir * amount, behavior: 'smooth' })
  }

  const renderCards = (items, withCategory = false) =>
    items.map((p) => (
      <ServiceProviderCard
        key={p.id}
        provider={p}
        cfg={cfg}
        showCategory={withCategory}
      />
    ))

  return (
    <section
      className={[
        styles.matrixShell,
        styles.svcShell,
        cfg.section_full && !surfaceFull ? styles.matrixShellFull : '',
        surfaceFull ? styles.matrixShellSurfaceFull : '',
        surfaceContained ? styles.matrixShellSurfaceContained : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={vars}
      dir="rtl"
      data-fest-services="1"
      data-display={cfg.display_mode}
      data-surface={cfg.surface_mode}
      data-surface-span={cfg.surface_span}
    >
      <div className={styles.matrixInner}>
        {(cfg.show_title || cfg.show_more_link) ? (
          <div
            className={[
              styles.matrixHead,
              headAlign === 'center' ? styles.matrixHeadCenter : '',
              headAlign === 'start' ? styles.matrixHeadStart : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <div>
              {cfg.show_title ? (
                <>
                  <p className={styles.catalogEyebrow}>
                    <Wrench size={12} />
                    خدمات نمایشگاهی
                  </p>
                  <h2>{cfg.title_text || cfg.title}</h2>
                </>
              ) : null}
              {cfg.show_title && cfg.show_subtitle && cfg.subtitle ? (
                <p>{cfg.subtitle}</p>
              ) : null}
            </div>
            {cfg.show_more_link ? (
              <Link href={cfg.more_href || '/festival-manage'} className={styles.headLink}>
                {cfg.more_label || 'همه خدمات'}
                <ArrowLeft size={13} />
              </Link>
            ) : null}
          </div>
        ) : null}

        {showCatFilter ? (
          <div className={styles.svcFilter} role="tablist">
            <button
              type="button"
              className={activeCat === 'all' ? styles.svcFilterOn : styles.svcFilterBtn}
              onClick={() => setActiveCat('all')}
            >
              همه
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className={
                  String(activeCat) === String(c.id)
                    ? styles.svcFilterOn
                    : styles.svcFilterBtn
                }
                onClick={() => setActiveCat(String(c.id))}
              >
                <Tags size={12} />
                {c.name}
              </button>
            ))}
          </div>
        ) : null}

        {error ? <div className={styles.matrixErr}>{error}</div> : null}
        {loading ? (
          <div className={styles.matrixMsg}>
            <Loader2 size={15} className={styles.spin} />
            در حال بارگذاری خدمات‌دهندگان…
          </div>
        ) : null}
        {!loading && !filtered.length ? (
          <div className={styles.matrixMsg}>خدمات‌دهنده‌ای برای نمایش نیست.</div>
        ) : null}

        {isRecycler && filtered.length ? (
          <div
            className={[
              styles.recyclerWrap,
              cfg.recycler_arrow_place === 'overlay' ? styles.recyclerWrapOverlay : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {cfg.recycler_show_arrows ? (
              <button
                type="button"
                className={`${styles.recyclerArrow} ${styles.recyclerArrowNext} ${styles[`arrow_${cfg.recycler_arrow_style}`] || ''}`}
                aria-label="بعدی"
                onClick={() => scrollBy(1)}
              >
                <ChevronRight size={18} />
              </button>
            ) : null}
            <div
              ref={stripRef}
              className={[
                styles.recyclerStrip,
                floatPad ? styles.recyclerStripFloatPad : '',
                cfg.recycler_show_scrollbar ? '' : styles.recyclerStripHideBar,
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {filtered.map((p) => (
                <div key={p.id} className={styles.recyclerItem}>
                  <ServiceProviderCard provider={p} cfg={cfg} showCategory />
                </div>
              ))}
            </div>
            {cfg.recycler_show_arrows ? (
              <button
                type="button"
                className={`${styles.recyclerArrow} ${styles.recyclerArrowPrev} ${styles[`arrow_${cfg.recycler_arrow_style}`] || ''}`}
                aria-label="قبلی"
                onClick={() => scrollBy(-1)}
              >
                <ChevronLeft size={18} />
              </button>
            ) : null}
          </div>
        ) : null}

        {cfg.display_mode === 'grouped' && grouped
          ? grouped.map(({ category, items }) => (
              <div key={category.id} className={styles.svcBlock}>
                <div className={styles.svcBlockHead}>
                  <h3>
                    <Tags size={14} />
                    {category.name}
                  </h3>
                  {category.description ? <p>{category.description}</p> : null}
                </div>
                <div
                  className={[
                    styles.upcomingGrid,
                    floatPad ? styles.upcomingGridFloatPad : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {renderCards(items)}
                </div>
              </div>
            ))
          : null}

        {cfg.display_mode === 'grid' && filtered.length ? (
          <div
            className={[
              styles.upcomingGrid,
              floatPad ? styles.upcomingGridFloatPad : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {renderCards(filtered, true)}
          </div>
        ) : null}
      </div>
    </section>
  )
}

/** محتوای کامل صفحه /festival برای ModulePageShell */
export function FestivalPageContent() {
  return (
    <FestivalMatrixWidget
      settings={{
        section_full: true,
        title: 'نمایشگاه‌های پیش‌رو',
        subtitle: 'بازه برگزاری، شمارش معکوس و ورود به نقشه غرفه‌ها',
      }}
    />
  )
}
