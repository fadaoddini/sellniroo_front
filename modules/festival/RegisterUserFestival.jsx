'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import axios from 'axios'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ClipboardList,
  FileImage,
  ImagePlus,
  Loader2,
  Trash2,
  User,
  X,
} from 'lucide-react'
import Config from '@/config/config'
import { useAuth } from '@/contexts/AuthContext'
import { useModulePageContentTheme } from '@/components/layout/ModulePageShell'
import { pageContentThemeToCssVars } from '@/config/pageContentThemes'
import styles from './registerUserFestival.module.css'

const STEPS = [
  { id: 'booth', label: 'غرفه', icon: ClipboardList },
  { id: 'personal', label: 'شخصی', icon: User },
  { id: 'business', label: 'کسب‌وکار', icon: Building2 },
  { id: 'receipt', label: 'فیش', icon: FileImage },
]

const MAX_FILE_BYTES = 5 * 1024 * 1024
const ACCEPT_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']

function formatPrice(value) {
  const raw = String(value ?? '')
    .split(/[.]/)[0]
    .replace(/[^\d]/g, '')
  if (!raw) return '—'
  return `${raw.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} تومان`
}

function formatMetraj(value) {
  if (value == null || value === '') return '—'
  const n = Number(value)
  if (Number.isNaN(n)) return String(value)
  const fixed = Math.round(n * 10) / 10
  const [intPart, dec] = String(fixed).split('.')
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return dec != null ? `${grouped}.${dec} م²` : `${grouped} م²`
}

function formatFileSize(bytes) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function RegisterUserFestival({
  selectedRoom,
  festivalId,
  onRegistrationComplete,
  onClose,
  tourStep = null,
  tourPreview = false,
}) {
  const { user, getAuthHeaders } = useAuth()
  const contentTheme = useModulePageContentTheme()
  const themeStyle = useMemo(
    () => pageContentThemeToCssVars(contentTheme) || undefined,
    [contentTheme],
  )
  const fileInputRef = useRef(null)
  const previewUrlRef = useRef(null)

  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    national_code: '',
    phone: '',
    address: '',
    company_name: '',
    company_registration_number: '',
    activity_type: '',
    receipt_image: null,
    description: '',
  })

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !loading && !tourPreview) onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [loading, onClose, tourPreview])

  useEffect(() => {
    if (tourStep == null || Number.isNaN(Number(tourStep))) return
    const next = Math.max(0, Math.min(STEPS.length - 1, Number(tourStep)))
    setStep(next)
    setError('')
  }, [tourStep])

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    }
  }, [])

  const setField = useCallback((name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError('')
  }, [])

  const applyFile = useCallback((file) => {
    if (!file) return
    if (file.size > MAX_FILE_BYTES) {
      setError('حجم فایل نباید بیشتر از ۵ مگابایت باشد.')
      return
    }
    const okType =
      ACCEPT_TYPES.includes(file.type) ||
      /\.(jpe?g|png|webp|gif|pdf)$/i.test(file.name || '')
    if (!okType) {
      setError('فقط تصویر (JPG/PNG/WebP) یا PDF مجاز است.')
      return
    }
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    const isImage = file.type.startsWith('image/')
    const url = isImage ? URL.createObjectURL(file) : null
    previewUrlRef.current = url
    setPreviewUrl(url)
    setFormData((prev) => ({ ...prev, receipt_image: file }))
    setError('')
  }, [])

  const clearFile = useCallback(() => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = null
    setPreviewUrl(null)
    setFormData((prev) => ({ ...prev, receipt_image: null }))
    if (fileInputRef.current) fileInputRef.current.value = ''
  }, [])

  const validateStep = useCallback(
    (index) => {
      if (index === 1) {
        if (!formData.first_name.trim()) return 'نام را وارد کنید.'
        if (!formData.last_name.trim()) return 'نام خانوادگی را وارد کنید.'
        if (!/^\d{10}$/.test(formData.national_code.trim()))
          return 'کد ملی باید ۱۰ رقم باشد.'
        if (!formData.phone.trim()) return 'تلفن را وارد کنید.'
        if (!formData.address.trim()) return 'آدرس را وارد کنید.'
      }
      if (index === 3) {
        if (!formData.receipt_image) return 'تصویر فیش واریزی الزامی است.'
      }
      return ''
    },
    [formData],
  )

  const goNext = () => {
    const msg = validateStep(step)
    if (msg) {
      setError(msg)
      return
    }
    setError('')
    setStep((s) => Math.min(s + 1, STEPS.length - 1))
  }

  const goBack = () => {
    setError('')
    setStep((s) => Math.max(s - 1, 0))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (tourPreview) {
      setError('این پیش‌نمایش آموزش است — ثبت واقعی انجام نمی‌شود.')
      return
    }
    const msg = validateStep(3)
    if (msg) {
      setError(msg)
      return
    }
    setLoading(true)
    setError('')
    try {
      const submitData = new FormData()
      submitData.append('first_name', formData.first_name.trim())
      submitData.append('last_name', formData.last_name.trim())
      submitData.append('national_code', formData.national_code.trim())
      submitData.append('phone', formData.phone.trim())
      submitData.append('email', formData.email.trim() || '')
      submitData.append('address', formData.address.trim())
      submitData.append('company_name', formData.company_name.trim() || '')
      submitData.append(
        'company_registration_number',
        formData.company_registration_number.trim() || '',
      )
      submitData.append('activity_type', formData.activity_type.trim() || '')
      submitData.append('description', formData.description.trim() || '')
      submitData.append('room', selectedRoom.id)
      if (formData.receipt_image) {
        submitData.append('receipt_image', formData.receipt_image)
      }

      const response = await axios.post(
        Config.endpoints.festival.reserve(),
        submitData,
        {
          headers: {
            ...getAuthHeaders(),
            'Content-Type': 'multipart/form-data',
          },
        },
      )

      if (response.data.status === 'success') {
        alert('رزرو با موفقیت ثبت شد و در انتظار تایید است.')
        onRegistrationComplete?.()
      } else {
        setError(response.data.message || 'خطا در ثبت رزرو')
      }
    } catch (err) {
      const data = err.response?.data
      let msg2 = err.message || 'خطا در ثبت رزرو'
      if (typeof data === 'string') msg2 = data
      else if (data?.message) msg2 = data.message
      else if (data?.errors) msg2 = JSON.stringify(data.errors)
      setError(msg2)
    } finally {
      setLoading(false)
    }
  }

  if (!selectedRoom || typeof document === 'undefined') return null

  const isLast = step === STEPS.length - 1
  const StepIcon = STEPS[step].icon

  const onDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOver(false)
    if (loading) return
    const file = e.dataTransfer?.files?.[0]
    if (file) applyFile(file)
  }

  return createPortal(
    <div
      className={`${styles.dialogOverlay}${tourPreview ? ` ${styles.dialogOverlayTour}` : ''}`}
      style={themeStyle}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading && !tourPreview) onClose?.()
      }}
    >
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="fest-reserve-title"
        data-tour="fest-reserve-dialog"
      >
        <header className={styles.dialogHeader}>
          <div className={styles.dialogTitleBlock}>
            <span className={styles.dialogTitleIcon}>
              <StepIcon size={14} />
            </span>
            <div>
              <h3 id="fest-reserve-title">
                {tourPreview ? 'پیش‌نمایش رزرو (آموزش)' : 'رزرو غرفه'}
              </h3>
              <p>
                {selectedRoom.name}
                {festivalId ? ` · #${festivalId}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={() => !loading && !tourPreview && onClose?.()}
            aria-label="بستن"
            disabled={loading || tourPreview}
          >
            <X size={14} />
          </button>
        </header>

        <nav
          className={styles.stepper}
          aria-label="مراحل رزرو"
          data-tour="fest-reserve-stepper"
        >
          {STEPS.map((s, i) => {
            const done = i < step
            const active = i === step
            const Icon = s.icon
            return (
              <button
                key={s.id}
                type="button"
                className={`${styles.stepDot} ${done ? styles.stepDone : ''} ${active ? styles.stepActive : ''}`}
                data-tour={`fest-reserve-tab-${s.id}`}
                onClick={() => {
                  if (loading || tourPreview) return
                  if (i < step) {
                    setError('')
                    setStep(i)
                    return
                  }
                  for (let j = step; j < i; j += 1) {
                    const m = validateStep(j)
                    if (m) {
                      setError(m)
                      setStep(j)
                      return
                    }
                  }
                  setError('')
                  setStep(i)
                }}
                disabled={loading || tourPreview}
                aria-current={active ? 'step' : undefined}
                title={s.label}
              >
                {done ? <Check size={11} strokeWidth={3} /> : <Icon size={11} />}
                <span className={styles.stepLabel}>{s.label}</span>
              </button>
            )
          })}
        </nav>

        <form
          className={styles.dialogBody}
          onSubmit={(e) => {
            e.preventDefault()
            if (tourPreview) return
            if (isLast) handleSubmit(e)
            else goNext()
          }}
        >
          {step === 0 ? (
            <div className={styles.boothPanel} data-tour="fest-reserve-panel">
              <div className={styles.boothHero}>
                <span className={styles.boothName}>{selectedRoom.name || '—'}</span>
                <span className={styles.boothPos} dir="ltr">
                  ({selectedRoom.w_i}, {selectedRoom.h_i})
                </span>
              </div>
              <div className={styles.boothStats}>
                <div className={styles.boothStat}>
                  <span>متراژ</span>
                  <strong dir="ltr">{formatMetraj(selectedRoom.metraj)}</strong>
                </div>
                <div className={styles.boothStat}>
                  <span>قیمت</span>
                  <strong dir="ltr">{formatPrice(selectedRoom.price)}</strong>
                </div>
              </div>
              {selectedRoom.description ? (
                <p className={styles.boothDesc}>{selectedRoom.description}</p>
              ) : null}
              <p className={styles.hint}>مشخصات را تأیید کنید و ادامه دهید.</p>
            </div>
          ) : null}

          {step === 1 ? (
            <div className={styles.fields} data-tour="fest-reserve-panel">
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="fest-res-first">نام *</label>
                  <input
                    id="fest-res-first"
                    value={formData.first_name}
                    onChange={(e) => setField('first_name', e.target.value)}
                    required
                    disabled={loading}
                    autoComplete="given-name"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="fest-res-last">نام خانوادگی *</label>
                  <input
                    id="fest-res-last"
                    value={formData.last_name}
                    onChange={(e) => setField('last_name', e.target.value)}
                    required
                    disabled={loading}
                    autoComplete="family-name"
                  />
                </div>
              </div>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="fest-res-national">کد ملی *</label>
                  <input
                    id="fest-res-national"
                    value={formData.national_code}
                    onChange={(e) =>
                      setField(
                        'national_code',
                        e.target.value.replace(/\D/g, '').slice(0, 10),
                      )
                    }
                    required
                    maxLength={10}
                    inputMode="numeric"
                    dir="ltr"
                    disabled={loading}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="fest-res-phone">تلفن *</label>
                  <input
                    id="fest-res-phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setField('phone', e.target.value)}
                    required
                    dir="ltr"
                    disabled={loading}
                    autoComplete="tel"
                  />
                </div>
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="fest-res-email">ایمیل</label>
                <input
                  id="fest-res-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setField('email', e.target.value)}
                  dir="ltr"
                  disabled={loading}
                  autoComplete="email"
                />
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="fest-res-address">آدرس *</label>
                <textarea
                  id="fest-res-address"
                  value={formData.address}
                  onChange={(e) => setField('address', e.target.value)}
                  rows={2}
                  required
                  disabled={loading}
                />
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className={styles.fields} data-tour="fest-reserve-panel">
              <div className={styles.formGroup}>
                <label htmlFor="fest-res-company">نام شرکت / مؤسسه</label>
                <input
                  id="fest-res-company"
                  value={formData.company_name}
                  onChange={(e) => setField('company_name', e.target.value)}
                  disabled={loading}
                />
              </div>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="fest-res-reg">شماره ثبت</label>
                  <input
                    id="fest-res-reg"
                    value={formData.company_registration_number}
                    onChange={(e) =>
                      setField('company_registration_number', e.target.value)
                    }
                    dir="ltr"
                    disabled={loading}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="fest-res-activity">نوع فعالیت</label>
                  <input
                    id="fest-res-activity"
                    value={formData.activity_type}
                    onChange={(e) => setField('activity_type', e.target.value)}
                    placeholder="صنایع دستی، پوشاک…"
                    disabled={loading}
                  />
                </div>
              </div>
              <p className={styles.hint}>اختیاری — می‌توانید رد شوید.</p>
            </div>
          ) : null}

          {step === 3 ? (
            <div className={styles.fields} data-tour="fest-reserve-panel">
              <div
                className={`${styles.dropzone} ${dragOver ? styles.dropzoneActive : ''} ${formData.receipt_image ? styles.dropzoneFilled : ''}`}
                onDragEnter={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  if (!loading) setDragOver(true)
                }}
                onDragOver={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  if (!loading) setDragOver(true)
                }}
                onDragLeave={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  setDragOver(false)
                }}
                onDrop={onDrop}
                onClick={() => !loading && !formData.receipt_image && fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && !formData.receipt_image) {
                    e.preventDefault()
                    fileInputRef.current?.click()
                  }
                }}
                aria-label="آپلود فیش واریزی"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  className={styles.hiddenInput}
                  disabled={loading}
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) applyFile(file)
                  }}
                />

                {!formData.receipt_image ? (
                  <div className={styles.dropEmpty}>
                    <span className={styles.dropIcon}>
                      <ImagePlus size={22} strokeWidth={1.6} />
                    </span>
                    <strong>فیش را اینجا رها کنید</strong>
                    <span>یا کلیک کنید · JPG / PNG / PDF · تا ۵ مگابایت</span>
                  </div>
                ) : (
                  <div className={styles.dropPreview}>
                    {previewUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={previewUrl} alt="پیش‌نمایش فیش" />
                    ) : (
                      <div className={styles.pdfChip}>
                        <FileImage size={20} />
                        <span>PDF</span>
                      </div>
                    )}
                    <div className={styles.dropMeta}>
                      <strong title={formData.receipt_image.name}>
                        {formData.receipt_image.name}
                      </strong>
                      <span>{formatFileSize(formData.receipt_image.size)}</span>
                    </div>
                    <div className={styles.dropActions}>
                      <button
                        type="button"
                        className={styles.dropActionBtn}
                        onClick={(e) => {
                          e.stopPropagation()
                          fileInputRef.current?.click()
                        }}
                        disabled={loading}
                      >
                        تعویض
                      </button>
                      <button
                        type="button"
                        className={`${styles.dropActionBtn} ${styles.dropActionDanger}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          clearFile()
                        }}
                        disabled={loading}
                        aria-label="حذف فایل"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="fest-res-desc">توضیح اضافی</label>
                <textarea
                  id="fest-res-desc"
                  value={formData.description}
                  onChange={(e) => setField('description', e.target.value)}
                  rows={2}
                  disabled={loading}
                  placeholder="اختیاری"
                />
              </div>
            </div>
          ) : null}

          {error ? (
            <div className={styles.formError} role="alert">
              {error}
            </div>
          ) : null}

          <div className={styles.dialogActions}>
            {step > 0 ? (
              <button
                type="button"
                className={styles.cancelButton}
                onClick={goBack}
                disabled={loading}
              >
                <ArrowRight size={13} />
                قبلی
              </button>
            ) : (
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => onClose?.()}
                disabled={loading}
              >
                انصراف
              </button>
            )}

            {isLast ? (
              <button
                type="submit"
                className={styles.submitButton}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 size={13} className={styles.spin} />
                    در حال ثبت…
                  </>
                ) : (
                  <>
                    <Check size={13} />
                    ثبت درخواست
                  </>
                )}
              </button>
            ) : (
              <button type="submit" className={styles.submitButton} disabled={loading}>
                بعدی
                <ArrowLeft size={13} />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>,
    document.body,
  )
}
