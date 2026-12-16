'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import axios from 'axios'
import {
  ArrowRight,
  CalendarRange,
  Compass,
  GraduationCap,
  LayoutGrid,
  Loader2,
} from 'lucide-react'
import Config from '@/config/config'
import { useAuth } from '@/contexts/AuthContext'
import ModuleGate from '@/components/modules/ModuleGate'
import ModulePageShell from '@/components/layout/ModulePageShell'
import GuidedTour, { useGuidedTour } from '@/components/Admin/GuidedTour'
import { SITE_MODULE_KEYS } from '@/config/siteModules'
import {
  FESTIVAL_RESERVE_TOUR_STEPS,
  FESTIVAL_RESERVE_TOUR_STORAGE_KEY,
} from '@/config/festivalReserveTour'
import { formatJalaliShort } from '@/utils/dateUtils'
import FestivalMatrix from '@/modules/festival/FestivalMatrix'
import FestivalMatrixView from '@/modules/festival/FestivalMatrixView'
import RegisterUserFestival from '@/modules/festival/RegisterUserFestival'
import ReservationInfo from '@/modules/festival/ReservationInfo'
import {
  festivalEndIso,
  festivalStartIso,
  getFestivalScheduleStatus,
} from '@/modules/festival/festivalSchedule'
import styles from '@/modules/festival/festival.module.css'

function statusLabel(status) {
  if (status === 'live') return 'در حال برگزاری'
  if (status === 'upcoming') return 'پیش‌رو'
  if (status === 'past') return 'پایان‌یافته'
  return 'بدون تاریخ'
}

function BoothCapacityCard({ festival }) {
  const stats = festival?.booth_stats
  if (!stats || !stats.capacity) return null

  const pct = Math.max(0, Math.min(100, Number(stats.percent_taken) || 0))
  const available = Number(stats.available) || 0
  const taken = Number(stats.taken) || 0
  const capacity = Number(stats.capacity) || 0

  return (
    <div
      className={styles.capacityCard}
      data-tour="fest-capacity"
      aria-label="ظرفیت غرفه‌ها"
    >
      <div className={styles.capacityHead}>
        <span className={styles.capacityAvail}>
          <strong>{available.toLocaleString('fa-IR')}</strong>
          <em>قابل رزرو</em>
        </span>
        <span className={styles.capacityPct}>
          {pct.toLocaleString('fa-IR')}٪ پر
        </span>
      </div>
      <div
        className={styles.capacityTrack}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <span className={styles.capacityFill} style={{ width: `${pct}%` }} />
      </div>
      <div className={styles.capacityFoot}>
        <span>
          رزرو/قطعی <b>{taken.toLocaleString('fa-IR')}</b>
          <i> از {capacity.toLocaleString('fa-IR')}</i>
        </span>
        <span>
          مانده <b>{available.toLocaleString('fa-IR')}</b>
        </span>
      </div>
    </div>
  )
}

function FestivalDetailInner() {
  const params = useParams()
  const festivalId = Number(params?.id)
  const { user, isAuthenticated } = useAuth()
  const isAdmin = !!(user?.is_superuser || user?.is_staff)
  const isSuper = !!user?.is_superuser

  const [festival, setFestival] = useState(null)
  const [matrix, setMatrix] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [room, setRoom] = useState(null)
  const [showReservationInfo, setShowReservationInfo] = useState(false)
  /** مدیر می‌تواند نمای کاربر را برای تست مسیر رزرو ببیند */
  const [previewAsUser, setPreviewAsUser] = useState(false)
  const [tourDemo, setTourDemo] = useState(false)

  const load = useCallback(async () => {
    if (!festivalId) return
    setLoading(true)
    setError('')
    try {
      const [detailRes, matrixRes] = await Promise.all([
        axios.get(Config.endpoints.festival.detail(festivalId)),
        axios.get(Config.endpoints.festival.matrix(festivalId)),
      ])
      setFestival(detailRes.data)
      setMatrix(matrixRes.data?.matrix || [])
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'نمایشگاه یافت نشد')
      setFestival(null)
      setMatrix([])
    } finally {
      setLoading(false)
    }
  }, [festivalId])

  useEffect(() => {
    load()
  }, [load])

  const tour = useGuidedTour(FESTIVAL_RESERVE_TOUR_STEPS)
  const showUserMatrix = !isAdmin || previewAsUser

  const firstFreeBooth = useMemo(() => {
    for (const row of matrix || []) {
      for (const cell of row || []) {
        if (
          cell &&
          !cell.empty &&
          (cell.cell_kind || 'booth') === 'booth' &&
          cell.status === 0
        ) {
          return cell
        }
      }
    }
    return null
  }, [matrix])

  const startTour = useCallback(() => {
    if (isAdmin) setPreviewAsUser(true)
    // بعد از سوییچ به نمای کاربر، ماتریس و سلول‌های آزاد آماده هایلایت شوند
    window.setTimeout(() => tour.start(), isAdmin ? 80 : 0)
  }, [isAdmin, tour])

  useEffect(() => {
    if (loading || !festival) return undefined
    try {
      if (localStorage.getItem(FESTIVAL_RESERVE_TOUR_STORAGE_KEY)) return undefined
    } catch {
      return undefined
    }
    const t = window.setTimeout(() => {
      startTour()
      try {
        localStorage.setItem(FESTIVAL_RESERVE_TOUR_STORAGE_KEY, '1')
      } catch {
        /* ignore */
      }
    }, 650)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, festival?.id])

  const activeTourStep = tour.open ? tour.steps[tour.stepIndex] : null

  useEffect(() => {
    if (!tour.open) {
      if (tourDemo) {
        setTourDemo(false)
        setRoom(null)
        setShowReservationInfo(false)
      }
      return
    }
    const s = tour.steps[tour.stepIndex]
    if (s?.openForm) {
      const booth = firstFreeBooth
      if (booth) {
        setTourDemo(true)
        setShowReservationInfo(false)
        setRoom(booth)
      }
      return
    }
    if (tourDemo) {
      setTourDemo(false)
      setRoom(null)
    }
  }, [tour.open, tour.stepIndex, tour.steps, firstFreeBooth, tourDemo])

  const scheduleStatus = useMemo(
    () => (festival ? getFestivalScheduleStatus(festival) : 'undated'),
    [festival],
  )

  const dateLine = useMemo(() => {
    if (!festival) return ''
    const s = festivalStartIso(festival)
    const e = festivalEndIso(festival)
    if (!s && !e) return ''
    return `${formatJalaliShort(s) || '—'} تا ${formatJalaliShort(e) || '—'}`
  }, [festival])

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingRow}>
          <Loader2 size={18} className={styles.spin} />
          در حال بارگذاری نقشه غرفه‌ها…
        </div>
      </div>
    )
  }

  if (error || !festival) {
    return (
      <div className={styles.container}>
        <div className={styles.alert} role="alert">
          {error || 'نمایشگاه یافت نشد'}
        </div>
        <Link href="/festival" className={styles.backLink}>
          <ArrowRight size={14} />
          بازگشت به لیست نمایشگاه‌ها
        </Link>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.guideBar} data-tour="fest-guide">
        <div className={styles.guideCopy}>
          <span className={styles.guideIcon} aria-hidden>
            <Compass size={18} strokeWidth={2.2} />
          </span>
          <div>
            <p className={styles.guideEyebrow}>آموزش رزرو غرفه</p>
            <h3 className={styles.guideTitle}>از انتخاب غرفه تا ارسال فیش — مرحله‌به‌مرحله</h3>
          </div>
        </div>
        <div className={styles.guideActions}>
          {isAdmin ? (
            <div className={styles.viewModeSeg} role="group" aria-label="حالت نمایش">
              <button
                type="button"
                className={`${styles.viewModeBtn} ${!previewAsUser ? styles.viewModeOn : ''}`}
                onClick={() => setPreviewAsUser(false)}
              >
                نمای مدیر
              </button>
              <button
                type="button"
                className={`${styles.viewModeBtn} ${previewAsUser ? styles.viewModeOn : ''}`}
                onClick={() => setPreviewAsUser(true)}
              >
                نمای کاربر
              </button>
            </div>
          ) : null}
          <button
            type="button"
            className={styles.guideBtn}
            onClick={startTour}
            aria-label="شروع تور راهنمای رزرو غرفه"
          >
            <GraduationCap size={16} strokeWidth={2.3} aria-hidden />
            راهنمای رزرو
          </button>
        </div>
      </div>

      {isAdmin && previewAsUser ? (
        <div className={styles.previewBanner} role="status">
          در حال مشاهده مسیر رزرو از نگاه کاربر هستید — ویرایش نقشه غیرفعال است.
        </div>
      ) : null}

      <header className={styles.header} data-tour="fest-header">
        <div className={styles.headerAvatar} aria-hidden={!festival.cover_image_url}>
          {festival.cover_image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={festival.cover_image_url} alt={festival.name} />
          ) : (
            <span className={styles.headerAvatarFallback}>
              <LayoutGrid size={28} />
            </span>
          )}
        </div>

        <div className={styles.headerMain}>
          <Link href="/festival" className={styles.backOnDark}>
            <ArrowRight size={14} />
            همه نمایشگاه‌ها
          </Link>
          <div className={styles.headerTitleRow}>
            <h1>{festival.name}</h1>
            <span
              className={[
                styles.statusChip,
                scheduleStatus === 'live' ? styles.statusLive : '',
                scheduleStatus === 'upcoming' ? styles.statusUpcoming : '',
                scheduleStatus === 'past' ? styles.statusPast : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {statusLabel(scheduleStatus)}
            </span>
          </div>
          {festival.description ? <p>{festival.description}</p> : null}
          {dateLine ? (
            <p className={styles.headerMeta}>
              <CalendarRange size={13} />
              {dateLine}
              {festival.delay_days > 0 ? ` · تأخیر ${festival.delay_days} روز` : ''}
            </p>
          ) : null}
        </div>

        <div className={styles.headerSide}>
          <BoothCapacityCard festival={festival} />
          {isSuper ? (
            <Link href="/profile?tab=manage" className={styles.manageLink}>
              مدیریت در پروفایل
            </Link>
          ) : isAdmin ? (
            <Link href="/festival-manage" className={styles.manageLink}>
              مدیریت نمایشگاه
            </Link>
          ) : null}
        </div>
      </header>

      <section className={styles.boardSection} data-tour="fest-board">
        <div className={styles.boardHead}>
          <h2>
            <LayoutGrid size={15} />
            نقشه غرفه‌ها
          </h2>
          <p>روی غرفه سبز (آزاد) بزنید تا رزرو کنید</p>
        </div>

        {matrix?.length ? (
          !showUserMatrix ? (
            <FestivalMatrix
              matrix={matrix}
              width={festival.number_width}
              height={festival.number_height}
              festivalId={festival.id}
              fillWidth
              onRoomAdded={load}
              onRoomClick={(r) => {
                setRoom(r)
                if (r?.status === 1 || r?.status === 2) setShowReservationInfo(true)
              }}
            />
          ) : (
            <FestivalMatrixView
              matrix={matrix}
              width={festival.number_width}
              height={festival.number_height}
              variant="widget"
              onRoomSelect={(r) => {
                if (!isAuthenticated && !previewAsUser) {
                  alert('برای رزرو غرفه باید ابتدا وارد سامانه شوید.')
                  return
                }
                if (tourDemo) return
                setTourDemo(false)
                setShowReservationInfo(false)
                setRoom(r)
              }}
            />
          )
        ) : (
          <div className={styles.empty}>هنوز غرفه‌ای برای این نمایشگاه چیده نشده است.</div>
        )}
      </section>

      {festival.sponsors?.length ? (
        <div className={styles.sponsorsStrip} data-tour="fest-sponsors">
          <span className={styles.sponsorsStripLabel}>حامیان</span>
          <div className={styles.sponsorsStripList}>
            {festival.sponsors.map((s) => (
              <div key={s.id} className={styles.sponsorChip} title={s.promo_text || s.company_name}>
                {s.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.logo_url} alt={s.company_name} />
                ) : null}
                <strong>{s.company_name}</strong>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {room && !showReservationInfo ? (
        <RegisterUserFestival
          selectedRoom={room}
          festivalId={festival.id}
          tourPreview={tourDemo}
          tourStep={
            tourDemo && activeTourStep?.formStep != null
              ? activeTourStep.formStep
              : null
          }
          onRegistrationComplete={() => {
            setRoom(null)
            setTourDemo(false)
            load()
          }}
          onClose={() => {
            if (tourDemo) return
            setRoom(null)
          }}
        />
      ) : null}

      {showReservationInfo && room ? (
        <ReservationInfo
          room={room}
          onClose={() => {
            setShowReservationInfo(false)
            setRoom(null)
            load()
          }}
        />
      ) : null}

      <GuidedTour
        open={tour.open}
        steps={tour.steps}
        stepIndex={tour.stepIndex}
        onStepChange={tour.setStepIndex}
        onClose={tour.close}
        theme="festival"
      />
    </div>
  )
}

export default function FestivalDetailPage() {
  return (
    <ModuleGate moduleKey={SITE_MODULE_KEYS.FESTIVAL} notFoundWhenInactive>
      <ModulePageShell pageKey="festival">
        <FestivalDetailInner />
      </ModulePageShell>
    </ModuleGate>
  )
}
