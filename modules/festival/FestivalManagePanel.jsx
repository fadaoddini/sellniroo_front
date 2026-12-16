'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import axios from 'axios'
import {
  Building2,
  CalendarRange,
  Check,
  ExternalLink,
  Grid3x3,
  ImagePlus,
  LayoutGrid,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Wrench,
  X,
} from 'lucide-react'
import Config from '@/config/config'
import { useAuth } from '@/contexts/AuthContext'
import { useModulePageContentTheme } from '@/components/layout/ModulePageShell'
import { pageContentThemeToCssVars } from '@/config/pageContentThemes'
import PersianDatePicker from '@/components/common/PersianDatePicker'
import { formatJalaliShort } from '@/utils/dateUtils'
import FestivalMatrix from '@/modules/festival/FestivalMatrix'
import FestivalServiceProvidersPanel from '@/modules/festival/FestivalServiceProvidersPanel'
import ReservationInfo from '@/modules/festival/ReservationInfo'
import styles from './FestivalManagePanel.module.css'

const EMPTY_FORM = {
  name: '',
  description: '',
  number_room: 20,
  number_width: 5,
  number_height: 4,
  start_date: '',
  end_date: '',
  delay_days: 0,
  delay_note: '',
  sponsor_ids: [],
  cover_image_url: null,
  coverFile: null,
  coverPreview: null,
}

const EMPTY_SPONSOR = {
  company_name: '',
  promo_text: '',
  phone: '',
  email: '',
  website: '',
  address: '',
  contact_info: '',
  sort_order: 0,
  is_active: true,
}

function addDaysIso(iso, days) {
  if (!iso) return ''
  const d = new Date(`${iso}T12:00:00`)
  if (Number.isNaN(d.getTime())) return ''
  d.setDate(d.getDate() + (Number(days) || 0))
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** متغیرهای تم صفحه + aliasهای پنل — برای portal بیرون از .panel */
function buildFestThemeStyle(contentTheme) {
  const page = pageContentThemeToCssVars(contentTheme) || {}
  const ink = page['--page-ink'] || '#1a2e14'
  const muted = page['--page-muted'] || '#5c6b52'
  const accent = page['--page-accent'] || '#2c481e'
  const accent2 = page['--page-accent-2'] || accent
  const line = page['--page-line'] || 'rgba(44, 72, 30, 0.14)'
  const surface = page['--page-card-bg'] || '#ffffff'
  const wash = page['--page-wash'] || '#f3f6f0'
  const mint = page['--page-mint'] || page['--page-chip-bg'] || 'rgba(44, 72, 30, 0.1)'
  const chipText = page['--page-chip-text'] || accent
  const btnBg = page['--page-btn-bg'] || accent
  const btnText = page['--page-btn-text'] || '#f4e0b8'
  return {
    ...page,
    '--fest-ink': ink,
    '--fest-muted': muted,
    '--fest-green': accent,
    '--fest-green-deep': accent2,
    '--fest-gold': accent2,
    '--fest-line': line,
    '--fest-surface': surface,
    '--fest-mist': wash,
    '--fest-mint': mint,
    '--fest-chip-text': chipText,
    '--fest-btn-bg': btnBg,
    '--fest-btn-text': btnText,
    '--fest-cream': btnText,
    '--fest-danger': '#b91c1c',
    '--font-x': "'iran_extra', Tahoma, Arial, sans-serif",
    '--font-b': "'iran_bold', Tahoma, Arial, sans-serif",
    '--font-r': "'iran', Tahoma, Arial, sans-serif",
  }
}

function formatApiError(ex, fallback) {
  const data = ex?.response?.data
  if (!data) return ex?.message || fallback
  if (typeof data === 'string') return data
  if (data.message) return data.message
  if (typeof data === 'object') {
    const parts = Object.entries(data).flatMap(([k, v]) => {
      if (Array.isArray(v)) return v.map((x) => `${k}: ${x}`)
      if (typeof v === 'string') return [`${k}: ${v}`]
      return []
    })
    if (parts.length) return parts.join(' — ')
  }
  return fallback
}

function FestivalFormDialog({
  open,
  mode = 'create',
  initial = EMPTY_FORM,
  catalogSponsors = [],
  busy,
  error,
  themeStyle,
  onClose,
  onSubmit,
  onGoSponsorsTab,
}) {
  const [form, setForm] = useState(EMPTY_FORM)

  useEffect(() => {
    if (!open) return
    if (initial.coverPreview) URL.revokeObjectURL(initial.coverPreview)
    setForm({
      name: initial.name || '',
      description: initial.description || '',
      number_room: Number(initial.number_room) || 20,
      number_width: Number(initial.number_width) || 5,
      number_height: Number(initial.number_height) || 4,
      start_date: initial.start_date || '',
      end_date: initial.end_date || '',
      delay_days: Number(initial.delay_days) || 0,
      delay_note: initial.delay_note || '',
      sponsor_ids: Array.isArray(initial.sponsor_ids)
        ? initial.sponsor_ids.map(Number)
        : [],
      cover_image_url: initial.cover_image_url || null,
      coverFile: null,
      coverPreview: null,
    })
  }, [open, initial])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, busy, onClose])

  if (!open || typeof document === 'undefined') return null

  const isEdit = mode === 'edit'
  const title = isEdit ? 'ویرایش نمایشگاه' : 'ساخت نمایشگاه جدید'
  const submitLabel = isEdit ? 'ذخیره تغییرات' : 'ایجاد نمایشگاه'
  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const toggleSponsor = (id) => {
    setForm((f) => {
      const has = f.sponsor_ids.includes(id)
      return {
        ...f,
        sponsor_ids: has
          ? f.sponsor_ids.filter((x) => x !== id)
          : [...f.sponsor_ids, id],
      }
    })
  }

  const delay = Number(form.delay_days) || 0
  const effStart = addDaysIso(form.start_date, delay)
  const effEnd = addDaysIso(form.end_date, delay)
  const activeCatalog = (catalogSponsors || []).filter((s) => s.is_active !== false)

  return createPortal(
    <div
      className={styles.dialogBackdrop}
      role="presentation"
      style={themeStyle}
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose()
      }}
    >
      <div
        className={`${styles.dialog} ${styles.dialogWide}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="fest-form-title"
      >
        <header className={styles.dialogHead}>
          <div className={styles.dialogTitle}>
            <span className={styles.dialogIcon}>
              {isEdit ? <Pencil size={16} /> : <Plus size={16} />}
            </span>
            <div>
              <h3 id="fest-form-title">{title}</h3>
              <p>مشخصات، تصویر شاخص، بازه شمسی و حامیان</p>
            </div>
          </div>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onClose}
            disabled={busy}
            aria-label="بستن"
          >
            <X size={16} />
          </button>
        </header>

        <form
          className={styles.dialogBody}
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit(form)
          }}
        >
          <label className={styles.field}>
            <span>نام نمایشگاه</span>
            <input
              required
              autoFocus
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="مثلاً نمایشگاه بهار ۱۴۰۵"
              disabled={busy}
            />
          </label>

          <label className={styles.field}>
            <span>تصویر شاخص</span>
            <label className={styles.coverDrop}>
              {(form.coverPreview || form.cover_image_url) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={form.coverPreview || form.cover_image_url}
                  alt=""
                />
              ) : (
                <span className={styles.coverDropEmpty}>
                  <ImagePlus size={22} />
                  انتخاب یا رها کردن تصویر
                </span>
              )}
              <input
                type="file"
                accept="image/*"
                disabled={busy}
                onChange={(e) => {
                  const file = e.target.files?.[0] || null
                  setForm((f) => {
                    if (f.coverPreview) URL.revokeObjectURL(f.coverPreview)
                    return {
                      ...f,
                      coverFile: file,
                      coverPreview: file ? URL.createObjectURL(file) : null,
                    }
                  })
                }}
              />
            </label>
            {(form.coverPreview || form.cover_image_url) ? (
              <button
                type="button"
                className={styles.btnSoftTiny}
                disabled={busy}
                onClick={() =>
                  setForm((f) => {
                    if (f.coverPreview) URL.revokeObjectURL(f.coverPreview)
                    return {
                      ...f,
                      coverFile: null,
                      coverPreview: null,
                      // فقط پیش‌نمایش فایل جدید را پاک می‌کند؛ تصویر ذخیره‌شده می‌ماند مگر فایل جدید بفرستید
                    }
                  })
                }
              >
                حذف پیش‌نمایش فایل جدید
              </button>
            ) : null}
          </label>

          <label className={styles.field}>
            <span>توضیح (اختیاری)</span>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="توضیح کوتاه برای برگزارکنندگان"
              disabled={busy}
            />
          </label>

          <div className={styles.fieldRow}>
            <label className={styles.field}>
              <span>تعداد غرفه</span>
              <input
                type="number"
                min={1}
                required
                value={form.number_room}
                onChange={(e) =>
                  setField('number_room', Number(e.target.value) || 1)
                }
                disabled={busy}
              />
            </label>
            <label className={styles.field}>
              <span>عرض ماتریس</span>
              <input
                type="number"
                min={1}
                required
                value={form.number_width}
                onChange={(e) =>
                  setField('number_width', Number(e.target.value) || 1)
                }
                disabled={busy}
              />
            </label>
            <label className={styles.field}>
              <span>ارتفاع ماتریس</span>
              <input
                type="number"
                min={1}
                required
                value={form.number_height}
                onChange={(e) =>
                  setField('number_height', Number(e.target.value) || 1)
                }
                disabled={busy}
              />
            </label>
          </div>

          <p className={styles.dimHint}>
            <Grid3x3 size={13} aria-hidden />
            شبکه {form.number_width}×{form.number_height} —{' '}
            {form.number_width * form.number_height} سلول
          </p>

          <section className={styles.formSection}>
            <h4 className={styles.formSectionTitle}>
              <CalendarRange size={13} />
              بازه برپایی (شمسی)
            </h4>
            <div className={styles.fieldRow2}>
              <label className={styles.field}>
                <span>شروع</span>
                <PersianDatePicker
                  value={form.start_date || ''}
                  onChange={(v) => setField('start_date', v || '')}
                  placeholder="تاریخ شروع"
                  disabled={busy}
                  zIndex={10120}
                />
              </label>
              <label className={styles.field}>
                <span>پایان</span>
                <PersianDatePicker
                  value={form.end_date || ''}
                  onChange={(v) => setField('end_date', v || '')}
                  placeholder="تاریخ پایان"
                  disabled={busy}
                  zIndex={10120}
                />
              </label>
            </div>
          </section>

          <section className={styles.formSection}>
            <h4 className={styles.formSectionTitle}>
              <CalendarRange size={13} />
              تأخیر برگزاری
            </h4>
            <div className={styles.fieldRow2}>
              <label className={styles.field}>
                <span>تعداد روز تأخیر</span>
                <input
                  type="number"
                  min={0}
                  value={form.delay_days}
                  onChange={(e) =>
                    setField('delay_days', Math.max(0, Number(e.target.value) || 0))
                  }
                  disabled={busy}
                />
              </label>
              <div className={styles.effDates}>
                <span>با احتساب تأخیر</span>
                <strong>
                  {effStart || effEnd
                    ? `${formatJalaliShort(effStart) || '—'} تا ${formatJalaliShort(effEnd) || '—'}`
                    : 'تاریخ‌ها را انتخاب کنید'}
                </strong>
              </div>
            </div>
            <label className={styles.field}>
              <span>توضیح تأخیر (اختیاری)</span>
              <textarea
                rows={2}
                value={form.delay_note}
                onChange={(e) => setField('delay_note', e.target.value)}
                placeholder="مثلاً به‌دلیل هم‌زمانی با مناسبت ملی، ۳ روز جابه‌جا شد"
                disabled={busy}
              />
            </label>
          </section>

          <section className={styles.formSection}>
            <div className={styles.formSectionHead}>
              <h4 className={styles.formSectionTitle}>
                <Building2 size={13} />
                حامیان این نمایشگاه
              </h4>
              {onGoSponsorsTab ? (
                <button
                  type="button"
                  className={styles.btnSoftTiny}
                  onClick={() => {
                    onClose()
                    onGoSponsorsTab()
                  }}
                  disabled={busy}
                >
                  مدیریت کاتالوگ
                </button>
              ) : null}
            </div>

            {!activeCatalog.length ? (
              <p className={styles.sponsorEmpty}>
                هنوز حامیی در کاتالوگ نیست. از تب «حامیان» اضافه کنید، سپس اینجا انتخاب کنید.
              </p>
            ) : (
              <div className={styles.sponsorPickGrid}>
                {activeCatalog.map((s) => {
                  const checked = form.sponsor_ids.includes(s.id)
                  return (
                    <label
                      key={s.id}
                      className={`${styles.sponsorPick} ${checked ? styles.sponsorPickOn : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={busy}
                        onChange={() => toggleSponsor(s.id)}
                      />
                      <span className={styles.sponsorPickLogo}>
                        {s.logo_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={s.logo_url} alt="" />
                        ) : (
                          <Building2 size={14} />
                        )}
                      </span>
                      <span className={styles.sponsorPickMeta}>
                        <strong>{s.company_name}</strong>
                        {s.promo_text ? <small>{s.promo_text}</small> : null}
                      </span>
                    </label>
                  )
                })}
              </div>
            )}
            {form.sponsor_ids.length ? (
              <p className={styles.hintInline}>
                {form.sponsor_ids.length} حامی انتخاب شده
              </p>
            ) : null}
          </section>

          {error ? (
            <div className={styles.dialogError} role="alert">
              {error}
            </div>
          ) : null}

          <footer className={styles.dialogFoot}>
            <button
              type="button"
              className={styles.btnGhost}
              onClick={onClose}
              disabled={busy}
            >
              انصراف
            </button>
            <button type="submit" className={styles.btnPrimary} disabled={busy}>
              {busy ? (
                <>
                  <Loader2 size={14} className={styles.spin} />
                  در حال ذخیره…
                </>
              ) : (
                <>
                  <Check size={14} />
                  {submitLabel}
                </>
              )}
            </button>
          </footer>
        </form>
      </div>
    </div>,
    document.body,
  )
}

function SponsorFormDialog({
  open,
  mode = 'create',
  initial = EMPTY_SPONSOR,
  busy,
  error,
  themeStyle,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(EMPTY_SPONSOR)
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState(null)

  useEffect(() => {
    if (!open) return
    setForm({
      company_name: initial.company_name || '',
      promo_text: initial.promo_text || '',
      phone: initial.phone || '',
      email: initial.email || '',
      website: initial.website || '',
      address: initial.address || '',
      contact_info: initial.contact_info || '',
      sort_order: Number(initial.sort_order) || 0,
      is_active: initial.is_active !== false,
    })
    setLogoFile(null)
    setLogoPreview(null)
  }, [open, initial])

  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview)
    }
  }, [logoPreview])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, busy, onClose])

  if (!open || typeof document === 'undefined') return null

  const isEdit = mode === 'edit'
  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  return createPortal(
    <div
      className={styles.dialogBackdrop}
      role="presentation"
      style={themeStyle}
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose()
      }}
    >
      <div
        className={`${styles.dialog} ${styles.dialogWide}`}
        role="dialog"
        aria-modal="true"
      >
        <header className={styles.dialogHead}>
          <div className={styles.dialogTitle}>
            <span className={styles.dialogIcon}>
              <Building2 size={16} />
            </span>
            <div>
              <h3>{isEdit ? 'ویرایش حامی' : 'حامی جدید'}</h3>
              <p>لوگو، متن تبلیغی و اطلاعات تماس شرکت</p>
            </div>
          </div>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onClose}
            disabled={busy}
            aria-label="بستن"
          >
            <X size={16} />
          </button>
        </header>

        <form
          className={styles.dialogBody}
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit({ ...form, logoFile })
          }}
        >
          <div className={styles.sponsorEditLayout}>
            <label className={styles.logoDropBig}>
              {(logoPreview || initial.logo_url) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoPreview || initial.logo_url} alt="" />
              ) : (
                <span className={styles.logoDropEmpty}>
                  <ImagePlus size={20} />
                  آپلود لوگو
                </span>
              )}
              <input
                type="file"
                accept="image/*"
                disabled={busy}
                onChange={(e) => {
                  const file = e.target.files?.[0] || null
                  if (logoPreview) URL.revokeObjectURL(logoPreview)
                  setLogoFile(file)
                  setLogoPreview(file ? URL.createObjectURL(file) : null)
                }}
              />
            </label>

            <div className={styles.sponsorEditFields}>
              <label className={styles.field}>
                <span>نام شرکت *</span>
                <input
                  required
                  autoFocus
                  value={form.company_name}
                  onChange={(e) => setField('company_name', e.target.value)}
                  disabled={busy}
                />
              </label>
              <label className={styles.field}>
                <span>متن تبلیغی</span>
                <textarea
                  rows={2}
                  value={form.promo_text}
                  onChange={(e) => setField('promo_text', e.target.value)}
                  disabled={busy}
                />
              </label>
            </div>
          </div>

          <div className={styles.fieldRow2}>
            <label className={styles.field}>
              <span>تلفن</span>
              <input
                value={form.phone}
                onChange={(e) => setField('phone', e.target.value)}
                disabled={busy}
                dir="ltr"
              />
            </label>
            <label className={styles.field}>
              <span>ایمیل</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                disabled={busy}
                dir="ltr"
              />
            </label>
          </div>
          <div className={styles.fieldRow2}>
            <label className={styles.field}>
              <span>وب‌سایت</span>
              <input
                value={form.website}
                onChange={(e) => setField('website', e.target.value)}
                disabled={busy}
                dir="ltr"
                placeholder="https://"
              />
            </label>
            <label className={styles.field}>
              <span>آدرس</span>
              <input
                value={form.address}
                onChange={(e) => setField('address', e.target.value)}
                disabled={busy}
              />
            </label>
          </div>
          <label className={styles.field}>
            <span>سایر اطلاعات تماس</span>
            <input
              value={form.contact_info}
              onChange={(e) => setField('contact_info', e.target.value)}
              disabled={busy}
              placeholder="تلگرام، اینستاگرام، فکس…"
            />
          </label>

          <label className={styles.checkRow}>
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setField('is_active', e.target.checked)}
              disabled={busy}
            />
            <span>فعال (قابل انتخاب در نمایشگاه‌ها)</span>
          </label>

          {error ? (
            <div className={styles.dialogError} role="alert">
              {error}
            </div>
          ) : null}

          <footer className={styles.dialogFoot}>
            <button
              type="button"
              className={styles.btnGhost}
              onClick={onClose}
              disabled={busy}
            >
              انصراف
            </button>
            <button type="submit" className={styles.btnPrimary} disabled={busy}>
              {busy ? (
                <>
                  <Loader2 size={14} className={styles.spin} />
                  در حال ذخیره…
                </>
              ) : (
                <>
                  <Check size={14} />
                  {isEdit ? 'ذخیره' : 'افزودن حامی'}
                </>
              )}
            </button>
          </footer>
        </form>
      </div>
    </div>,
    document.body,
  )
}

function ConfirmDeleteDialog({
  open,
  title = 'حذف',
  message,
  busy,
  error,
  themeStyle,
  onClose,
  onConfirm,
}) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, busy, onClose])

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div
      className={styles.dialogBackdrop}
      role="presentation"
      style={themeStyle}
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose()
      }}
    >
      <div className={`${styles.dialog} ${styles.dialogDanger}`} role="dialog" aria-modal="true">
        <header className={styles.dialogHead}>
          <div className={styles.dialogTitle}>
            <span className={`${styles.dialogIcon} ${styles.dialogIconDanger}`}>
              <Trash2 size={16} />
            </span>
            <div>
              <h3>{title}</h3>
              <p>این عمل قابل بازگشت نیست.</p>
            </div>
          </div>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onClose}
            disabled={busy}
            aria-label="بستن"
          >
            <X size={16} />
          </button>
        </header>
        <div className={styles.dialogBody}>
          <p className={styles.confirmText}>{message}</p>
          {error ? (
            <div className={styles.dialogError} role="alert">
              {error}
            </div>
          ) : null}
          <footer className={styles.dialogFoot}>
            <button
              type="button"
              className={styles.btnGhost}
              onClick={onClose}
              disabled={busy}
            >
              انصراف
            </button>
            <button
              type="button"
              className={styles.btnDanger}
              onClick={onConfirm}
              disabled={busy}
            >
              {busy ? (
                <>
                  <Loader2 size={14} className={styles.spin} />
                  در حال حذف…
                </>
              ) : (
                <>
                  <Trash2 size={14} />
                  حذف قطعی
                </>
              )}
            </button>
          </footer>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/**
 * پنل کامل مدیریت نمایشگاه و چیدمان غرفه
 * @param {{ embedded?: boolean, requireSuperuser?: boolean }} props
 */
export default function FestivalManagePanel({
  embedded = false,
  requireSuperuser = true,
}) {
  const { user, getAuthHeaders } = useAuth()
  const contentTheme = useModulePageContentTheme()
  const themeStyle = useMemo(
    () => buildFestThemeStyle(contentTheme),
    [contentTheme],
  )
  const isAdmin = !!(user?.is_superuser || user?.is_staff)
  const canManage = requireSuperuser ? !!user?.is_superuser : isAdmin
  const canMutate = !!user?.is_superuser || (!requireSuperuser && isAdmin)

  const [tab, setTab] = useState('festivals') // festivals | sponsors | services
  const [festivals, setFestivals] = useState([])
  const [sponsors, setSponsors] = useState([])
  const [selected, setSelected] = useState(null)
  const [matrix, setMatrix] = useState([])
  const [loadingList, setLoadingList] = useState(false)
  const [loadingSponsors, setLoadingSponsors] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [infoRoom, setInfoRoom] = useState(null)

  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState('create')
  const [formInitial, setFormInitial] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [editingId, setEditingId] = useState(null)

  const [sponsorFormOpen, setSponsorFormOpen] = useState(false)
  const [sponsorFormMode, setSponsorFormMode] = useState('create')
  const [sponsorFormInitial, setSponsorFormInitial] = useState(EMPTY_SPONSOR)
  const [sponsorEditingId, setSponsorEditingId] = useState(null)
  const [sponsorFormError, setSponsorFormError] = useState('')

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteSponsorTarget, setDeleteSponsorTarget] = useState(null)
  const [deleteError, setDeleteError] = useState('')

  const stats = useMemo(() => {
    let free = 0
    let reserved = 0
    let confirmed = 0
    let blocked = 0
    ;(matrix || []).forEach((row) => {
      ;(row || []).forEach((cell) => {
        if (!cell || cell.empty) return
        if (cell.status === 0) free += 1
        else if (cell.status === 1) reserved += 1
        else if (cell.status === 2) confirmed += 1
        else if (cell.status === 3) blocked += 1
      })
    })
    return {
      free,
      reserved,
      confirmed,
      blocked,
      total: free + reserved + confirmed + blocked,
    }
  }, [matrix])

  const loadFestivals = useCallback(async () => {
    setLoadingList(true)
    setErr('')
    try {
      const res = await axios.get(Config.endpoints.festival.list(), {
        headers: getAuthHeaders(),
      })
      const list = Array.isArray(res.data) ? res.data : res.data?.data || []
      setFestivals(list)
      setSelected((prev) => {
        if (prev && list.some((f) => f.id === prev.id)) {
          return list.find((f) => f.id === prev.id) || prev
        }
        return list[0] || null
      })
      return list
    } catch (e) {
      setErr(formatApiError(e, 'خواندن نمایشگاه‌ها ناموفق بود'))
      return []
    } finally {
      setLoadingList(false)
    }
  }, [getAuthHeaders])

  const loadSponsors = useCallback(async () => {
    setLoadingSponsors(true)
    try {
      const res = await axios.get(Config.endpoints.festival.sponsorsCatalog(), {
        headers: getAuthHeaders(),
      })
      const list = Array.isArray(res.data) ? res.data : res.data?.data || []
      setSponsors(list)
      return list
    } catch (e) {
      setErr(formatApiError(e, 'خواندن حامیان ناموفق بود'))
      return []
    } finally {
      setLoadingSponsors(false)
    }
  }, [getAuthHeaders])

  const loadMatrix = useCallback(
    async (festivalId) => {
      if (!festivalId) {
        setMatrix([])
        return
      }
      try {
        const res = await axios.get(Config.endpoints.festival.matrix(festivalId), {
          headers: getAuthHeaders(),
        })
        setMatrix(res.data.matrix || [])
      } catch (e) {
        setErr(formatApiError(e, 'خواندن ماتریس ناموفق بود'))
      }
    },
    [getAuthHeaders],
  )

  useEffect(() => {
    if (!canManage) return
    loadFestivals()
    loadSponsors()
  }, [canManage, loadFestivals, loadSponsors])

  useEffect(() => {
    if (selected?.id) loadMatrix(selected.id)
  }, [selected?.id, loadMatrix])

  const openCreate = () => {
    setFormMode('create')
    setFormInitial({ ...EMPTY_FORM, sponsor_ids: [] })
    setEditingId(null)
    setFormError('')
    setFormOpen(true)
  }

  const openEdit = (festival) => {
    setFormMode('edit')
    setFormInitial({
      name: festival.name || '',
      description: festival.description || '',
      number_room: festival.number_room || 20,
      number_width: festival.number_width || 5,
      number_height: festival.number_height || 4,
      start_date: festival.start_date || '',
      end_date: festival.end_date || '',
      delay_days: festival.delay_days || 0,
      delay_note: festival.delay_note || '',
      sponsor_ids: (festival.sponsors || []).map((s) => s.id),
      cover_image_url: festival.cover_image_url || null,
      coverFile: null,
      coverPreview: null,
    })
    setEditingId(festival.id)
    setFormError('')
    setFormOpen(true)
  }

  const submitForm = async (form) => {
    if (!canMutate) return
    setBusy(true)
    setFormError('')
    setMsg('')
    try {
      const fd = new FormData()
      fd.append('name', form.name.trim())
      fd.append('description', form.description || '')
      fd.append('number_room', String(Number(form.number_room) || 1))
      fd.append('number_width', String(Number(form.number_width) || 1))
      fd.append('number_height', String(Number(form.number_height) || 1))
      if (form.start_date) fd.append('start_date', form.start_date)
      if (form.end_date) fd.append('end_date', form.end_date)
      fd.append('delay_days', String(Math.max(0, Number(form.delay_days) || 0)))
      fd.append('delay_note', form.delay_note || '')
      fd.append(
        'sponsor_ids_json',
        JSON.stringify(Array.isArray(form.sponsor_ids) ? form.sponsor_ids : []),
      )
      if (form.coverFile) fd.append('cover_image', form.coverFile)

      const headers = {
        ...getAuthHeaders(),
        'Content-Type': 'multipart/form-data',
      }
      let festivalId = editingId
      if (formMode === 'edit' && editingId) {
        await axios.put(
          Config.endpoints.festival.detail(editingId),
          fd,
          { headers },
        )
        festivalId = editingId
        setMsg('نمایشگاه به‌روزرسانی شد')
      } else {
        const res = await axios.post(Config.endpoints.festival.list(), fd, {
          headers,
        })
        festivalId = res.data?.id
        setMsg('نمایشگاه ساخته شد')
      }
      setFormOpen(false)
      const list = await loadFestivals()
      if (festivalId) {
        const fresh = (list || []).find((f) => f.id === festivalId)
        if (fresh) setSelected(fresh)
      }
    } catch (ex) {
      setFormError(
        formatApiError(
          ex,
          formMode === 'edit' ? 'ویرایش ناموفق بود' : 'ساخت نمایشگاه ناموفق بود',
        ),
      )
    } finally {
      setBusy(false)
    }
  }

  const openCreateSponsor = () => {
    setSponsorFormMode('create')
    setSponsorFormInitial(EMPTY_SPONSOR)
    setSponsorEditingId(null)
    setSponsorFormError('')
    setSponsorFormOpen(true)
  }

  const openEditSponsor = (s) => {
    setSponsorFormMode('edit')
    setSponsorFormInitial(s)
    setSponsorEditingId(s.id)
    setSponsorFormError('')
    setSponsorFormOpen(true)
  }

  const submitSponsor = async (data) => {
    if (!canMutate) return
    setBusy(true)
    setSponsorFormError('')
    setMsg('')
    try {
      const fd = new FormData()
      fd.append('company_name', (data.company_name || '').trim())
      fd.append('promo_text', data.promo_text || '')
      fd.append('phone', data.phone || '')
      fd.append('email', data.email || '')
      if (data.website) fd.append('website', data.website)
      fd.append('address', data.address || '')
      fd.append('contact_info', data.contact_info || '')
      fd.append('sort_order', String(Number(data.sort_order) || 0))
      fd.append('is_active', data.is_active ? 'true' : 'false')
      if (data.logoFile) fd.append('logo', data.logoFile)

      const headers = {
        ...getAuthHeaders(),
        'Content-Type': 'multipart/form-data',
      }
      if (sponsorFormMode === 'edit' && sponsorEditingId) {
        await axios.put(
          Config.endpoints.festival.sponsorCatalogItem(sponsorEditingId),
          fd,
          { headers },
        )
        setMsg('حامی به‌روزرسانی شد')
      } else {
        await axios.post(Config.endpoints.festival.sponsorsCatalog(), fd, {
          headers,
        })
        setMsg('حامی افزوده شد')
      }
      setSponsorFormOpen(false)
      await loadSponsors()
      await loadFestivals()
    } catch (ex) {
      setSponsorFormError(formatApiError(ex, 'ذخیره حامی ناموفق بود'))
    } finally {
      setBusy(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget?.id || !canMutate) return
    setBusy(true)
    setDeleteError('')
    setMsg('')
    try {
      await axios.delete(Config.endpoints.festival.detail(deleteTarget.id), {
        headers: getAuthHeaders(),
      })
      setMsg(`«${deleteTarget.name}» حذف شد`)
      setDeleteTarget(null)
      if (selected?.id === deleteTarget.id) {
        setSelected(null)
        setMatrix([])
      }
      await loadFestivals()
    } catch (ex) {
      setDeleteError(formatApiError(ex, 'حذف نمایشگاه ناموفق بود'))
    } finally {
      setBusy(false)
    }
  }

  const confirmDeleteSponsor = async () => {
    if (!deleteSponsorTarget?.id || !canMutate) return
    setBusy(true)
    setDeleteError('')
    setMsg('')
    try {
      await axios.delete(
        Config.endpoints.festival.sponsorCatalogItem(deleteSponsorTarget.id),
        { headers: getAuthHeaders() },
      )
      setMsg(`حامی «${deleteSponsorTarget.company_name}» حذف شد`)
      setDeleteSponsorTarget(null)
      await loadSponsors()
      await loadFestivals()
    } catch (ex) {
      setDeleteError(formatApiError(ex, 'حذف حامی ناموفق بود'))
    } finally {
      setBusy(false)
    }
  }

  if (!canManage) {
    return (
      <div className={styles.panel}>
        <div className={styles.locked}>
          <LayoutGrid size={22} aria-hidden />
          <h3>دسترسی مدیریت محدود است</h3>
          <p>فقط برگزارکننده و مدیر کل می‌توانند نمایشگاه و غرفه‌ها را مدیریت کنند.</p>
        </div>
      </div>
    )
  }

  return (
    <div
      className={styles.panel}
      data-embedded={embedded ? '1' : '0'}
      style={themeStyle}
    >
      <div className={styles.toolbar}>
        <div className={styles.toolbarTitle}>
          <span className={styles.toolbarBadge}>
            <LayoutGrid size={15} />
          </span>
          <div>
            <h2>مدیریت غرفه نمایشگاهی</h2>
            <p>نمایشگاه‌ها، چیدمان غرفه و کاتالوگ حامیان</p>
          </div>
        </div>
        <div className={styles.toolbarActions}>
          <Link href="/festival" className={styles.btnSoft}>
            <ExternalLink size={14} />
            صفحه عمومی
          </Link>
          <button
            type="button"
            className={styles.btnSoft}
            onClick={() => {
              loadFestivals()
              loadSponsors()
            }}
            disabled={loadingList || loadingSponsors || busy}
          >
            <RefreshCw
              size={14}
              className={loadingList || loadingSponsors ? styles.spin : undefined}
            />
            بروزرسانی
          </button>
          {canMutate && tab === 'festivals' ? (
            <button type="button" className={styles.btnPrimary} onClick={openCreate}>
              <Plus size={15} />
              ساخت نمایشگاه
            </button>
          ) : null}
          {canMutate && tab === 'sponsors' ? (
            <button
              type="button"
              className={styles.btnPrimary}
              onClick={openCreateSponsor}
            >
              <Plus size={15} />
              حامی جدید
            </button>
          ) : null}
        </div>
      </div>

      <div className={styles.tabs} role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'festivals'}
          className={tab === 'festivals' ? styles.tabActive : styles.tab}
          onClick={() => setTab('festivals')}
        >
          <LayoutGrid size={14} />
          نمایشگاه‌ها
          <em>{festivals.length}</em>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'sponsors'}
          className={tab === 'sponsors' ? styles.tabActive : styles.tab}
          onClick={() => setTab('sponsors')}
        >
          <Building2 size={14} />
          حامیان
          <em>{sponsors.length}</em>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'services'}
          className={tab === 'services' ? styles.tabActive : styles.tab}
          onClick={() => setTab('services')}
        >
          <Wrench size={14} />
          خدمات‌دهندگان
        </button>
      </div>

      {err ? (
        <div className={styles.alert} role="alert">
          {err}
        </div>
      ) : null}
      {msg ? (
        <div className={styles.ok} role="status">
          <Check size={14} />
          {msg}
        </div>
      ) : null}

      {tab === 'festivals' ? (
        <>
          <div className={styles.statStrip}>
            <div>
              <strong>{festivals.length}</strong>
              <span>نمایشگاه</span>
            </div>
            <div>
              <strong>{stats.total}</strong>
              <span>غرفه</span>
            </div>
            <div>
              <strong>{stats.free}</strong>
              <span>آزاد</span>
            </div>
            <div>
              <strong>{stats.reserved}</strong>
              <span>موقت</span>
            </div>
            <div>
              <strong>{stats.confirmed}</strong>
              <span>قطعی</span>
            </div>
          </div>

          <div className={styles.layout}>
            <aside className={styles.listPane}>
              <div className={styles.listHead}>
                <h3>نمایشگاه‌ها</h3>
                <span>{festivals.length}</span>
              </div>

              {loadingList && !festivals.length ? (
                <div className={styles.listEmpty}>
                  <Loader2 size={18} className={styles.spin} />
                  در حال بارگذاری…
                </div>
              ) : null}

              {!loadingList && !festivals.length ? (
                <div className={styles.listEmpty}>
                  <LayoutGrid size={20} aria-hidden />
                  <p>هنوز نمایشگاهی ندارید</p>
                  {canMutate ? (
                    <button type="button" className={styles.btnPrimary} onClick={openCreate}>
                      <Plus size={14} />
                      ساخت اولین نمایشگاه
                    </button>
                  ) : null}
                </div>
              ) : null}

              <ul className={styles.festList}>
                {festivals.map((f) => {
                  const active = selected?.id === f.id
                  return (
                    <li key={f.id}>
                      <button
                        type="button"
                        className={active ? styles.festItemActive : styles.festItem}
                        onClick={() => setSelected(f)}
                      >
                        {f.cover_image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={f.cover_image_url}
                            alt=""
                            className={styles.festItemThumb}
                          />
                        ) : null}
                        <span className={styles.festItemMain}>
                          <strong>{f.name}</strong>
                          <small>
                            {f.number_width}×{f.number_height}
                            {f.rooms_count != null ? ` · ${f.rooms_count} غرفه` : ''}
                            {f.sponsors_count
                              ? ` · ${f.sponsors_count} حامی`
                              : ''}
                          </small>
                          {f.effective_start || f.start_date ? (
                            <small className={styles.festItemDates}>
                              {formatJalaliShort(f.effective_start || f.start_date)}
                              {' — '}
                              {formatJalaliShort(f.effective_end || f.end_date) || '—'}
                              {f.delay_days > 0 ? ` · تأخیر ${f.delay_days} روز` : ''}
                            </small>
                          ) : null}
                        </span>
                      </button>
                      {canMutate ? (
                        <div className={styles.festItemActions}>
                          <button
                            type="button"
                            className={styles.iconBtn}
                            title="ویرایش"
                            aria-label="ویرایش"
                            onClick={() => openEdit(f)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                            title="حذف"
                            aria-label="حذف"
                            onClick={() => {
                              setDeleteError('')
                              setDeleteTarget(f)
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            </aside>

            <section className={styles.matrixPane}>
              {selected ? (
                <>
                  <div className={styles.matrixHead}>
                    <div>
                      <h3>
                        <Grid3x3 size={15} aria-hidden />
                        چیدمان — {selected.name}
                      </h3>
                      <p>
                        روی سلول خالی کلیک کنید تا غرفه بسازید؛ روی غرفه رزروشده برای تایید/رد.
                        {selected.effective_start || selected.start_date
                          ? ` · برپایی: ${formatJalaliShort(selected.effective_start || selected.start_date)} تا ${formatJalaliShort(selected.effective_end || selected.end_date) || '—'}`
                          : ''}
                        {selected.delay_days > 0
                          ? ` (تأخیر ${selected.delay_days} روز)`
                          : ''}
                      </p>
                    </div>
                    {canMutate ? (
                      <button
                        type="button"
                        className={styles.btnSoft}
                        onClick={() => openEdit(selected)}
                      >
                        <Pencil size={13} />
                        ویرایش مشخصات
                      </button>
                    ) : null}
                  </div>
                  <FestivalMatrix
                    matrix={matrix}
                    width={selected.number_width}
                    height={selected.number_height}
                    festivalId={selected.id}
                    onRoomAdded={() => loadMatrix(selected.id)}
                    onRoomClick={(room) => {
                      if (room?.status === 1 || room?.status === 2) setInfoRoom(room)
                    }}
                  />
                </>
              ) : (
                <div className={styles.hint}>
                  <LayoutGrid size={22} aria-hidden />
                  <p>یک نمایشگاه از لیست انتخاب کنید یا نمایشگاه جدید بسازید.</p>
                  {canMutate ? (
                    <button type="button" className={styles.btnPrimary} onClick={openCreate}>
                      <Plus size={14} />
                      ساخت نمایشگاه
                    </button>
                  ) : null}
                </div>
              )}
            </section>
          </div>
        </>
      ) : tab === 'sponsors' ? (
        <div className={styles.sponsorsPane}>
          <div className={styles.listHead}>
            <h3>کاتالوگ حامیان</h3>
            <span>{sponsors.length}</span>
          </div>
          <p className={styles.sponsorsHint}>
            حامیان را اینجا بسازید؛ هنگام ایجاد/ویرایش نمایشگاه مشخص کنید کدام‌ها در آن نمایشگاه حضور دارند.
          </p>

          {loadingSponsors && !sponsors.length ? (
            <div className={styles.listEmpty}>
              <Loader2 size={18} className={styles.spin} />
              در حال بارگذاری…
            </div>
          ) : null}

          {!loadingSponsors && !sponsors.length ? (
            <div className={styles.listEmpty}>
              <Building2 size={20} aria-hidden />
              <p>کاتالوگ خالی است</p>
              {canMutate ? (
                <button
                  type="button"
                  className={styles.btnPrimary}
                  onClick={openCreateSponsor}
                >
                  <Plus size={14} />
                  افزودن اولین حامی
                </button>
              ) : null}
            </div>
          ) : null}

          <div className={styles.sponsorCatalogGrid}>
            {sponsors.map((s) => (
              <article
                key={s.id}
                className={`${styles.sponsorCatalogCard} ${!s.is_active ? styles.sponsorCatalogCardOff : ''}`}
              >
                <div className={styles.sponsorCatalogLogo}>
                  {s.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={s.logo_url} alt={s.company_name} />
                  ) : (
                    <Building2 size={22} />
                  )}
                </div>
                <div className={styles.sponsorCatalogBody}>
                  <strong>{s.company_name}</strong>
                  {s.promo_text ? <p>{s.promo_text}</p> : null}
                  <small>
                    {[s.phone, s.email, s.website].filter(Boolean).join(' · ') || 'بدون تماس'}
                    {s.festivals_count
                      ? ` · ${s.festivals_count} نمایشگاه`
                      : ''}
                    {!s.is_active ? ' · غیرفعال' : ''}
                  </small>
                </div>
                {canMutate ? (
                  <div className={styles.festItemActions}>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => openEditSponsor(s)}
                      aria-label="ویرایش"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                      onClick={() => {
                        setDeleteError('')
                        setDeleteSponsorTarget(s)
                      }}
                      aria-label="حذف"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      ) : (
        <FestivalServiceProvidersPanel
          canMutate={canMutate}
          getAuthHeaders={getAuthHeaders}
          themeStyle={themeStyle}
          onMessage={(text) => {
            setErr('')
            setMsg(text)
          }}
          onError={(text) => {
            setMsg('')
            setErr(text)
          }}
        />
      )}

      <FestivalFormDialog
        open={formOpen}
        mode={formMode}
        initial={formInitial}
        catalogSponsors={sponsors}
        busy={busy}
        error={formError}
        themeStyle={themeStyle}
        onClose={() => {
          if (!busy) setFormOpen(false)
        }}
        onSubmit={submitForm}
        onGoSponsorsTab={() => setTab('sponsors')}
      />

      <SponsorFormDialog
        open={sponsorFormOpen}
        mode={sponsorFormMode}
        initial={sponsorFormInitial}
        busy={busy}
        error={sponsorFormError}
        themeStyle={themeStyle}
        onClose={() => {
          if (!busy) setSponsorFormOpen(false)
        }}
        onSubmit={submitSponsor}
      />

      <ConfirmDeleteDialog
        open={!!deleteTarget}
        title="حذف نمایشگاه"
        message={
          <>
            آیا از حذف «<strong>{deleteTarget?.name}</strong>» مطمئن هستید؟ غرفه‌ها و رزروها هم پاک می‌شوند.
          </>
        }
        busy={busy}
        error={deleteError}
        themeStyle={themeStyle}
        onClose={() => {
          if (!busy) setDeleteTarget(null)
        }}
        onConfirm={confirmDelete}
      />

      <ConfirmDeleteDialog
        open={!!deleteSponsorTarget}
        title="حذف حامی"
        message={
          <>
            آیا از حذف «<strong>{deleteSponsorTarget?.company_name}</strong>» از کاتالوگ مطمئن هستید؟
            از همه نمایشگاه‌ها هم جدا می‌شود.
          </>
        }
        busy={busy}
        error={deleteError}
        themeStyle={themeStyle}
        onClose={() => {
          if (!busy) setDeleteSponsorTarget(null)
        }}
        onConfirm={confirmDeleteSponsor}
      />

      {infoRoom ? (
        <ReservationInfo
          room={infoRoom}
          onClose={() => {
            setInfoRoom(null)
            if (selected?.id) loadMatrix(selected.id)
          }}
        />
      ) : null}
    </div>
  )
}
