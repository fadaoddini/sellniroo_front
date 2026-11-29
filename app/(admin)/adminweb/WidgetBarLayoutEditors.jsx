'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Image as ImageIcon } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import {
  fetchSiteSettings,
  saveSiteLogo,
} from '@/services/siteSettings'
import { resolveMediaUrl } from '@/utils/imageUrl'
import styles from './AdminWeb.module.css'

function resolveLogoPreview(url) {
  return resolveMediaUrl(url) || ''
}

function clampPx(v, min = 0, max = 240) {
  const n = Number(v)
  if (!Number.isFinite(n)) return min
  return Math.min(max, Math.max(min, Math.round(n)))
}

function CornerInput({ value, onChange, max, ariaLabel }) {
  return (
    <input
      type="number"
      className={styles.boxVisInput}
      min={0}
      max={max}
      step={1}
      value={Number.isFinite(Number(value)) ? Number(value) : 0}
      onChange={(e) => onChange(clampPx(e.target.value, 0, max))}
      aria-label={ariaLabel}
      dir="ltr"
    />
  )
}

/**
 * لوگوی سایت (منبع واحد — همان /site-settings و داشبورد)
 * پیش‌نمایش blob فوری می‌ماند؛ ذخیره در پس‌زمینه انجام می‌شود.
 */
export function LogoDropZone({ onSaved }) {
  const { getAuthHeaders } = useAuth()
  const inputRef = useRef(null)
  const blobRef = useRef('')
  const uploadingRef = useRef(false)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [logoUrl, setLogoUrl] = useState('')
  const [localPreview, setLocalPreview] = useState('')

  const setRemoteLogo = useCallback((data) => {
    const next =
      resolveLogoPreview(data?.logo_display) ||
      resolveLogoPreview(data?.logo_url) ||
      ''
    setLogoUrl(next)
  }, [])

  const revokeBlob = useCallback(() => {
    const prev = blobRef.current
    blobRef.current = ''
    setLocalPreview('')
    if (prev?.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(prev)
      } catch {
        /* ignore */
      }
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchSiteSettings({ force: true })
      .then((data) => {
        if (!cancelled && !blobRef.current) setRemoteLogo(data)
      })
      .catch(() => {
        if (!cancelled && !blobRef.current) setLogoUrl('')
      })

    const onChanged = (e) => {
      /* حین آپلود / وقتی پیش‌نمایش محلی هست، تصویر را پاک نکن */
      if (uploadingRef.current || blobRef.current) {
        if (e?.detail) setRemoteLogo(e.detail)
        return
      }
      if (e?.detail) setRemoteLogo(e.detail)
      else fetchSiteSettings({ force: true }).then(setRemoteLogo).catch(() => {})
    }
    window.addEventListener('site-settings-changed', onChanged)
    return () => {
      cancelled = true
      window.removeEventListener('site-settings-changed', onChanged)
      if (blobRef.current?.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(blobRef.current)
        } catch {
          /* ignore */
        }
      }
    }
  }, [setRemoteLogo])

  /* اولویت با پیش‌نمایش محلی تا وقتی کاربر فایل جدید انتخاب کرده */
  const preview = localPreview || logoUrl

  const uploadFile = useCallback(
    async (file) => {
      if (!file) return
      if (!file.type?.startsWith('image/')) {
        setError('فقط تصویر (PNG / JPG / WEBP / GIF)')
        return
      }
      setError('')
      uploadingRef.current = true
      setUploading(true)

      /* اول پیش‌نمایش محلی — بلافاصله دیده شود */
      const blobUrl = URL.createObjectURL(file)
      if (blobRef.current?.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(blobRef.current)
        } catch {
          /* ignore */
        }
      }
      blobRef.current = blobUrl
      setLocalPreview(blobUrl)

      try {
        const next = await saveSiteLogo({ file }, getAuthHeaders())
        setRemoteLogo(next)
        /* blob را نگه دار تا تصویر نپرد؛ remote در پس‌زمینه ست شد */
        onSaved?.(next)
      } catch (err) {
        revokeBlob()
        setError(err?.message || 'آپلود ناموفق بود')
      } finally {
        uploadingRef.current = false
        setUploading(false)
      }
    },
    [getAuthHeaders, onSaved, revokeBlob, setRemoteLogo],
  )

  const clearLogo = useCallback(
    async (e) => {
      e?.stopPropagation?.()
      setError('')
      uploadingRef.current = true
      setUploading(true)
      try {
        const next = await saveSiteLogo({ clear: true }, getAuthHeaders())
        revokeBlob()
        setLogoUrl('')
        onSaved?.(next)
      } catch (err) {
        setError(err?.message || 'حذف لوگو ناموفق بود')
      } finally {
        uploadingRef.current = false
        setUploading(false)
      }
    },
    [getAuthHeaders, onSaved, revokeBlob],
  )

  return (
    <div className={styles.bnStack} style={{ gap: 6 }}>
      <p className={styles.bnHint} style={{ margin: 0 }}>
        لوگوی مشترک سایت — همین تصویر در تنظیمات سایت و همهٔ ویجت‌ها دیده می‌شود
      </p>
      <div
        className={styles.bnDrop}
        data-dragging={dragging ? '1' : undefined}
        data-busy={uploading ? '1' : undefined}
        data-has-preview={preview ? '1' : undefined}
        onClick={() => !uploading && inputRef.current?.click()}
        onDragEnter={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={(e) => {
          e.preventDefault()
          setDragging(false)
        }}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          const file = e.dataTransfer?.files?.[0]
          if (file) uploadFile(file)
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click()
        }}
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt="لوگوی سایت"
            className={styles.bnDropPreview}
            onError={() => {
              /* اگر URL ریموت شکست، فقط وقتی blob نداریم خالی نشان بده */
              if (!blobRef.current) setLogoUrl('')
            }}
          />
        ) : (
          <ImageIcon size={16} strokeWidth={1.7} />
        )}
        <strong>
          {uploading
            ? 'در حال ذخیره…'
            : preview
              ? 'برای تعویض، رها کنید یا کلیک'
              : 'رها کنید یا کلیک'}
        </strong>
        <span>jpg / png / webp / gif</span>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,.jpg,.jpeg,.png,.webp,.gif"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) uploadFile(file)
            e.target.value = ''
          }}
        />
      </div>
      {error ? <p className={styles.bnErr}>{error}</p> : null}
      {preview ? (
        <div className={styles.bnLogoPrev}>
          <button
            type="button"
            className={styles.wsTinyBtn}
            disabled={uploading}
            onClick={clearLogo}
          >
            حذف لوگو
          </button>
        </div>
      ) : (
        <p className={styles.bnHint} style={{ margin: 0 }}>
          هنوز لوگویی ذخیره نشده
        </p>
      )}
    </div>
  )
}

/**
 * ویرایشگر بصری border-radius — مستطیل با ۴ گوشه + پیش‌نمایش قوس
 * مختصات فیزیکی: tl=بالاچپ، tr=بالاراست، br=پایین‌راست، bl=پایین‌چپ
 */
export function BoxRadiusEditor({
  all = 0,
  tl = 0,
  tr = 0,
  br = 0,
  bl = 0,
  onChangeAll,
  onChangeCorner,
  max = 48,
}) {
  const rtl = Number(tl) || 0
  const rtr = Number(tr) || 0
  const rbr = Number(br) || 0
  const rbl = Number(bl) || 0

  return (
    <div className={styles.boxVis}>
      <div className={styles.boxVisHead}>
        <span>گردی گوشه‌ها</span>
        <label className={styles.boxVisAll}>
          <em>همه</em>
          <input
            type="number"
            min={0}
            max={max}
            step={1}
            value={Number.isFinite(Number(all)) ? Number(all) : 0}
            onChange={(e) => onChangeAll?.(clampPx(e.target.value, 0, max))}
            dir="ltr"
          />
        </label>
      </div>
      <div className={styles.boxVisRadiusStage} dir="ltr">
        <span className={styles.boxVisCorner} data-pos="tl">
          <CornerInput
            value={tl}
            max={max}
            ariaLabel="بالا چپ"
            onChange={(v) => onChangeCorner?.('tl', v)}
          />
        </span>
        <span className={styles.boxVisCorner} data-pos="tr">
          <CornerInput
            value={tr}
            max={max}
            ariaLabel="بالا راست"
            onChange={(v) => onChangeCorner?.('tr', v)}
          />
        </span>
        <div
          className={styles.boxVisRadiusPreview}
          style={{
            borderRadius: `${rtl}px ${rtr}px ${rbr}px ${rbl}px`,
          }}
        >
          <span>پیش‌نمایش</span>
        </div>
        <span className={styles.boxVisCorner} data-pos="bl">
          <CornerInput
            value={bl}
            max={max}
            ariaLabel="پایین چپ"
            onChange={(v) => onChangeCorner?.('bl', v)}
          />
        </span>
        <span className={styles.boxVisCorner} data-pos="br">
          <CornerInput
            value={br}
            max={max}
            ariaLabel="پایین راست"
            onChange={(v) => onChangeCorner?.('br', v)}
          />
        </span>
      </div>
    </div>
  )
}

/**
 * ویرایشگر بصری padding / margin — چهار ضلع دور یک باکس
 */
export function BoxSpacingEditor({
  label = 'Padding',
  top = 0,
  right = 0,
  bottom = 0,
  left = 0,
  onChange,
  max = 240,
  mode = 'padding',
}) {
  const t = clampPx(top, 0, max)
  const r = clampPx(right, 0, max)
  const b = clampPx(bottom, 0, max)
  const l = clampPx(left, 0, max)
  const scale = (n) => Math.min(28, Math.round(n * 0.45))

  return (
    <div className={styles.boxVis}>
      <div className={styles.boxVisHead}>
        <span>{label}</span>
      </div>
      <div
        className={styles.boxVisSpaceStage}
        data-mode={mode}
        dir="ltr"
        style={
          mode === 'margin'
            ? {
                paddingTop: scale(t),
                paddingRight: scale(r),
                paddingBottom: scale(b),
                paddingLeft: scale(l),
              }
            : undefined
        }
      >
        <span className={styles.boxVisSide} data-side="top">
          <CornerInput
            value={top}
            max={max}
            ariaLabel={`${label} بالا`}
            onChange={(v) => onChange?.('top', v)}
          />
        </span>
        <div className={styles.boxVisSpaceMid}>
          <span className={styles.boxVisSide} data-side="left">
            <CornerInput
              value={left}
              max={max}
              ariaLabel={`${label} چپ`}
              onChange={(v) => onChange?.('left', v)}
            />
          </span>
          <div
            className={styles.boxVisSpacePreview}
            style={
              mode === 'padding'
                ? {
                    paddingTop: scale(t),
                    paddingRight: scale(r),
                    paddingBottom: scale(b),
                    paddingLeft: scale(l),
                  }
                : undefined
            }
          >
            <i />
          </div>
          <span className={styles.boxVisSide} data-side="right">
            <CornerInput
              value={right}
              max={max}
              ariaLabel={`${label} راست`}
              onChange={(v) => onChange?.('right', v)}
            />
          </span>
        </div>
        <span className={styles.boxVisSide} data-side="bottom">
          <CornerInput
            value={bottom}
            max={max}
            ariaLabel={`${label} پایین`}
            onChange={(v) => onChange?.('bottom', v)}
          />
        </span>
      </div>
    </div>
  )
}
