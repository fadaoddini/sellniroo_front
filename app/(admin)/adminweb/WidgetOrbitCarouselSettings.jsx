'use client'

import React, { useCallback, useMemo, useRef, useState } from 'react'
import axios from 'axios'
import {
  Eye,
  Image as ImageIcon,
  Layers,
  Monitor,
  Plus,
  SlidersHorizontal,
  Smartphone,
  Trash2,
} from 'lucide-react'
import {
  ORBIT_CARD_BG_MODES,
  normalizeOrbitCarouselSettings,
} from '@/config/orbitCarouselWidgetSettings'
import { useAuth } from '@/contexts/AuthContext'
import { resolveMediaUrl } from '@/utils/imageUrl'
import Config from '@/config/config'
import styles from './AdminWeb.module.css'

const TABS = [
  { id: 'display', label: 'نمایش', Icon: Eye },
  { id: 'motion', label: 'حرکت', Icon: SlidersHorizontal },
  { id: 'look', label: 'ظاهر', Icon: ImageIcon },
  { id: 'cards', label: 'کارت‌ها', Icon: Layers },
]

function Toggle({ checked, onChange, label, hint }) {
  return (
    <label className={styles.bnToggle}>
      <span className={styles.bnToggleText}>
        <span>{label}</span>
        {hint ? <small>{hint}</small> : null}
      </span>
      <span className={`${styles.wsSwitch} ${checked ? styles.wsSwitchOn : ''}`}>
        <input
          type="checkbox"
          checked={!!checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <i />
      </span>
    </label>
  )
}

function PxField({ label, value, onChange, min = 0, max = 240, unit = 'px' }) {
  return (
    <label className={styles.bnPx}>
      <span>{label}</span>
      <span className={styles.bnPxBox}>
        <input
          type="number"
          min={min}
          max={max}
          step={1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          dir="ltr"
        />
        <em>{unit}</em>
      </span>
    </label>
  )
}

function ColorRow({ label, value, onChange }) {
  const hex = value && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value) ? value : '#000000'
  const colorVal =
    hex.length === 4
      ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex
  return (
    <div className={styles.bnColor}>
      <span>{label}</span>
      <div className={styles.bnColorControls}>
        <input
          type="color"
          value={colorVal}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
        />
        <input
          type="text"
          dir="ltr"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        />
        {value ? (
          <button type="button" className={styles.wsTinyBtn} onClick={() => onChange('')}>
            ×
          </button>
        ) : null}
      </div>
    </div>
  )
}

function Seg({ options, value, onChange }) {
  return (
    <div
      className={styles.bnSeg}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((opt) => {
        const on = value === opt.id
        return (
          <button
            key={String(opt.id)}
            type="button"
            className={`${styles.bnSegBtn} ${on ? styles.bnSegOn : ''}`}
            onClick={() => onChange(opt.id)}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

function Section({ title, hint, children }) {
  return (
    <section className={styles.bnSection}>
      {title ? (
        <header className={styles.bnSectionHead}>
          <h4>{title}</h4>
          {hint ? <p>{hint}</p> : null}
        </header>
      ) : null}
      {children}
    </section>
  )
}

/**
 * درگ‌اند‌دراپ + کلیک برای انتخاب تصویر — بدون فیلد URL
 */
function ImageDropOnly({ label, value, onChange, hint }) {
  const { getAuthHeaders } = useAuth()
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const preview = resolveMediaUrl(value) || ''

  const uploadFile = useCallback(
    async (file) => {
      if (!file) return
      if (!file.type?.startsWith('image/')) {
        setError('فقط تصویر (PNG / JPG / WEBP / GIF)')
        return
      }
      setError('')
      setUploading(true)
      try {
        const fd = new FormData()
        fd.append('upload', file)
        const headers = { ...getAuthHeaders() }
        delete headers['Content-Type']
        const res = await axios.post(
          `${Config.baseUrl}/api/news/upload-rebo-media/`,
          fd,
          { headers },
        )
        let nextUrl = res.data?.path || res.data?.url || ''
        if (nextUrl && /^https?:\/\//i.test(nextUrl)) {
          try {
            const u = new URL(nextUrl)
            if (u.pathname.startsWith('/media/')) nextUrl = u.pathname
          } catch {
            /* keep */
          }
        }
        if (!nextUrl) throw new Error('آدرس فایل برنگشت')
        onChange(nextUrl)
      } catch (err) {
        setError(err?.response?.data?.error || err?.message || 'آپلود ناموفق')
      } finally {
        setUploading(false)
      }
    },
    [getAuthHeaders, onChange],
  )

  return (
    <div className={styles.bnStack} style={{ gap: 6 }}>
      {label ? <p className={styles.bnLabel}>{label}</p> : null}
      {hint ? <p className={styles.bnHint} style={{ margin: 0 }}>{hint}</p> : null}
      <div
        className={styles.bnDrop}
        data-dragging={dragging ? '1' : undefined}
        data-busy={uploading ? '1' : undefined}
        data-has-preview={preview ? '1' : undefined}
        onClick={() => !uploading && inputRef.current?.click()}
        onDragEnter={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setDragging(true)
        }}
        onDragOver={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setDragging(true)
        }}
        onDragLeave={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setDragging(false)
        }}
        onDrop={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setDragging(false)
          const file = e.dataTransfer?.files?.[0]
          if (file) uploadFile(file)
        }}
        role="button"
        tabIndex={0}
        aria-label={label || 'انتخاب یا رها کردن تصویر'}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className={styles.bnDropPreview} />
        ) : (
          <ImageIcon size={16} strokeWidth={1.7} />
        )}
        <strong>
          {uploading
            ? 'در حال آپلود…'
            : preview
              ? 'برای تعویض، کلیک کنید یا رها کنید'
              : 'کلیک کنید یا تصویر را رها کنید'}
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
        <button
          type="button"
          className={styles.wsTinyBtn}
          disabled={uploading}
          onClick={(e) => {
            e.stopPropagation()
            onChange('')
          }}
        >
          حذف تصویر
        </button>
      ) : null}
    </div>
  )
}

const emptyCard = () => ({
  title: 'کارت جدید',
  desc: '',
  image: '',
  bg_mode: 'gradient',
  bg_color: '#0f172a',
  bg_from: '#38bdf8',
  bg_to: '#6366f1',
  bg_image: '',
  href: '',
})

export default function WidgetOrbitCarouselSettings({ settings: raw, onChange }) {
  const s = useMemo(() => normalizeOrbitCarouselSettings(raw || {}), [raw])
  const [tab, setTab] = useState('display')
  const [openCard, setOpenCard] = useState(0)

  const patch = (partial) => onChange?.(partial)

  function patchCard(i, partial) {
    const cards = s.cards.map((c, idx) => (idx === i ? { ...c, ...partial } : c))
    patch({ cards })
  }

  function addCard() {
    if (s.cards.length >= 16) return
    patch({ cards: [...s.cards, emptyCard()] })
    setTab('cards')
    setOpenCard(s.cards.length)
  }

  function removeCard(i) {
    if (s.cards.length <= 3) return
    const nextLen = s.cards.length - 1
    patch({ cards: s.cards.filter((_, idx) => idx !== i) })
    setOpenCard(Math.max(0, Math.min(openCard, nextLen - 1)))
  }

  return (
    <div className={styles.bnPanel}>
      <div className={styles.bnDeviceRow}>
        <button
          type="button"
          className={`${styles.bnDeviceBtn} ${s.show_on_desktop ? styles.bnDeviceOn : ''}`}
          onClick={() => {}}
        >
          <Monitor size={14} strokeWidth={1.8} />
          <span className={styles.bnDeviceMeta}>
            <strong>دسکتاپ</strong>
            <em>{s.show_on_desktop ? 'نمایش روشن' : 'مخفی'}</em>
          </span>
          <span
            className={`${styles.wsSwitch} ${s.show_on_desktop ? styles.wsSwitchOn : ''}`}
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="checkbox"
              checked={!!s.show_on_desktop}
              onChange={(e) => patch({ show_on_desktop: e.target.checked })}
              aria-label="نمایش در دسکتاپ"
            />
            <i />
          </span>
        </button>
        <button
          type="button"
          className={`${styles.bnDeviceBtn} ${s.show_on_mobile ? styles.bnDeviceOn : ''}`}
          onClick={() => {}}
        >
          <Smartphone size={14} strokeWidth={1.8} />
          <span className={styles.bnDeviceMeta}>
            <strong>موبایل</strong>
            <em>{s.show_on_mobile ? 'نمایش روشن' : 'مخفی'}</em>
          </span>
          <span
            className={`${styles.wsSwitch} ${s.show_on_mobile ? styles.wsSwitchOn : ''}`}
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="checkbox"
              checked={!!s.show_on_mobile}
              onChange={(e) => patch({ show_on_mobile: e.target.checked })}
              aria-label="نمایش در موبایل"
            />
            <i />
          </span>
        </button>
      </div>

      <div className={styles.bnTabs} role="tablist" aria-label="بخش تنظیمات اسلایدر">
        {TABS.map(({ id, label, Icon }) => {
          const on = tab === id
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={on}
              className={`${styles.bnTab} ${on ? styles.bnTabOn : ''}`}
              onClick={() => setTab(id)}
              title={label}
            >
              <Icon size={14} strokeWidth={1.85} />
              <span>{label}</span>
            </button>
          )
        })}
      </div>

      <div className={styles.bnBody} role="tabpanel">
        {tab === 'display' ? (
          <div className={styles.bnStack}>
            <Section title="عناصر سکشن">
              <div className={styles.bnStack}>
                <Toggle
                  label="تمام‌عرض"
                  checked={s.section_full}
                  onChange={(v) => patch({ section_full: v })}
                />
                <Toggle
                  label="عنوان سکشن"
                  checked={s.show_section_title}
                  onChange={(v) => patch({ show_section_title: v })}
                />
                <Toggle
                  label="زیرعنوان سکشن"
                  checked={s.show_section_subtitle}
                  onChange={(v) => patch({ show_section_subtitle: v })}
                />
                <Toggle
                  label="عنوان کارت"
                  checked={s.show_card_title}
                  onChange={(v) => patch({ show_card_title: v })}
                />
                <Toggle
                  label="توضیح کارت"
                  checked={s.show_card_desc}
                  onChange={(v) => patch({ show_card_desc: v })}
                />
                <Toggle
                  label="تصویر روی کارت"
                  checked={s.show_card_image}
                  onChange={(v) => patch({ show_card_image: v })}
                />
              </div>
            </Section>
            <Section title="متن سکشن">
              <label className={styles.bnField}>
                <span>عنوان</span>
                <input
                  type="text"
                  value={s.section_title}
                  onChange={(e) => patch({ section_title: e.target.value })}
                />
              </label>
              <label className={styles.bnField}>
                <span>زیرعنوان</span>
                <textarea
                  rows={2}
                  value={s.section_subtitle}
                  onChange={(e) => patch({ section_subtitle: e.target.value })}
                />
              </label>
            </Section>
          </div>
        ) : null}

        {tab === 'motion' ? (
          <div className={styles.bnStack}>
            <Section title="چرخش">
              <div className={styles.bnStack}>
                <Toggle
                  label="چرخش خودکار"
                  checked={s.auto_spin}
                  onChange={(v) => patch({ auto_spin: v })}
                />
                <Toggle
                  label="توقف با موس"
                  hint="با رفتن موس روی اسلایدر متوقف شود"
                  checked={s.pause_on_hover}
                  onChange={(v) => patch({ pause_on_hover: v })}
                />
                <Toggle
                  label="جهت معکوس"
                  checked={s.reverse}
                  onChange={(v) => patch({ reverse: v })}
                />
                <Toggle
                  label="مدار خودکار"
                  hint="شعاع از عرض کارت + فاصله ساخته می‌شود"
                  checked={s.auto_orbit}
                  onChange={(v) => patch({ auto_orbit: v })}
                />
                <Toggle
                  label="نمایش کارت‌های پشت"
                  checked={s.show_back_cards}
                  onChange={(v) => patch({ show_back_cards: v })}
                />
              </div>
            </Section>
            <Section title="اندازه و فاصله">
              <div className={styles.bnPxGrid}>
                <PxField
                  label="مدت یک دور"
                  value={s.speed_seconds}
                  min={6}
                  max={120}
                  unit="ث"
                  onChange={(v) => patch({ speed_seconds: v })}
                />
                <PxField
                  label="کارت‌های جلو"
                  value={s.visible_front}
                  min={2}
                  max={8}
                  unit="عدد"
                  onChange={(v) => patch({ visible_front: v })}
                />
                <PxField
                  label="فاصله کارت‌ها"
                  value={s.card_gap}
                  min={0}
                  max={20}
                  onChange={(v) => patch({ card_gap: v })}
                />
                <PxField
                  label="عرض استیج"
                  value={s.stage_max_width}
                  min={640}
                  max={1600}
                  onChange={(v) => patch({ stage_max_width: v })}
                />
                <PxField
                  label="عرض کارت"
                  value={s.card_width}
                  min={160}
                  max={480}
                  onChange={(v) => patch({ card_width: v })}
                />
                <PxField
                  label="ارتفاع کارت"
                  value={s.card_height}
                  min={120}
                  max={360}
                  onChange={(v) => patch({ card_height: v })}
                />
                <PxField
                  label="گردی گوشه"
                  value={s.card_radius}
                  min={0}
                  max={64}
                  onChange={(v) => patch({ card_radius: v })}
                />
                <PxField
                  label="پرسپکتیو"
                  value={s.perspective}
                  min={600}
                  max={2800}
                  onChange={(v) => patch({ perspective: v })}
                />
                {!s.auto_orbit ? (
                  <PxField
                    label="شعاع مدار"
                    value={s.orbit_radius}
                    min={200}
                    max={1200}
                    onChange={(v) => patch({ orbit_radius: v })}
                  />
                ) : null}
              </div>
              <p className={styles.bnHint}>
                با تغییر «کارت‌های جلو»، عرض کارت‌های ردیف جلو عوض می‌شود.
              </p>
            </Section>
          </div>
        ) : null}

        {tab === 'look' ? (
          <div className={styles.bnStack}>
            <Section title="رنگ متن">
              <div className={styles.bnStack}>
                <ColorRow
                  label="عنوان سکشن"
                  value={s.title_color}
                  onChange={(v) => patch({ title_color: v })}
                />
                <ColorRow
                  label="زیرعنوان"
                  value={s.subtitle_color}
                  onChange={(v) => patch({ subtitle_color: v })}
                />
                <ColorRow
                  label="عنوان کارت"
                  value={s.card_title_color}
                  onChange={(v) => patch({ card_title_color: v })}
                />
                <ColorRow
                  label="توضیح کارت"
                  value={s.card_desc_color}
                  onChange={(v) => patch({ card_desc_color: v })}
                />
              </div>
            </Section>
            <Section title="پس‌زمینه سکشن">
              <p className={styles.bnLabel}>حالت</p>
              <Seg
                options={[
                  { id: 'solid', label: 'رنگ' },
                  { id: 'gradient', label: 'گرادیان' },
                  { id: 'image', label: 'تصویر' },
                ]}
                value={s.section_bg_mode}
                onChange={(v) => patch({ section_bg_mode: v })}
              />
              {s.section_bg_mode === 'solid' ? (
                <ColorRow
                  label="رنگ"
                  value={s.section_bg}
                  onChange={(v) => patch({ section_bg: v })}
                />
              ) : null}
              {s.section_bg_mode === 'gradient' ? (
                <>
                  <ColorRow
                    label="از"
                    value={s.section_bg_from}
                    onChange={(v) => patch({ section_bg_from: v })}
                  />
                  <ColorRow
                    label="تا"
                    value={s.section_bg_to}
                    onChange={(v) => patch({ section_bg_to: v })}
                  />
                </>
              ) : null}
              {s.section_bg_mode === 'image' ? (
                <ImageDropOnly
                  label="تصویر پس‌زمینه سکشن"
                  hint="کلیک یا کشیدن و رها کردن تصویر"
                  value={s.section_bg_image}
                  onChange={(v) => patch({ section_bg_image: v })}
                />
              ) : null}
            </Section>
            <Section title="فاصله سکشن">
              <div className={styles.bnPxGrid}>
                <PxField
                  label="بالا"
                  value={s.padding_top}
                  onChange={(v) => patch({ padding_top: v })}
                />
                <PxField
                  label="پایین"
                  value={s.padding_bottom}
                  onChange={(v) => patch({ padding_bottom: v })}
                />
                <PxField
                  label="راست"
                  value={s.padding_right}
                  onChange={(v) => patch({ padding_right: v })}
                />
                <PxField
                  label="چپ"
                  value={s.padding_left}
                  onChange={(v) => patch({ padding_left: v })}
                />
              </div>
            </Section>
          </div>
        ) : null}

        {tab === 'cards' ? (
          <div className={styles.bnStack}>
            <Section
              title={`کارت‌ها (${s.cards.length})`}
              hint="حداقل ۳ و حداکثر ۱۶ کارت"
            >
              <button type="button" className={styles.bnCopyBtn} onClick={addCard}>
                <Plus size={12} strokeWidth={2} />
                افزودن کارت
              </button>

              {s.cards.map((card, i) => {
                const open = openCard === i
                return (
                  <div key={`oc-card-${i}`} className={styles.bnSection}>
                    <button
                      type="button"
                      className={styles.bnCopyBtn}
                      style={{ width: '100%', justifyContent: 'space-between' }}
                      onClick={() => setOpenCard(open ? -1 : i)}
                    >
                      <span>
                        {i + 1}. {card.title || 'بدون عنوان'}
                      </span>
                      <span>{open ? 'بستن' : 'ویرایش'}</span>
                    </button>
                    {open ? (
                      <div className={styles.bnStack} style={{ marginTop: 8 }}>
                        <label className={styles.bnField}>
                          <span>عنوان</span>
                          <input
                            type="text"
                            value={card.title}
                            onChange={(e) => patchCard(i, { title: e.target.value })}
                          />
                        </label>
                        <label className={styles.bnField}>
                          <span>توضیحات</span>
                          <textarea
                            rows={2}
                            value={card.desc}
                            onChange={(e) => patchCard(i, { desc: e.target.value })}
                          />
                        </label>
                        <label className={styles.bnField}>
                          <span>لینک</span>
                          <input
                            type="text"
                            value={card.href}
                            onChange={(e) => patchCard(i, { href: e.target.value })}
                            dir="ltr"
                            placeholder="/about"
                          />
                        </label>

                        <ImageDropOnly
                          label="تصویر روی کارت"
                          hint="کلیک یا درگ‌اند‌دراپ"
                          value={card.image}
                          onChange={(v) => patchCard(i, { image: v })}
                        />

                        <p className={styles.bnLabel}>پس‌زمینه کارت</p>
                        <Seg
                          options={ORBIT_CARD_BG_MODES}
                          value={card.bg_mode}
                          onChange={(v) => patchCard(i, { bg_mode: v })}
                        />
                        {card.bg_mode === 'solid' ? (
                          <ColorRow
                            label="رنگ"
                            value={card.bg_color}
                            onChange={(v) => patchCard(i, { bg_color: v })}
                          />
                        ) : null}
                        {card.bg_mode === 'gradient' ? (
                          <>
                            <ColorRow
                              label="از"
                              value={card.bg_from}
                              onChange={(v) => patchCard(i, { bg_from: v })}
                            />
                            <ColorRow
                              label="تا"
                              value={card.bg_to}
                              onChange={(v) => patchCard(i, { bg_to: v })}
                            />
                          </>
                        ) : null}
                        {card.bg_mode === 'image' ? (
                          <ImageDropOnly
                            label="بک‌گراند کارت"
                            hint="کلیک یا تصویر را بکشید و رها کنید"
                            value={card.bg_image}
                            onChange={(v) => patchCard(i, { bg_image: v })}
                          />
                        ) : null}

                        <button
                          type="button"
                          className={styles.wsTinyBtn}
                          disabled={s.cards.length <= 3}
                          onClick={() => removeCard(i)}
                        >
                          <Trash2 size={14} />
                          حذف کارت
                        </button>
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </Section>
          </div>
        ) : null}
      </div>
    </div>
  )
}
