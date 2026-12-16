'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  Eye,
  ExternalLink,
  Image as ImageIcon,
  LayoutGrid,
  Monitor,
  Palette,
  Smartphone,
  Type,
} from 'lucide-react'
import {
  DEFAULT_FESTIVAL_SERVICES_SETTINGS,
  FESTIVAL_MATRIX_ARROW_PLACES,
  FESTIVAL_MATRIX_ARROW_STYLES,
  FESTIVAL_MATRIX_CARD_STYLES,
  FESTIVAL_MATRIX_HEAD_ALIGNS,
  FESTIVAL_MATRIX_HOVER_EFFECTS,
  FESTIVAL_MATRIX_IMAGE_OVERFLOWS,
  FESTIVAL_MATRIX_IMAGE_SHAPES,
  FESTIVAL_MATRIX_MARGIN_FIELDS,
  FESTIVAL_MATRIX_SPACE_FIELDS,
  FESTIVAL_MATRIX_SURFACE_MODES,
  FESTIVAL_MATRIX_SURFACE_SPANS,
  FESTIVAL_SERVICES_COLOR_FIELDS,
  FESTIVAL_SERVICES_COLOR_GROUPS,
  FESTIVAL_SERVICES_DISPLAY_MODES,
  normalizeFestivalServicesSettings,
} from '@/config/festivalWidgetSettings'
import WidgetFestivalServicesThemes from './WidgetFestivalServicesThemes'
import styles from './AdminWeb.module.css'

const TABS = [
  { id: 'display', label: 'نمایش', Icon: Eye },
  { id: 'title', label: 'عنوان', Icon: Type },
  { id: 'card', label: 'کارت', Icon: LayoutGrid },
  { id: 'look', label: 'لوگو', Icon: ImageIcon },
  { id: 'colors', label: 'رنگ', Icon: Palette },
]

const CONTENT_TOGGLES = [
  { key: 'show_logo', label: 'لوگوی شرکت' },
  { key: 'show_category', label: 'بج دسته' },
  { key: 'show_description', label: 'توضیحات' },
  { key: 'show_contact', label: 'اطلاعات تماس' },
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

function ColorRow({ label, value, onChange, fallback = '#000000' }) {
  const raw = value && String(value).trim() ? String(value) : fallback
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(raw) ? raw : fallback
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

function Seg({ options, value, onChange, cols }) {
  const n = cols || Math.min(options.length, 3)
  return (
    <div
      className={styles.bnSeg}
      style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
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

export default function WidgetFestivalServicesSettings({
  settings: raw,
  onChange,
}) {
  const settings = normalizeFestivalServicesSettings(
    raw || DEFAULT_FESTIVAL_SERVICES_SETTINGS,
  )
  const [tab, setTab] = useState('display')
  const patch = (key, value) => {
    if (key === 'title_text') {
      onChange?.({ title_text: value, title: value })
      return
    }
    if (key === 'display_mode') {
      onChange?.({ display_mode: value, layout: value })
      return
    }
    onChange?.({ [key]: value })
  }
  const patchMany = (obj) => onChange?.(obj)

  return (
    <div className={styles.bnPanel}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 8,
          marginBottom: 10,
          alignItems: 'center',
        }}
      >
        <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: 800 }}>
          خدمات‌دهندگان نمایشگاه
        </p>
        <Link
          href="/festival-manage"
          target="_blank"
          style={{
            fontSize: '0.75rem',
            fontWeight: 700,
            display: 'inline-flex',
            gap: 4,
            alignItems: 'center',
          }}
        >
          مدیریت <ExternalLink size={12} />
        </Link>
      </div>

      <WidgetFestivalServicesThemes
        settings={raw || settings}
        onChange={(next) => {
          if (typeof onChange === 'function' && next && typeof next === 'object') {
            onChange(next)
          }
        }}
      />

      <div className={styles.bnDeviceRow}>
        {[
          {
            id: 'desktop',
            label: 'دسکتاپ',
            Icon: Monitor,
            key: 'show_on_desktop',
            on: settings.show_on_desktop,
          },
          {
            id: 'mobile',
            label: 'موبایل',
            Icon: Smartphone,
            key: 'show_on_mobile',
            on: settings.show_on_mobile,
          },
        ].map((d) => (
          <button
            key={d.id}
            type="button"
            className={`${styles.bnDeviceBtn} ${d.on ? styles.bnDeviceOn : ''}`}
            onClick={() => patch(d.key, !d.on)}
          >
            <d.Icon size={14} strokeWidth={1.8} />
            <span className={styles.bnDeviceMeta}>
              <strong>{d.label}</strong>
              <em>{d.on ? 'نمایش روشن' : 'مخفی'}</em>
            </span>
          </button>
        ))}
      </div>

      <div className={styles.bnTabs} role="tablist" aria-label="تنظیمات خدمات‌دهندگان">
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
            <Section title="چیدمان" hint="ظاهر پیشنهادی: ریسایکلر با لوگوی دایره‌ای شناور.">
              <p className={styles.bnLabel}>حالت نمایش</p>
              <Seg
                options={FESTIVAL_SERVICES_DISPLAY_MODES}
                value={settings.display_mode}
                onChange={(v) => patch('display_mode', v)}
                cols={3}
              />
              <div className={styles.bnStack} style={{ marginTop: 10 }}>
                <PxField
                  label="حداکثر تعداد"
                  value={settings.limit}
                  min={0}
                  max={48}
                  unit=""
                  onChange={(v) => patch('limit', v)}
                />
                <p className={styles.bnHint} style={{ margin: 0 }}>
                  ۰ = همه
                </p>
                {settings.display_mode === 'recycler' ? (
                  <PxField
                    label="عرض کارت"
                    value={settings.recycler_card_width}
                    min={140}
                    max={420}
                    onChange={(v) => patch('recycler_card_width', v)}
                  />
                ) : (
                  <PxField
                    label="حداقل عرض ستون"
                    value={settings.columns_min}
                    min={140}
                    max={480}
                    onChange={(v) => patch('columns_min', v)}
                  />
                )}
                <PxField
                  label="فاصله بین کارت‌ها"
                  value={settings.gap}
                  min={0}
                  max={48}
                  onChange={(v) => patch('gap', v)}
                />
                <label className={styles.bnField}>
                  <span>فقط یک دسته (شناسه — خالی = همه)</span>
                  <input
                    type="number"
                    dir="ltr"
                    value={settings.category_id ?? ''}
                    onChange={(e) =>
                      patch(
                        'category_id',
                        e.target.value === '' ? null : Number(e.target.value),
                      )
                    }
                  />
                </label>
              </div>
            </Section>

            <Section title="عناصر کارت">
              <div className={styles.bnStack}>
                {CONTENT_TOGGLES.map((f) => (
                  <Toggle
                    key={f.key}
                    checked={!!settings[f.key]}
                    onChange={(v) => patch(f.key, v)}
                    label={f.label}
                  />
                ))}
                <Toggle
                  checked={!!settings.section_full}
                  onChange={(v) => patch('section_full', v)}
                  label="محتوای تمام‌عرض"
                />
              </div>
            </Section>

            {settings.display_mode === 'recycler' ? (
              <Section title="ریسایکلر">
                <div className={styles.bnStack}>
                  <Toggle
                    checked={!!settings.recycler_show_arrows}
                    onChange={(v) => patch('recycler_show_arrows', v)}
                    label="فلش قبلی / بعدی"
                  />
                  <Toggle
                    checked={!!settings.recycler_show_scrollbar}
                    onChange={(v) => patch('recycler_show_scrollbar', v)}
                    label="نوار اسکرول"
                  />
                  {settings.recycler_show_arrows ? (
                    <>
                      <p className={styles.bnLabel}>جایگاه فلش</p>
                      <Seg
                        options={FESTIVAL_MATRIX_ARROW_PLACES}
                        value={settings.recycler_arrow_place}
                        onChange={(v) => patch('recycler_arrow_place', v)}
                        cols={2}
                      />
                      <p className={styles.bnLabel}>شکل فلش</p>
                      <Seg
                        options={FESTIVAL_MATRIX_ARROW_STYLES}
                        value={settings.recycler_arrow_style}
                        onChange={(v) => patch('recycler_arrow_style', v)}
                        cols={2}
                      />
                      <PxField
                        label="اندازه فلش"
                        value={settings.recycler_arrow_size}
                        min={24}
                        max={64}
                        onChange={(v) => patch('recycler_arrow_size', v)}
                      />
                    </>
                  ) : null}
                </div>
              </Section>
            ) : null}

            <Section title="پس‌زمینه سکشن">
              <Seg
                options={FESTIVAL_MATRIX_SURFACE_MODES}
                value={settings.surface_mode || 'transparent'}
                onChange={(v) => patch('surface_mode', v)}
                cols={2}
              />
              {(settings.surface_mode || 'transparent') === 'color' ? (
                <div className={styles.bnStack} style={{ marginTop: 10 }}>
                  <ColorRow
                    label="رنگ پس‌زمینه"
                    value={settings.surface_bg}
                    fallback="#f5f5f5"
                    onChange={(v) => patch('surface_bg', v)}
                  />
                  <p className={styles.bnLabel}>محدوده رنگ</p>
                  <Seg
                    options={FESTIVAL_MATRIX_SURFACE_SPANS}
                    value={settings.surface_span || 'full'}
                    onChange={(v) => patch('surface_span', v)}
                    cols={2}
                  />
                </div>
              ) : null}
            </Section>

            <Section title="فاصله داخلی و بیرونی">
              <p className={styles.bnLabel}>پدینگ</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {FESTIVAL_MATRIX_SPACE_FIELDS.map((f) => (
                  <PxField
                    key={f.key}
                    label={f.label}
                    value={settings[f.key]}
                    max={120}
                    onChange={(v) => patch(f.key, v)}
                  />
                ))}
              </div>
              <p className={styles.bnLabel} style={{ marginTop: 10 }}>
                مارجین
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {FESTIVAL_MATRIX_MARGIN_FIELDS.map((f) => (
                  <PxField
                    key={f.key}
                    label={f.label}
                    value={settings[f.key]}
                    max={120}
                    onChange={(v) => patch(f.key, v)}
                  />
                ))}
              </div>
            </Section>
          </div>
        ) : null}

        {tab === 'title' ? (
          <div className={styles.bnStack}>
            <Section title="عنوان بخش">
              <div className={styles.bnStack}>
                <Toggle
                  checked={!!settings.show_title}
                  onChange={(v) => patch('show_title', v)}
                  label="نمایش عنوان"
                />
                <label className={styles.bnField}>
                  <span>متن عنوان</span>
                  <input
                    type="text"
                    value={settings.title_text || ''}
                    onChange={(e) => patch('title_text', e.target.value)}
                  />
                </label>
                <Toggle
                  checked={!!settings.show_subtitle}
                  onChange={(v) => patch('show_subtitle', v)}
                  label="نمایش زیرعنوان"
                />
                {settings.show_subtitle ? (
                  <label className={styles.bnField}>
                    <span>زیرعنوان</span>
                    <input
                      type="text"
                      value={settings.subtitle || ''}
                      onChange={(e) => patch('subtitle', e.target.value)}
                    />
                  </label>
                ) : null}
                {settings.show_title ? (
                  <>
                    <PxField
                      label="اندازه عنوان"
                      value={settings.head_title_size}
                      min={12}
                      max={48}
                      onChange={(v) => patch('head_title_size', v)}
                    />
                    <p className={styles.bnLabel}>چینش</p>
                    <Seg
                      options={FESTIVAL_MATRIX_HEAD_ALIGNS}
                      value={settings.head_title_align}
                      onChange={(v) => patch('head_title_align', v)}
                      cols={3}
                    />
                    <ColorRow
                      label="رنگ عنوان"
                      value={settings.head_title_color}
                      fallback="#1a2e14"
                      onChange={(v) => patch('head_title_color', v)}
                    />
                  </>
                ) : null}
                {settings.show_subtitle ? (
                  <ColorRow
                    label="رنگ زیرعنوان"
                    value={settings.subtitle_color}
                    fallback="#5c6b52"
                    onChange={(v) => patch('subtitle_color', v)}
                  />
                ) : null}
                <ColorRow
                  label="رنگ برچسب بالای عنوان"
                  value={settings.eyebrow_color}
                  fallback="#2c481e"
                  onChange={(v) => patch('eyebrow_color', v)}
                />
              </div>
            </Section>
            <Section title="رنگ نوشته‌های کارت">
              <div className={styles.bnStack}>
                <ColorRow
                  label="عنوان کارت"
                  value={settings.card_title_color}
                  fallback="#1a2e14"
                  onChange={(v) => patch('card_title_color', v)}
                />
                <ColorRow
                  label="توضیح کارت"
                  value={settings.card_desc_color}
                  fallback="#5c6b52"
                  onChange={(v) => patch('card_desc_color', v)}
                />
                <ColorRow
                  label="متای کارت"
                  value={settings.card_meta_color}
                  fallback="#5c6b52"
                  onChange={(v) => patch('card_meta_color', v)}
                />
              </div>
            </Section>
            <Section title="لینک مشاهده همه">
              <div className={styles.bnStack}>
                <Toggle
                  checked={!!settings.show_more_link}
                  onChange={(v) => patch('show_more_link', v)}
                  label="نمایش لینک"
                />
                {settings.show_more_link ? (
                  <>
                    <label className={styles.bnField}>
                      <span>متن لینک</span>
                      <input
                        type="text"
                        value={settings.more_label || ''}
                        onChange={(e) => patch('more_label', e.target.value)}
                      />
                    </label>
                    <label className={styles.bnField}>
                      <span>آدرس</span>
                      <input
                        type="text"
                        dir="ltr"
                        value={settings.more_href || ''}
                        onChange={(e) => patch('more_href', e.target.value)}
                      />
                    </label>
                    <ColorRow
                      label="رنگ لینک"
                      value={settings.more_link_color}
                      fallback="#2c481e"
                      onChange={(v) => patch('more_link_color', v)}
                    />
                  </>
                ) : null}
              </div>
            </Section>
          </div>
        ) : null}

        {tab === 'card' ? (
          <div className={styles.bnStack}>
            <Section title="ظاهر کارت">
              <p className={styles.bnLabel}>استایل</p>
              <Seg
                options={FESTIVAL_MATRIX_CARD_STYLES}
                value={settings.card_style}
                onChange={(v) => patch('card_style', v)}
                cols={3}
              />
              <p className={styles.bnLabel} style={{ marginTop: 10 }}>
                هاور
              </p>
              <Seg
                options={FESTIVAL_MATRIX_HOVER_EFFECTS}
                value={settings.hover_effect}
                onChange={(v) => patch('hover_effect', v)}
                cols={3}
              />
              <div className={styles.bnStack} style={{ marginTop: 10 }}>
                <PxField
                  label="شعاع گوشه کارت"
                  value={settings.card_radius}
                  max={80}
                  onChange={(v) => patch('card_radius', v)}
                />
              </div>
            </Section>
          </div>
        ) : null}

        {tab === 'look' ? (
          <div className={styles.bnStack}>
            <Section title="لوگوی شرکت" hint="شکل و جای لوگو را جداگانه تنظیم کنید.">
              <Toggle
                checked={!!settings.show_logo}
                onChange={(v) => patch('show_logo', v)}
                label="نمایش لوگو"
              />
              {settings.show_logo ? (
                <div className={styles.bnStack} style={{ marginTop: 10 }}>
                  <p className={styles.bnLabel}>جای لوگو نسبت به کارت</p>
                  <Seg
                    options={FESTIVAL_MATRIX_IMAGE_OVERFLOWS}
                    value={settings.image_overflow || 'half_top'}
                    onChange={(v) => patch('image_overflow', v)}
                    cols={1}
                  />
                  {settings.image_overflow !== 'inside' ? (
                    <>
                      <p className={styles.bnLabel} style={{ marginTop: 10 }}>
                        شکل لوگو
                      </p>
                      <Seg
                        options={FESTIVAL_MATRIX_IMAGE_SHAPES}
                        value={settings.image_shape || 'circle'}
                        onChange={(v) =>
                          patchMany({
                            image_shape: v,
                            cover_radius:
                              v === 'circle' ? 999 : v === 'square' ? 0 : 18,
                          })
                        }
                        cols={3}
                      />
                      <PxField
                        label="اندازه لوگو"
                        value={settings.image_size}
                        min={64}
                        max={220}
                        onChange={(v) => patch('image_size', v)}
                      />
                      {settings.image_shape === 'rounded' ? (
                        <PxField
                          label="شعاع گوشه لوگو"
                          value={settings.cover_radius}
                          max={80}
                          onChange={(v) => patch('cover_radius', v)}
                        />
                      ) : null}
                    </>
                  ) : (
                    <>
                      <PxField
                        label="ارتفاع تصویر داخل کارت"
                        value={settings.cover_height || settings.image_size}
                        min={64}
                        max={280}
                        onChange={(v) => patch('cover_height', v)}
                      />
                      <PxField
                        label="شعاع پایین تصویر"
                        value={settings.cover_radius}
                        max={80}
                        onChange={(v) => patch('cover_radius', v)}
                      />
                    </>
                  )}
                </div>
              ) : null}
            </Section>
          </div>
        ) : null}

        {tab === 'colors' ? (
          <div className={styles.bnStack}>
            {FESTIVAL_SERVICES_COLOR_GROUPS.map((group) => {
              const fields = FESTIVAL_SERVICES_COLOR_FIELDS.filter((f) =>
                group.keys.includes(f.key),
              )
              if (!fields.length) return null
              return (
                <Section key={group.id} title={group.label}>
                  <div className={styles.bnStack}>
                    {fields.map((f) => (
                      <ColorRow
                        key={f.key}
                        label={f.label}
                        value={settings[f.key]}
                        fallback={f.fallback}
                        onChange={(v) => patch(f.key, v)}
                      />
                    ))}
                  </div>
                </Section>
              )
            })}
          </div>
        ) : null}
      </div>
    </div>
  )
}
