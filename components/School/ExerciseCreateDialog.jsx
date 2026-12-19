'use client'

import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronLeft, ChevronRight, ClipboardList, X } from 'lucide-react'
import styles from './School.module.css'

const STEPS = [
  { id: 1, title: 'عنوان', hint: 'نام کوتاه تمرین' },
  { id: 2, title: 'شرح کار', hint: 'دانش‌آموز چه کاری انجام دهد' },
  { id: 3, title: 'مهلت', hint: 'تا کی حق ارسال دارد' },
  { id: 4, title: 'بازبینی', hint: 'قبل از ثبت یک‌بار ببینید' },
]

const DUE_PRESETS = [
  { hours: 6, label: '۶ ساعت' },
  { hours: 12, label: '۱۲ ساعت' },
  { hours: 24, label: '۲۴ ساعت' },
  { hours: 48, label: '۴۸ ساعت' },
  { hours: 72, label: '۷۲ ساعت' },
  { hours: 0, label: 'بدون مهلت' },
]

function dueLabel(hours) {
  const n = Number(hours)
  if (!n) return 'بدون مهلت'
  return `${n.toLocaleString('fa-IR')} ساعت پس از ثبت`
}

export default function ExerciseCreateDialog({
  open,
  lessonTitle = '',
  saving = false,
  onClose,
  onSubmit,
}) {
  const [step, setStep] = useState(1)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueHours, setDueHours] = useState(24)
  const [customDue, setCustomDue] = useState('')
  const [error, setError] = useState('')
  const titleRef = useRef(null)
  const descRef = useRef(null)
  const onCloseRef = useRef(onClose)
  const savingRef = useRef(saving)
  onCloseRef.current = onClose
  savingRef.current = saving

  useEffect(() => {
    if (!open) return undefined
    setStep(1)
    setTitle('')
    setDescription('')
    setDueHours(24)
    setCustomDue('')
    setError('')
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape' && !savingRef.current) onCloseRef.current?.()
    }
    document.addEventListener('keydown', onKey)
    const t = setTimeout(() => titleRef.current?.focus(), 40)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
      clearTimeout(t)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    if (step === 1) titleRef.current?.focus()
    if (step === 2) descRef.current?.focus()
  }, [open, step])

  if (!open || typeof document === 'undefined') return null

  const goNext = () => {
    if (step === 1) {
      if (!title.trim()) {
        setError('عنوان تمرین را بنویسید')
        titleRef.current?.focus()
        return
      }
      setError('')
      setStep(2)
      return
    }
    if (step === 2) {
      setError('')
      setStep(3)
      return
    }
    if (step === 3) {
      const hours = customDue.trim() ? Number(customDue) : Number(dueHours)
      if (customDue.trim() && (!Number.isFinite(hours) || hours < 1 || hours > 720)) {
        setError('مهلت را بین ۱ تا ۷۲۰ ساعت وارد کنید')
        return
      }
      if (customDue.trim()) setDueHours(hours)
      setError('')
      setStep(4)
    }
  }

  const goBack = () => {
    setError('')
    setStep((n) => Math.max(1, n - 1))
  }

  const submit = async () => {
    if (!title.trim()) {
      setError('عنوان تمرین را بنویسید')
      setStep(1)
      return
    }
    const hours = customDue.trim() ? Number(customDue) : Number(dueHours)
    if (customDue.trim() && (!Number.isFinite(hours) || hours < 1 || hours > 720)) {
      setError('مهلت را بین ۱ تا ۷۲۰ ساعت وارد کنید')
      setStep(3)
      return
    }
    setError('')
    const ok = await onSubmit?.({
      title: title.trim(),
      description: description.trim(),
      due_hours: hours > 0 ? hours : null,
    })
    if (ok === false) setError('ثبت تمرین انجام نشد')
  }

  const node = (
    <div
      className={styles.exDlgBackdrop}
      role="presentation"
      onClick={() => !saving && onClose?.()}
    >
      <div
        className={styles.exDlg}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ex-create-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.exDlgHead}>
          <div className={styles.exDlgTitle}>
            <span className={styles.exDlgIcon}><ClipboardList size={16} /></span>
            <div>
              <h3 id="ex-create-title">تمرین جدید</h3>
              <p>{lessonTitle ? `برای درس «${lessonTitle}»` : 'تکلیف دلخواه این درس را بسازید'}</p>
            </div>
          </div>
          <button
            type="button"
            className={styles.exDlgClose}
            onClick={onClose}
            disabled={saving}
            aria-label="بستن"
          >
            <X size={15} />
          </button>
        </div>

        <ol className={styles.exDlgSteps}>
          {STEPS.map((item) => {
            const done = step > item.id
            const on = step === item.id
            return (
              <li
                key={item.id}
                className={`${styles.exDlgStep} ${on ? styles.exDlgStepOn : ''} ${done ? styles.exDlgStepDone : ''}`}
              >
                <span>{done ? <Check size={12} /> : item.id}</span>
                <div>
                  <strong>{item.title}</strong>
                  <small>{item.hint}</small>
                </div>
              </li>
            )
          })}
        </ol>

        <div className={styles.exDlgBody}>
          {step === 1 ? (
            <label className={styles.exDlgField}>
              <span>عنوان تمرین</span>
              <input
                ref={titleRef}
                value={title}
                maxLength={200}
                placeholder="مثلاً حل تمرین‌های صفحه ۱۲"
                onChange={(e) => {
                  setTitle(e.target.value)
                  if (error) setError('')
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    goNext()
                  }
                }}
              />
              <small>عنوانی بنویسید که دانش‌آموز سریع بفهمد چه تکلیفی دارد.</small>
            </label>
          ) : null}

          {step === 2 ? (
            <label className={styles.exDlgField}>
              <span>شرح تمرین</span>
              <textarea
                ref={descRef}
                rows={6}
                value={description}
                placeholder="مثلاً: تمرین‌های ۱ تا ۵ را در دفتر حل کنید و از صفحه عکس بگیرید."
                onChange={(e) => setDescription(e.target.value)}
              />
              <small>اگر توضیح لازم نیست، می‌توانید این مرحله را خالی رد کنید.</small>
            </label>
          ) : null}

          {step === 3 ? (
            <div className={styles.exDlgField}>
              <span>مهلت ارسال دانش‌آموز</span>
              <div className={styles.exDuePresets}>
                {DUE_PRESETS.map((item) => (
                  <button
                    key={item.hours}
                    type="button"
                    className={`${styles.exDueChip} ${!customDue && Number(dueHours) === item.hours ? styles.exDueChipOn : ''}`}
                    onClick={() => {
                      setDueHours(item.hours)
                      setCustomDue('')
                      setError('')
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={1}
                max={720}
                value={customDue}
                placeholder="یا ساعت دلخواه، مثلاً ۳۶"
                onChange={(e) => {
                  setCustomDue(e.target.value)
                  if (error) setError('')
                }}
              />
              <small>
                بعد از این زمان دانش‌آموز دیگر نمی‌تواند تکلیف را بفرستد و اگر نفرستاده باشد نمره ۰ ثبت می‌شود.
              </small>
            </div>
          ) : null}

          {step === 4 ? (
            <div className={styles.exDlgPreview}>
              <p>دانش‌آموز این تمرین را این‌طور می‌بیند:</p>
              <article>
                <strong>{title.trim()}</strong>
                {description.trim() ? (
                  <p>{description.trim()}</p>
                ) : (
                  <p className={styles.exDlgPreviewMuted}>بدون توضیح اضافه</p>
                )}
                <p className={styles.exDlgPreviewDue}>
                  مهلت ارسال: {dueLabel(customDue.trim() ? customDue : dueHours)}
                </p>
              </article>
            </div>
          ) : null}

          {error ? <p className={styles.exDlgError}>{error}</p> : null}
        </div>

        <div className={styles.exDlgActions}>
          {step > 1 ? (
            <button type="button" className={styles.btnGhost} onClick={goBack} disabled={saving}>
              <ChevronRight size={14} />
              قبلی
            </button>
          ) : (
            <button type="button" className={styles.btnGhost} onClick={onClose} disabled={saving}>
              انصراف
            </button>
          )}
          {step < 4 ? (
            <button type="button" className={styles.btnAccent} onClick={goNext} disabled={saving}>
              بعدی
              <ChevronLeft size={14} />
            </button>
          ) : (
            <button type="button" className={styles.btnAccent} onClick={submit} disabled={saving}>
              {saving ? 'در حال ثبت…' : 'ثبت تمرین'}
            </button>
          )}
        </div>
      </div>
    </div>
  )

  return createPortal(node, document.body)
}
