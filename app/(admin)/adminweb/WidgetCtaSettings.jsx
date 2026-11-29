'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  Eye,
  LayoutTemplate,
  Monitor,
  Palette,
  Smartphone,
  Type,
} from 'lucide-react'
import {
  CTA_FONTS,
  CTA_LAYOUTS,
  CTA_MARGIN_FIELDS,
  CTA_SPACE_FIELDS,
  CTA_THEME_FALLBACK_COLORS,
  DEFAULT_CTA_WIDGET_SETTINGS,
  normalizeCtaWidgetSettings,
} from '@/config/ctaWidgetSettings'
import WidgetCtaThemes from './WidgetCtaThemes'
import styles from './AdminWeb.module.css'

const TABS = [
  { id: 'display', label: 'نمایش', Icon: Eye },
  { id: 'layout', label: 'اسکلتون', Icon: LayoutTemplate },
  { id: 'content', label: 'محتوا', Icon: Type },
  { id: 'colors', label: 'رنگ', Icon: Palette },
]

/** ایران / ایران‌بولد / ایران‌اکسترا */
const CTA_IRAN_FONTS = CTA_FONTS.filter((f) =>
  ['iran', 'iran_bold', 'iran_extra'].includes(f.id),
)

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

function PxField({ label, value, onChange, min = 0, max = 240 }) {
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
        <em>px</em>
      </span>
    </label>
  )
}

function ColorRow({ label, value, onChange, allowTransparent = false }) {
  const isTransparent = value === 'transparent'
  const hex =
    value && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value) ? value : '#0b1220'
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
          value={isTransparent ? '#0b1220' : colorVal}
          disabled={isTransparent}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
        />
        <input
          type="text"
          dir="ltr"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        />
        {allowTransparent ? (
          <button
            type="button"
            className={styles.wsTinyBtn}
            onClick={() => onChange(isTransparent ? '#FEF3E2' : 'transparent')}
          >
            {isTransparent ? 'رنگ' : 'شفاف'}
          </button>
        ) : value ? (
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

export default function WidgetCtaSettings({ settings: raw, onChange }) {
  const settings = normalizeCtaWidgetSettings(
    raw || DEFAULT_CTA_WIDGET_SETTINGS,
  )
  const [tab, setTab] = useState('display')
  const patch = (key, value) => onChange?.({ [key]: value })
  const patchMany = (obj) => onChange?.(obj)

  return (
    <div className={styles.bnPanel}>
      <WidgetCtaThemes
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
            on: settings.show_on_desktop !== false,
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

      <div className={styles.bnTabs} role="tablist" aria-label="تنظیمات تماس و درخواست">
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
                  checked={!!settings.section_full}
                  onChange={(v) => patch('section_full', v)}
                  label="سکشن تمام‌عرض"
                  hint="پس‌زمینه لب‌به‌لب صفحه"
                />
                <Toggle
                  checked={!!settings.show_eyebrow}
                  onChange={(v) => patch('show_eyebrow', v)}
                  label="eyebrow"
                />
                <Toggle
                  checked={!!settings.show_channels}
                  onChange={(v) => patch('show_channels', v)}
                  label="کانال‌های تماس"
                />
                <Toggle
                  checked={!!settings.show_form}
                  onChange={(v) => patch('show_form', v)}
                  label="فرم درخواست"
                />
                <Toggle
                  checked={!!settings.show_email_field}
                  onChange={(v) => patch('show_email_field', v)}
                  label="فیلد ایمیل"
                />
                <Toggle
                  checked={!!settings.show_request_type}
                  onChange={(v) => patch('show_request_type', v)}
                  label="نوع درخواست"
                />
                <Toggle
                  checked={!!settings.show_bg_grid}
                  onChange={(v) => patch('show_bg_grid', v)}
                  label="شبکه پس‌زمینه"
                />
                <Toggle
                  checked={!!settings.show_bg_orb}
                  onChange={(v) => patch('show_bg_orb', v)}
                  label="نور تزئینی"
                />
                <Toggle
                  checked={!!settings.form_shadow}
                  onChange={(v) => patch('form_shadow', v)}
                  label="سایه کارت فرم"
                />
              </div>
            </Section>

            <Section title="اندازه و فاصله">
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 8,
                }}
              >
                <PxField
                  label="عرض محتوا"
                  value={settings.max_width}
                  onChange={(v) => patch('max_width', v)}
                  min={560}
                  max={1600}
                />
                <PxField
                  label="فاصله ستون‌ها"
                  value={settings.columns_gap}
                  onChange={(v) => patch('columns_gap', v)}
                  max={80}
                />
                <PxField
                  label="سایز عنوان"
                  value={settings.title_size}
                  onChange={(v) => patch('title_size', v)}
                  min={16}
                  max={48}
                />
                <PxField
                  label="سایز توضیح"
                  value={settings.desc_size}
                  onChange={(v) => patch('desc_size', v)}
                  min={12}
                  max={24}
                />
                <PxField
                  label="گردی فرم"
                  value={settings.form_radius}
                  onChange={(v) => patch('form_radius', v)}
                  max={40}
                />
                <PxField
                  label="گردی دکمه"
                  value={settings.button_radius}
                  onChange={(v) => patch('button_radius', v)}
                  max={28}
                />
                <PxField
                  label="گردی اینپوت"
                  value={settings.input_radius}
                  onChange={(v) => patch('input_radius', v)}
                  max={28}
                />
                <PxField
                  label="پدینگ فرم"
                  value={settings.form_padding}
                  onChange={(v) => patch('form_padding', v)}
                  max={48}
                />
              </div>
            </Section>

            <Section title="پدینگ سکشن">
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 8,
                }}
              >
                {CTA_SPACE_FIELDS.map((f) => (
                  <PxField
                    key={f.key}
                    label={f.label}
                    value={settings[f.key]}
                    onChange={(v) => patch(f.key, v)}
                    max={200}
                  />
                ))}
              </div>
              <p className={styles.bnLabel} style={{ marginTop: 10 }}>
                مارجین
              </p>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 8,
                }}
              >
                {CTA_MARGIN_FIELDS.map((f) => (
                  <PxField
                    key={f.key}
                    label={f.label}
                    value={settings[f.key]}
                    onChange={(v) => patch(f.key, v)}
                    max={120}
                  />
                ))}
              </div>
            </Section>

            <Section title="فونت" hint="ایران · ایران‌بولد · ایران‌اکسترا">
              <p className={styles.bnLabel}>عنوان</p>
              <Seg
                options={CTA_IRAN_FONTS}
                value={
                  ['iran', 'iran_bold', 'iran_extra'].includes(settings.title_font)
                    ? settings.title_font
                    : 'iran_extra'
                }
                onChange={(v) => patch('title_font', v)}
                cols={3}
              />
              <p className={styles.bnLabel} style={{ marginTop: 10 }}>
                متن
              </p>
              <Seg
                options={CTA_IRAN_FONTS}
                value={
                  ['iran', 'iran_bold', 'iran_extra'].includes(settings.body_font)
                    ? settings.body_font
                    : 'iran'
                }
                onChange={(v) => patch('body_font', v)}
                cols={3}
              />
              <p className={styles.bnLabel} style={{ marginTop: 10 }}>
                فرم
              </p>
              <Seg
                options={CTA_IRAN_FONTS}
                value={
                  ['iran', 'iran_bold', 'iran_extra'].includes(settings.form_font)
                    ? settings.form_font
                    : 'iran_bold'
                }
                onChange={(v) => patch('form_font', v)}
                cols={3}
              />
            </Section>
          </div>
        ) : null}

        {tab === 'layout' ? (
          <div className={styles.bnStack}>
            <Section
              title="اسکلتون چیدمان"
              hint="با یک کلیک جای متن و فرم عوض می‌شود."
            >
              <div className={styles.wsPresetGrid}>
                {CTA_LAYOUTS.map((preset) => {
                  const on = settings.layout === preset.id
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      className={`${styles.wsPresetCard} ${
                        on ? styles.wsPresetCardOn : ''
                      }`}
                      onClick={() => patchMany({ layout: preset.id })}
                    >
                      <div
                        className={`${styles.wsPresetSkel} ${
                          styles[`wsCtaSkel_${preset.skeleton}`] || ''
                        }`}
                        aria-hidden
                      >
                        <i className={styles.wsCtaSkelInfo} />
                        <i className={styles.wsCtaSkelForm} />
                      </div>
                      <strong>{preset.label}</strong>
                      <small>{preset.desc}</small>
                    </button>
                  )
                })}
              </div>
            </Section>
          </div>
        ) : null}

        {tab === 'content' ? (
          <div className={styles.bnStack}>
            <Section title="متن ویجت">
              <div className={styles.bnStack}>
                <label className={styles.bnField}>
                  <span>eyebrow</span>
                  <input
                    type="text"
                    value={settings.eyebrow_text || ''}
                    placeholder="ارتباط با سلنیرو"
                    onChange={(e) => patch('eyebrow_text', e.target.value)}
                  />
                </label>
                <label className={styles.bnField}>
                  <span>عنوان فرم</span>
                  <input
                    type="text"
                    value={settings.form_title || ''}
                    placeholder="فرم درخواست"
                    onChange={(e) => patch('form_title', e.target.value)}
                  />
                </label>
                <label className={styles.bnField}>
                  <span>زیرعنوان فرم</span>
                  <input
                    type="text"
                    value={settings.form_subtitle || ''}
                    placeholder="در کمتر از یک دقیقه ارسال کنید"
                    onChange={(e) => patch('form_subtitle', e.target.value)}
                  />
                </label>
              </div>
            </Section>
            <Section
              title="منبع داده"
              hint="عنوان، تلفن و ایمیل از تنظیمات سایت می‌آید."
            >
              <div className={styles.bnStack}>
                <Link href="/site-settings" className={styles.wsGhostLink}>
                  تنظیمات سایت
                </Link>
                <Link href="/request-types" className={styles.wsGhostLink}>
                  مدیریت انواع درخواست
                </Link>
              </div>
            </Section>
          </div>
        ) : null}

        {tab === 'colors' ? (
          <div className={styles.bnStack}>
            <Section
              title="رنگ دستی"
              hint="با انتخاب تم از بالا، رنگ‌ها یکجا اعمال می‌شوند. برای ویرایش دستی، تم سایت را خاموش کنید."
            >
              <Toggle
                checked={!!settings.use_site_theme}
                onChange={(v) =>
                  patchMany({
                    use_site_theme: v,
                    theme_id: v ? 'cta_site_cream' : settings.theme_id || '',
                  })
                }
                label="تم سایت (کرم و طلایی)"
                hint="#FEF3E2 · #F4AE52 · #D4621A · #2A1A0E"
              />
            </Section>
            {!settings.use_site_theme ? (
              <>
                <Section title="پس‌زمینه">
                  <div className={styles.bnStack}>
                    <ColorRow
                      label="شروع"
                      value={settings.bg_from}
                      onChange={(v) => patch('bg_from', v)}
                    />
                    <ColorRow
                      label="پایان"
                      value={settings.bg_to}
                      onChange={(v) => patch('bg_to', v)}
                    />
                    <ColorRow
                      label="نور گرادیان"
                      value={settings.bg_accent}
                      onChange={(v) => patch('bg_accent', v)}
                    />
                  </div>
                </Section>
                <Section title="متن">
                  <div className={styles.bnStack}>
                    <ColorRow
                      label="عنوان"
                      value={settings.title_color}
                      onChange={(v) => patch('title_color', v)}
                    />
                    <ColorRow
                      label="متن"
                      value={settings.text_color}
                      onChange={(v) => patch('text_color', v)}
                    />
                    <ColorRow
                      label="ثانویه"
                      value={settings.muted_color}
                      onChange={(v) => patch('muted_color', v)}
                    />
                    <ColorRow
                      label="اکسنت"
                      value={settings.accent_color}
                      onChange={(v) => patch('accent_color', v)}
                    />
                    <ColorRow
                      label="اکسنت تیره"
                      value={settings.accent_deep}
                      onChange={(v) => patch('accent_deep', v)}
                    />
                  </div>
                </Section>
                <Section title="فرم و دکمه">
                  <div className={styles.bnStack}>
                    <ColorRow
                      label="کارت (شروع)"
                      value={settings.card_from}
                      onChange={(v) => patch('card_from', v)}
                    />
                    <ColorRow
                      label="کارت (پایان)"
                      value={settings.card_to}
                      onChange={(v) => patch('card_to', v)}
                    />
                    <ColorRow
                      label="بردر کارت"
                      value={settings.card_border}
                      onChange={(v) => patch('card_border', v)}
                      allowTransparent
                    />
                    <ColorRow
                      label="اینپوت"
                      value={settings.input_bg}
                      onChange={(v) => patch('input_bg', v)}
                    />
                    <ColorRow
                      label="دکمه (شروع)"
                      value={settings.button_from}
                      onChange={(v) => patch('button_from', v)}
                    />
                    <ColorRow
                      label="دکمه (پایان)"
                      value={settings.button_to}
                      onChange={(v) => patch('button_to', v)}
                    />
                    <ColorRow
                      label="متن دکمه"
                      value={settings.button_text}
                      onChange={(v) => patch('button_text', v)}
                    />
                    <ColorRow
                      label="کانال تماس"
                      value={settings.channel_bg}
                      onChange={(v) => patch('channel_bg', v)}
                    />
                  </div>
                </Section>
              </>
            ) : (
              <p className={styles.bnHint}>
                پیش‌فرض سایت:{' '}
                {Object.values(CTA_THEME_FALLBACK_COLORS)
                  .filter((c) => String(c).startsWith('#'))
                  .slice(0, 4)
                  .join(' · ')}
              </p>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}
