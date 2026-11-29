'use client'

import React, { useState } from 'react'
import {
  Eye,
  Image as ImageIcon,
  LayoutGrid,
  Monitor,
  Palette,
  Smartphone,
  Type,
} from 'lucide-react'
import {
  DEFAULT_SECONDHAND_MARKET_SETTINGS,
  SECONDHAND_ARROW_PLACES,
  SECONDHAND_ARROW_STYLES,
  SECONDHAND_COLOR_FIELDS,
  SECONDHAND_COLOR_GROUPS,
  SECONDHAND_DISPLAY_MODES,
  SECONDHAND_IMAGE_OVERFLOWS,
  SECONDHAND_IMAGE_SHAPES,
  SECONDHAND_SORT_OPTIONS,
  SECONDHAND_SPACE_FIELDS,
  SECONDHAND_SURFACE_MODES,
  SECONDHAND_SURFACE_SPANS,
  normalizeSecondhandMarketSettings,
} from '@/config/secondhandMarketWidgetSettings'
import WidgetSecondhandMarketThemes from './WidgetSecondhandMarketThemes'
import styles from './AdminWeb.module.css'

const TABS = [
  { id: 'display', label: 'نمایش', Icon: Eye },
  { id: 'title', label: 'عنوان', Icon: Type },
  { id: 'card', label: 'کارت', Icon: LayoutGrid },
  { id: 'look', label: 'تصویر', Icon: ImageIcon },
  { id: 'colors', label: 'رنگ', Icon: Palette },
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

export default function WidgetSecondhandMarketSettings({
  settings: raw,
  onChange,
}) {
  const settings = normalizeSecondhandMarketSettings(
    raw || DEFAULT_SECONDHAND_MARKET_SETTINGS,
  )
  const [tab, setTab] = useState('display')
  const patch = (key, value) => onChange?.({ [key]: value })
  const patchMany = (obj) => onChange?.(obj)

  return (
    <div className={styles.bnPanel}>
      <WidgetSecondhandMarketThemes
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

      <div className={styles.bnTabs} role="tablist" aria-label="تنظیمات بازارچه دست دوم">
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
            <Section title="چیدمان" hint="ریسایکلر شناور، ظاهر پیشنهادی این ویجت است.">
              <p className={styles.bnLabel}>حالت نمایش</p>
              <Seg
                options={SECONDHAND_DISPLAY_MODES}
                value={settings.display_mode}
                onChange={(v) => patch('display_mode', v)}
                cols={2}
              />
              <p className={styles.bnLabel} style={{ marginTop: 10 }}>
                مرتب‌سازی
              </p>
              <Seg
                options={SECONDHAND_SORT_OPTIONS}
                value={settings.sort}
                onChange={(v) => patch('sort', v)}
                cols={2}
              />
              <div className={styles.bnStack} style={{ marginTop: 10 }}>
                <PxField
                  label="تعداد آگهی"
                  value={settings.limit}
                  min={1}
                  max={24}
                  unit=""
                  onChange={(v) => patch('limit', v)}
                />
                {settings.display_mode === 'recycler' ? (
                  <PxField
                    label="عرض کارت"
                    value={settings.recycler_card_width}
                    min={120}
                    max={320}
                    onChange={(v) => patch('recycler_card_width', v)}
                  />
                ) : null}
                <PxField
                  label="فاصله بین کارت‌ها"
                  value={settings.gap}
                  min={0}
                  max={48}
                  onChange={(v) => patch('gap', v)}
                />
              </div>
            </Section>

            <Section title="عناصر کارت">
              <div className={styles.bnStack}>
                <Toggle
                  checked={!!settings.show_price}
                  onChange={(v) => patch('show_price', v)}
                  label="قیمت"
                />
                <Toggle
                  checked={!!settings.show_lid}
                  onChange={(v) => patch('show_lid', v)}
                  label="برند / سال"
                />
                <Toggle
                  checked={!!settings.show_offers}
                  onChange={(v) => patch('show_offers', v)}
                  label="پیشنهادها"
                />
                <Toggle
                  checked={!!settings.section_full}
                  onChange={(v) => patch('section_full', v)}
                  label="محتوای تمام‌عرض"
                  hint="خاموش = عرض کانتینر سایت · روشن = لب‌به‌لب سکشن"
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
                  {settings.recycler_show_arrows ? (
                    <>
                      <p className={styles.bnLabel}>جایگاه فلش</p>
                      <Seg
                        options={SECONDHAND_ARROW_PLACES}
                        value={settings.recycler_arrow_place}
                        onChange={(v) => patch('recycler_arrow_place', v)}
                        cols={2}
                      />
                      <p className={styles.bnLabel}>شکل فلش</p>
                      <Seg
                        options={SECONDHAND_ARROW_STYLES}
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
                options={SECONDHAND_SURFACE_MODES}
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
                    options={SECONDHAND_SURFACE_SPANS}
                    value={settings.surface_span || 'full'}
                    onChange={(v) => patch('surface_span', v)}
                    cols={2}
                  />
                </div>
              ) : null}
            </Section>

            <Section title="فاصله داخلی">
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 8,
                }}
              >
                {SECONDHAND_SPACE_FIELDS.map((f) => (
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
                    placeholder="بازارچه دست دوم"
                    onChange={(e) => patch('title_text', e.target.value)}
                  />
                </label>
                {settings.show_title ? (
                  <ColorRow
                    label="رنگ عنوان"
                    value={settings.head_title_color}
                    fallback="#1a1f18"
                    onChange={(v) => patch('head_title_color', v)}
                  />
                ) : null}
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
                      fallback="#2C481E"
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
              <p className={styles.bnHint}>
                کارت‌ها از اسکلت شل فروشگاه استفاده می‌کنند؛ رنگ‌ها را از تم یا تب
                رنگ تنظیم کنید.
              </p>
              <PxField
                label="عرض کارت (ریسایکلر)"
                value={settings.recycler_card_width}
                min={120}
                max={320}
                onChange={(v) => patch('recycler_card_width', v)}
              />
              <PxField
                label="فاصله کارت‌ها"
                value={settings.gap}
                min={0}
                max={48}
                onChange={(v) => patch('gap', v)}
              />
            </Section>
          </div>
        ) : null}

        {tab === 'look' ? (
          <div className={styles.bnStack}>
            <Section
              title="تصویر آگهی"
              hint="حالت شناور مثل جدیدترین محصولات است."
            >
              <p className={styles.bnLabel}>بیرون‌زدگی</p>
              <Seg
                options={SECONDHAND_IMAGE_OVERFLOWS}
                value={settings.image_overflow || 'half_top'}
                onChange={(v) => patch('image_overflow', v)}
                cols={1}
              />
              <p className={styles.bnLabel} style={{ marginTop: 10 }}>
                شکل تصویر
              </p>
              <Seg
                options={SECONDHAND_IMAGE_SHAPES}
                value={settings.image_shape}
                onChange={(v) =>
                  patchMany({
                    image_shape: v,
                    image_radius: v === 'circle' ? 999 : 18,
                    image_radius_tl: v === 'circle' ? 999 : 18,
                    image_radius_tr: v === 'circle' ? 999 : 18,
                    image_radius_br: v === 'circle' ? 999 : 18,
                    image_radius_bl: v === 'circle' ? 999 : 18,
                  })
                }
                cols={3}
              />
              <div className={styles.bnStack} style={{ marginTop: 10 }}>
                <PxField
                  label="اندازه تصویر"
                  value={settings.image_size}
                  min={64}
                  max={220}
                  onChange={(v) => patch('image_size', v)}
                />
                <PxField
                  label="شعاع گوشه تصویر"
                  value={settings.image_radius}
                  max={999}
                  onChange={(v) =>
                    patchMany({
                      image_radius: v,
                      image_radius_tl: v,
                      image_radius_tr: v,
                      image_radius_br: v,
                      image_radius_bl: v,
                    })
                  }
                />
              </div>
            </Section>
          </div>
        ) : null}

        {tab === 'colors' ? (
          <div className={styles.bnStack}>
            {SECONDHAND_COLOR_GROUPS.map((group) => {
              const fields = SECONDHAND_COLOR_FIELDS.filter((f) =>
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
