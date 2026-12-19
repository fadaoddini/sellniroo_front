'use client'

import { useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { useLanguage } from '@/contexts/LanguageContext'
import styles from './AddressForm.module.css'

const NeshanMapPicker = dynamic(() => import('./NeshanMapPicker'), {
  ssr: false,
  loading: () => <MapLoadingHint />,
})

function MapLoadingHint() {
  const { language } = useLanguage()
  const isEn = String(language || '').toLowerCase().startsWith('en')
  return (
    <p className={styles.hint}>
      {isEn ? 'Loading map…' : 'در حال بارگذاری نقشه…'}
    </p>
  )
}

const DISCLAIMER =
  'مسئولیت صحت آدرس و محل تحویل بر عهده مشتری است. در صورت اشتباه بودن آدرس یا عدم دسترسی پیک، فروشگاه و سامانه هیچ مسئولیتی بابت تأخیر، مرجوعی یا هزینه‌های اضافی ارسال ندارند.'
const DISCLAIMER_EN =
  'You are responsible for the accuracy of the address and delivery location. If the address is wrong or the courier cannot access it, the shop and platform are not responsible for delays, returns, or extra shipping costs.'

const EMPTY = {
  name: '',
  family: '',
  mobile: '',
  address: '',
  description: '',
  latitude: null,
  longitude: null,
  mapPicked: false,
}

/**
 * فرم ساخت آدرس فقط با انتخاب روی نقشه نشان
 */
export default function AddressForm({
  user,
  shopLat,
  shopLng,
  busy = false,
  onCancel,
  onSubmit,
  onLocationChange,
}) {
  const { language } = useLanguage()
  const isEn = String(language || '').toLowerCase().startsWith('en')
  const t = (fa, en) => (isEn ? en : fa)
  const [form, setForm] = useState(() => ({
    ...EMPTY,
    name: user?.first_name || '',
    family: user?.last_name || '',
    mobile: user?.mobile || '',
  }))
  const [accepted, setAccepted] = useState(false)
  const [error, setError] = useState('')

  const canSave = useMemo(
    () =>
      form.mapPicked &&
      form.latitude != null &&
      form.longitude != null &&
      !!form.address?.trim() &&
      !!form.name?.trim() &&
      accepted &&
      !busy,
    [form, accepted, busy],
  )

  const handleSubmit = async () => {
    setError('')
    if (!form.mapPicked || form.latitude == null || form.longitude == null) {
      setError(t('ابتدا موقعیت را روی نقشه انتخاب کنید', 'Pick a location on the map first'))
      return
    }
    if (!form.address?.trim()) {
      setError(
        t(
          'آدرس هنوز از نقشه دریافت نشده — کمی صبر کنید یا نقشه را جابه‌جا کنید',
          'The address is not ready yet. Wait a moment or move the map.',
        ),
      )
      return
    }
    if (!accepted) {
      setError(t('پذیرش مسئولیت صحت آدرس الزامی است', 'You must accept responsibility for the address'))
      return
    }
    try {
      const lat = Number(Number(form.latitude).toFixed(6))
      const lng = Number(Number(form.longitude).toFixed(6))
      await onSubmit({
        name: form.name.trim(),
        family: form.family.trim() || form.name.trim(),
        mobile: (form.mobile || user?.mobile || '').trim() || '0',
        address: form.address.trim(),
        description: (form.description || '').trim(),
        latitude: lat,
        longitude: lng,
        codeposti: '0',
      })
    } catch (e) {
      setError(e?.message || t('ثبت آدرس ناموفق بود', 'Could not save the address'))
    }
  }

  return (
    <section className={styles.wrap} aria-label={t('ثبت آدرس جدید', 'Add a new address')} lang={isEn ? 'en' : 'fa'}>
      <div className={styles.head}>
        <h3 className={styles.headTitle}>{t('آدرس جدید روی نقشه', 'New address on map')}</h3>
        <p className={styles.lead}>
          {t(
            'نقشه را حرکت دهید تا پین روی محل تحویل قرار گیرد. متن آدرس به‌صورت خودکار از نقشه نوشته می‌شود.',
            'Move the map so the pin sits on the delivery location. The address text is filled in automatically.',
          )}
        </p>
      </div>

      <div className={styles.mapBlock}>
        <NeshanMapPicker
          initialLat={shopLat}
          initialLng={shopLng}
          height={300}
          onLocationSelect={(lat, lng) => {
            setForm((f) => ({
              ...f,
              latitude: lat,
              longitude: lng,
              mapPicked: true,
            }))
            onLocationChange?.(lat, lng)
          }}
          onAddressDetected={(text) => {
            if (!text?.trim()) return
            setForm((f) => ({
              ...f,
              address: text.trim(),
              mapPicked: true,
            }))
          }}
        />
      </div>

      {form.mapPicked && form.latitude != null ? (
        <p className={styles.coords}>
          {t('موقعیت انتخاب‌شده', 'Selected location')}: {Number(form.latitude).toFixed(5)},{' '}
          {Number(form.longitude).toFixed(5)}
        </p>
      ) : (
        <p className={styles.warnInline}>
          {t('هنوز موقعیتی روی نقشه انتخاب نشده است.', 'No location has been selected on the map yet.')}
        </p>
      )}

      <div className={styles.fields}>
        <label className={styles.label}>
          {t('آدرس (از نقشه)', 'Address (from map)')}
          <textarea
            className={`${styles.area} ${styles.readonly}`}
            readOnly
            rows={3}
            value={form.address}
            placeholder={t('پس از انتخاب روی نقشه اینجا پر می‌شود…', 'This fills in after you pick a point on the map…')}
          />
        </label>

        <label className={styles.label}>
          {t('توضیحات (پلاک، واحد، زنگ، راهنمای رسیدن)', 'Details (building, unit, bell, directions)')}
          <textarea
            className={styles.area}
            rows={2}
            value={form.description}
            placeholder={t('مثلاً پلاک ۱۲، واحد ۳، زنگ آبی', 'e.g. No. 12, unit 3, blue bell')}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
          />
        </label>

        <div className={styles.row2}>
          <label className={styles.label}>
            {t('نام', 'First name')}
            <input
              className={styles.field}
              value={form.name}
              onChange={(e) =>
                setForm((f) => ({ ...f, name: e.target.value }))
              }
            />
          </label>
          <label className={styles.label}>
            {t('نام خانوادگی', 'Last name')}
            <input
              className={styles.field}
              value={form.family}
              onChange={(e) =>
                setForm((f) => ({ ...f, family: e.target.value }))
              }
            />
          </label>
        </div>

        <label className={styles.label}>
          {t('موبایل گیرنده', 'Recipient mobile')}
          <input
            className={styles.field}
            value={form.mobile}
            onChange={(e) =>
              setForm((f) => ({ ...f, mobile: e.target.value }))
            }
            placeholder="09…"
            dir="ltr"
          />
        </label>
      </div>

      <div className={styles.disclaimer}>
        <strong>{t('هشدار مسئولیت آدرس', 'Address responsibility')}</strong>
        <p>{isEn ? DISCLAIMER_EN : DISCLAIMER}</p>
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
          />
          <span>{t('می‌پذیرم؛ صحت آدرس و تحویل بر عهده منِ مشتری است.', 'I accept that address accuracy and delivery are my responsibility.')}</span>
        </label>
      </div>

      {error ? <p className={styles.err}>{error}</p> : null}

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primary}
          disabled={!canSave}
          onClick={handleSubmit}
        >
          {busy ? t('در حال ثبت…', 'Saving…') : t('افزودن به آدرس‌های من', 'Add to my addresses')}
        </button>
        {onCancel ? (
          <button type="button" className={styles.ghost} onClick={onCancel}>
            {t('انصراف', 'Cancel')}
          </button>
        ) : null}
      </div>
    </section>
  )
}

export { DISCLAIMER }
