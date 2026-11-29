'use client'

import React, { useState } from 'react'
import {
  Eye,
  Image as ImageIcon,
  LayoutGrid,
  Monitor,
  Palette,
  Smartphone,
  Sparkles,
  Type,
} from 'lucide-react'
import {
  DEFAULT_SHOP_WIDGET_SETTINGS,
  SHOP_CARD_STYLES,
  SHOP_COLOR_FIELDS,
  SHOP_COLOR_GROUPS,
  SHOP_CTA_STYLES,
  SHOP_DISPLAY_MODES,
  SHOP_HEAD_TITLE_ALIGNS,
  SHOP_HOVER_EFFECTS,
  SHOP_IMAGE_OVERFLOWS,
  SHOP_IMAGE_SHAPES,
  SHOP_MARGIN_FIELDS,
  SHOP_RECYCLER_ARROW_PLACES,
  SHOP_RECYCLER_ARROW_STYLES,
  SHOP_RECYCLER_PRESETS,
  SHOP_SPACE_FIELDS,
  SHOP_SURFACE_MODES,
  SHOP_SURFACE_SPANS,
  normalizeShopWidgetSettings,
} from '@/config/shopWidgetSettings'
import WidgetLatestProductsThemes from './WidgetLatestProductsThemes'
import styles from './AdminWeb.module.css'

const TABS = [
  { id: 'display', label: 'نمایش', Icon: Eye },
  { id: 'preset', label: 'اسکلتون', Icon: Sparkles },
  { id: 'title', label: 'عنوان', Icon: Type },
  { id: 'card', label: 'کارت', Icon: LayoutGrid },
  { id: 'look', label: 'تصویر', Icon: ImageIcon },
  { id: 'colors', label: 'رنگ', Icon: Palette },
]

const DISPLAY_MODES = SHOP_DISPLAY_MODES.filter((m) => m.id !== 'stories')

const CONTENT_TOGGLES = [
  { key: 'show_image', label: 'تصویر محصول' },
  { key: 'show_product_title', label: 'عنوان محصول' },
  { key: 'show_lid', label: 'توضیح کوتاه' },
  { key: 'show_price', label: 'قیمت' },
  { key: 'show_discount', label: 'تخفیف' },
  { key: 'show_shop', label: 'نام فروشگاه' },
  { key: 'show_rating', label: 'امتیاز' },
  { key: 'show_add_button', label: 'دکمه افزودن' },
  { key: 'show_like', label: 'علاقه‌مندی' },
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

/**
 * تنظیمات حرفه‌ای ویجت «جدیدترین محصولات» — الگوی BN
 */
export default function WidgetLatestProductsSettings({
  settings: raw,
  onChange,
}) {
  const settings = normalizeShopWidgetSettings(
    raw || DEFAULT_SHOP_WIDGET_SETTINGS,
    'latest_products',
  )
  const [tab, setTab] = useState('display')
  const patch = (key, value) => onChange?.({ [key]: value })
  const patchMany = (obj) => onChange?.(obj)

  return (
    <div className={styles.bnPanel}>
      <WidgetLatestProductsThemes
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

      <div className={styles.bnTabs} role="tablist" aria-label="تنظیمات جدیدترین محصولات">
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
            <Section
              title="چیدمان"
              hint="ریسایکلر افقی حالت پیشنهادی این ویجت است."
            >
              <p className={styles.bnLabel}>حالت نمایش</p>
              <Seg
                options={DISPLAY_MODES}
                value={settings.display_mode}
                onChange={(v) => patch('display_mode', v)}
                cols={3}
              />
              <div className={styles.bnStack} style={{ marginTop: 10 }}>
                <PxField
                  label="تعداد محصول"
                  value={settings.limit}
                  min={1}
                  max={48}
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

            <Section title="عناصر سکشن">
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
                <Toggle
                  checked={!!settings.use_demo_data}
                  onChange={(v) => patch('use_demo_data', v)}
                  label="داده نمونه"
                  hint="اگر API خالی بود برای پیش‌نمایش"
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
                        options={SHOP_RECYCLER_ARROW_PLACES}
                        value={
                          settings.recycler_arrow_place === 'sides'
                            ? 'overlay'
                            : settings.recycler_arrow_place
                        }
                        onChange={(v) => patch('recycler_arrow_place', v)}
                        cols={1}
                      />
                      <p className={styles.bnLabel}>شکل فلش</p>
                      <Seg
                        options={SHOP_RECYCLER_ARROW_STYLES}
                        value={settings.recycler_arrow_style}
                        onChange={(v) => {
                          const r = v === 'square' ? 10 : 999
                          patchMany({
                            recycler_arrow_style: v,
                            recycler_arrow_radius: r,
                            recycler_arrow_radius_tl: r,
                            recycler_arrow_radius_tr: r,
                            recycler_arrow_radius_br: r,
                            recycler_arrow_radius_bl: r,
                          })
                        }}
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
                options={SHOP_SURFACE_MODES}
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
                    options={SHOP_SURFACE_SPANS}
                    value={settings.surface_span || 'full'}
                    onChange={(v) => patch('surface_span', v)}
                    cols={2}
                  />
                </div>
              ) : null}
            </Section>

            <Section title="فاصله داخلی و بیرونی">
              <p className={styles.bnLabel}>پدینگ</p>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 8,
                }}
              >
                {SHOP_SPACE_FIELDS.map((f) => (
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
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 8,
                }}
              >
                {SHOP_MARGIN_FIELDS.map((f) => (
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

        {tab === 'preset' ? (
          <div className={styles.bnStack}>
            <Section
              title="اسکلتون آماده"
              hint="با یک کلیک ظاهر کارت، تصویر و فلش‌ها یکجا اعمال می‌شود."
            >
              <div className={styles.wsPresetGrid}>
                {SHOP_RECYCLER_PRESETS.map((preset) => {
                  const on = settings.recycler_preset === preset.id
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      className={`${styles.wsPresetCard} ${
                        on ? styles.wsPresetCardOn : ''
                      }`}
                      onClick={() =>
                        patchMany({
                          ...preset.patch,
                          _keep_image_style: true,
                        })
                      }
                    >
                      <div
                        className={`${styles.wsPresetSkel} ${
                          styles[`wsPresetSkel_${preset.skeleton}`] || ''
                        }`}
                        aria-hidden
                      >
                        <span className={styles.wsPresetSkelArrow} />
                        <div className={styles.wsPresetSkelCards}>
                          <div className={styles.wsPresetSkelCard}>
                            <i className={styles.wsPresetSkelImg} />
                            <i className={styles.wsPresetSkelLine} />
                            <i className={styles.wsPresetSkelLineShort} />
                            <i className={styles.wsPresetSkelBtn} />
                          </div>
                          <div className={styles.wsPresetSkelCard}>
                            <i className={styles.wsPresetSkelImg} />
                            <i className={styles.wsPresetSkelLine} />
                            <i className={styles.wsPresetSkelLineShort} />
                            <i className={styles.wsPresetSkelBtn} />
                          </div>
                        </div>
                        <span className={styles.wsPresetSkelArrow} />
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
                    placeholder="جدیدترین محصولات"
                    onChange={(e) => patch('title_text', e.target.value)}
                  />
                </label>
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
                      options={SHOP_HEAD_TITLE_ALIGNS}
                      value={settings.head_title_align}
                      onChange={(v) => patch('head_title_align', v)}
                      cols={2}
                    />
                    <ColorRow
                      label="رنگ عنوان"
                      value={settings.head_title_color}
                      fallback="#3f3f3f"
                      onChange={(v) => patch('head_title_color', v)}
                    />
                  </>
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
                      fallback="#ff00a6"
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
                options={SHOP_CARD_STYLES}
                value={settings.card_style}
                onChange={(v) => patch('card_style', v)}
                cols={2}
              />
              <p className={styles.bnLabel} style={{ marginTop: 10 }}>
                هاور
              </p>
              <Seg
                options={SHOP_HOVER_EFFECTS}
                value={settings.hover_effect}
                onChange={(v) => patch('hover_effect', v)}
                cols={2}
              />
              <div className={styles.bnStack} style={{ marginTop: 10 }}>
                <PxField
                  label="شعاع گوشه کارت"
                  value={settings.card_radius}
                  max={80}
                  onChange={(v) =>
                    patchMany({
                      card_radius: v,
                      card_radius_tl: v,
                      card_radius_tr: v,
                      card_radius_br: v,
                      card_radius_bl: v,
                    })
                  }
                />
              </div>
            </Section>
            <Section title="دکمه افزودن">
              <p className={styles.bnLabel}>استایل دکمه</p>
              <Seg
                options={SHOP_CTA_STYLES}
                value={settings.cta_style}
                onChange={(v) => patch('cta_style', v)}
                cols={2}
              />
              <div className={styles.bnStack} style={{ marginTop: 10 }}>
                <PxField
                  label="ارتفاع دکمه"
                  value={settings.btn_height}
                  min={24}
                  max={64}
                  onChange={(v) => patch('btn_height', v)}
                />
                <PxField
                  label="شعاع دکمه"
                  value={settings.btn_radius}
                  max={999}
                  onChange={(v) =>
                    patchMany({
                      btn_radius: v,
                      btn_radius_tl: v,
                      btn_radius_tr: v,
                      btn_radius_br: v,
                      btn_radius_bl: v,
                    })
                  }
                />
              </div>
            </Section>
          </div>
        ) : null}

        {tab === 'look' ? (
          <div className={styles.bnStack}>
            <Section
              title="تصویر محصول"
              hint="حالت شناور، امضای این ویجت است."
            >
              <p className={styles.bnLabel}>بیرون‌زدگی</p>
              <Seg
                options={SHOP_IMAGE_OVERFLOWS}
                value={settings.image_overflow || 'half_top'}
                onChange={(v) =>
                  patchMany({
                    image_overflow: v,
                    _keep_image_style: true,
                  })
                }
                cols={1}
              />
              <p className={styles.bnLabel} style={{ marginTop: 10 }}>
                شکل تصویر
              </p>
              <Seg
                options={SHOP_IMAGE_SHAPES}
                value={settings.image_shape}
                onChange={(v) =>
                  patchMany({
                    image_shape: v,
                    image_radius: v === 'circle' ? 999 : settings.image_radius,
                    image_radius_tl: v === 'circle' ? 999 : settings.image_radius_tl,
                    image_radius_tr: v === 'circle' ? 999 : settings.image_radius_tr,
                    image_radius_br: v === 'circle' ? 999 : settings.image_radius_br,
                    image_radius_bl: v === 'circle' ? 999 : settings.image_radius_bl,
                    _keep_image_style: true,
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
                  onChange={(v) =>
                    patchMany({ image_size: v, _keep_image_style: true })
                  }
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
                      _keep_image_style: true,
                    })
                  }
                />
              </div>
            </Section>
          </div>
        ) : null}

        {tab === 'colors' ? (
          <div className={styles.bnStack}>
            {SHOP_COLOR_GROUPS.map((group) => {
              const fields = SHOP_COLOR_FIELDS.filter((f) =>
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
            <Section title="فلش ریسایکلر">
              <div className={styles.bnStack}>
                <ColorRow
                  label="پس‌زمینه"
                  value={settings.recycler_arrow_bg}
                  fallback="#ffffff"
                  onChange={(v) => patch('recycler_arrow_bg', v)}
                />
                <ColorRow
                  label="آیکون"
                  value={settings.recycler_arrow_color}
                  fallback="#3f3f3f"
                  onChange={(v) => patch('recycler_arrow_color', v)}
                />
                <ColorRow
                  label="حاشیه"
                  value={settings.recycler_arrow_border}
                  fallback="#dbdbdb"
                  onChange={(v) => patch('recycler_arrow_border', v)}
                />
              </div>
            </Section>
          </div>
        ) : null}
      </div>
    </div>
  )
}
