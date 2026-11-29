'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  Copy,
  Eye,
  Images,
  Monitor,
  Palette,
  Play,
  Smartphone,
  SlidersHorizontal,
} from 'lucide-react'
import {
  DEFAULT_SLIDER_WIDGET_SETTINGS,
  SLIDER_DEVICES,
  SLIDER_DOTS_PLACES,
  SLIDER_HEIGHTS,
  SLIDER_INTERVALS,
  buildSliderViewportPatch,
  getSliderVisibilityFlags,
  normalizeSliderWidgetSettings,
  snapshotSliderViewportSettings,
} from '@/config/sliderWidgetSettings'
import {
  BoxRadiusEditor,
  BoxSpacingEditor,
} from './WidgetBarLayoutEditors'
import styles from './AdminWeb.module.css'

const TABS = [
  { id: 'display', label: 'عناصر', Icon: Eye },
  { id: 'layout', label: 'چیدمان', Icon: SlidersHorizontal },
  { id: 'dots', label: 'نقطه‌ها', Icon: Palette },
  { id: 'play', label: 'پخش', Icon: Play },
  { id: 'content', label: 'محتوا', Icon: Images },
]

const WIDTH_OPTIONS = [
  { id: 'container', label: 'کانتینر' },
  { id: 'full', label: 'تمام‌عرض' },
]

const RADIUS_KEY = {
  tl: 'radius_top_left',
  tr: 'radius_top_right',
  br: 'radius_bottom_right',
  bl: 'radius_bottom_left',
}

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

function PxField({ label, value, onChange, max = 240, min = 0 }) {
  return (
    <label className={styles.wsPxField}>
      <span>{label}</span>
      <span className={styles.wsPxInput}>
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

function Seg({ options, value, onChange, cols }) {
  return (
    <div
      className={styles.bnSeg}
      style={{
        gridTemplateColumns: `repeat(${cols || options.length}, minmax(0, 1fr))`,
      }}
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

function ColorRow({ label, value, onChange, allowTransparent = false }) {
  const isTransparent = value === 'transparent'
  const hex = value && /^#/.test(value) ? value : '#0b1220'
  return (
    <div className={styles.wsColorRow}>
      <span className={styles.wsColorRowLabel}>{label}</span>
      <div className={styles.wsColorRowControls}>
        <input
          type="color"
          className={styles.wsColorSwatch}
          value={isTransparent ? '#0b1220' : hex}
          disabled={isTransparent}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
        />
        <input
          type="text"
          className={styles.wsColorHex}
          dir="ltr"
          value={value || ''}
          placeholder="rgba / #hex"
          onChange={(e) => onChange(e.target.value)}
        />
        {allowTransparent ? (
          <button
            type="button"
            className={`${styles.wsTinyBtn} ${
              isTransparent ? styles.wsTinyBtnOn : ''
            }`}
            onClick={() =>
              onChange(isTransparent ? 'rgba(0, 0, 0, 0.25)' : 'transparent')
            }
          >
            شفاف
          </button>
        ) : null}
      </div>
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
 * پنل جمع‌وجور اسلایدر — تب‌آیکن + دسکتاپ/موبایل جدا
 */
export default function WidgetSliderSettings({
  settings: raw,
  onChange,
  type = 'hero_slider',
}) {
  const isFeaturedNews = type === 'featured_news_slider'
  const rawSettings = raw || DEFAULT_SLIDER_WIDGET_SETTINGS
  const [device, setDevice] = useState('desktop')
  const [tab, setTab] = useState('display')
  const visibility = getSliderVisibilityFlags(rawSettings)
  const settings = normalizeSliderWidgetSettings(rawSettings, {
    viewport: device,
  })
  const count = Math.max(1, Math.min(20, Number(rawSettings.count) || 5))
  const offset = Math.max(0, Math.min(40, Number(rawSettings.offset) || 0))

  const patch = (key, value) => {
    onChange(buildSliderViewportPatch(rawSettings, device, key, value))
  }

  const patchRoot = (key, value) => {
    onChange({ [key]: value })
  }

  const copyDesktopToMobile = () => {
    onChange({
      mobile: snapshotSliderViewportSettings(rawSettings, 'desktop'),
    })
    setDevice('mobile')
  }

  const setAllRadius = (v) => {
    const vp = device === 'mobile' ? 'mobile' : 'desktop'
    const current = snapshotSliderViewportSettings(rawSettings, vp)
    onChange({
      [vp]: {
        ...current,
        radius_top_left: v,
        radius_top_right: v,
        radius_bottom_right: v,
        radius_bottom_left: v,
      },
    })
  }

  const radiusAll = Math.max(
    settings.radius_top_left || 0,
    settings.radius_top_right || 0,
    settings.radius_bottom_right || 0,
    settings.radius_bottom_left || 0,
  )

  return (
    <div className={styles.bnPanel}>
      <div className={styles.bnDeviceRow}>
        {SLIDER_DEVICES.map((d) => {
          const on = device === d.id
          const visible =
            d.id === 'desktop'
              ? !!visibility.show_on_desktop
              : !!visibility.show_on_mobile
          const Icon = d.id === 'desktop' ? Monitor : Smartphone
          return (
            <button
              key={d.id}
              type="button"
              className={`${styles.bnDeviceBtn} ${on ? styles.bnDeviceOn : ''}`}
              onClick={() => setDevice(d.id)}
            >
              <Icon size={14} strokeWidth={1.8} />
              <span className={styles.bnDeviceMeta}>
                <strong>{d.label}</strong>
                <em>{visible ? 'نمایش روشن' : 'مخفی'}</em>
              </span>
              <span
                className={`${styles.wsSwitch} ${
                  visible ? styles.wsSwitchOn : ''
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="checkbox"
                  checked={visible}
                  onChange={(e) =>
                    patch(
                      d.id === 'desktop'
                        ? 'show_on_desktop'
                        : 'show_on_mobile',
                      e.target.checked,
                    )
                  }
                  aria-label={
                    d.id === 'desktop'
                      ? 'نمایش در دسکتاپ'
                      : 'نمایش در موبایل'
                  }
                />
                <i />
              </span>
            </button>
          )
        })}
      </div>

      {device === 'mobile' ? (
        <button
          type="button"
          className={styles.bnCopyBtn}
          onClick={copyDesktopToMobile}
        >
          <Copy size={12} strokeWidth={2} />
          کپی تنظیمات دسکتاپ روی موبایل
        </button>
      ) : null}

      <div className={styles.bnTabs} role="tablist" aria-label="بخش تنظیمات">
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
            <Section title="عناصر اسلایدر">
              <div className={styles.bnStack}>
                <Toggle
                  checked={!!settings.show_caption}
                  onChange={(v) => patch('show_caption', v)}
                  label="عنوان و توضیح"
                />
                <Toggle
                  checked={!!settings.show_arrows}
                  onChange={(v) => patch('show_arrows', v)}
                  label="فلش قبلی / بعدی"
                />
                <Toggle
                  checked={!!settings.show_dots}
                  onChange={(v) => patch('show_dots', v)}
                  label="نقطه‌های اسلاید"
                />
                <Toggle
                  checked={!!settings.swipe_drag}
                  onChange={(v) => patch('swipe_drag', v)}
                  label="کشیدن برای عوض کردن"
                  hint="مثل اپ"
                />
              </div>
            </Section>
            {settings.show_dots ? (
              <Section title="جای نقطه‌ها">
                <Seg
                  options={SLIDER_DOTS_PLACES}
                  value={settings.dots_place}
                  onChange={(v) => patch('dots_place', v)}
                />
              </Section>
            ) : null}
          </div>
        ) : null}

        {tab === 'layout' ? (
          <div className={styles.bnStack}>
            <Section title="عرض">
              <Seg
                options={WIDTH_OPTIONS}
                value={settings.full_bleed ? 'full' : 'container'}
                onChange={(id) => patch('full_bleed', id === 'full')}
              />
            </Section>

            <Section title="ارتفاع">
              <Seg
                options={SLIDER_HEIGHTS}
                value={settings.height}
                onChange={(v) => patch('height', v)}
              />
            </Section>

            <BoxRadiusEditor
              all={radiusAll}
              tl={settings.radius_top_left}
              tr={settings.radius_top_right}
              br={settings.radius_bottom_right}
              bl={settings.radius_bottom_left}
              onChangeAll={setAllRadius}
              onChangeCorner={(corner, v) =>
                patch(RADIUS_KEY[corner], v)
              }
              max={64}
            />

            <BoxSpacingEditor
              label="Padding"
              mode="padding"
              top={settings.padding_top}
              right={settings.padding_right}
              bottom={settings.padding_bottom}
              left={settings.padding_left}
              onChange={(side, v) => patch(`padding_${side}`, v)}
            />

            <BoxSpacingEditor
              label={
                settings.full_bleed
                  ? 'Margin (تمام‌عرض: چپ/راست بی‌اثر)'
                  : 'Margin'
              }
              mode="margin"
              top={settings.margin_top}
              right={settings.margin_right}
              bottom={settings.margin_bottom}
              left={settings.margin_left}
              onChange={(side, v) => patch(`margin_${side}`, v)}
            />
          </div>
        ) : null}

        {tab === 'dots' ? (
          settings.show_dots ? (
            <div className={styles.bnStack}>
              <Section title="ظرف نقطه‌ها">
                <div className={styles.wsColorList}>
                  <ColorRow
                    label="پس‌زمینه"
                    value={settings.dots_bg}
                    onChange={(v) => patch('dots_bg', v)}
                    allowTransparent
                  />
                  <ColorRow
                    label="بردر"
                    value={settings.dots_border_color}
                    onChange={(v) => patch('dots_border_color', v)}
                    allowTransparent
                  />
                </div>
                <div className={styles.wsPxGrid}>
                  <PxField
                    label="ضخامت بردر"
                    value={settings.dots_border_width}
                    onChange={(v) => patch('dots_border_width', v)}
                    max={8}
                  />
                  <PxField
                    label="گردی"
                    value={settings.dots_radius}
                    onChange={(v) => patch('dots_radius', v)}
                    max={999}
                  />
                  <PxField
                    label="پدینگ عمودی"
                    value={settings.dots_pad_y}
                    onChange={(v) => patch('dots_pad_y', v)}
                    max={32}
                  />
                  <PxField
                    label="پدینگ افقی"
                    value={settings.dots_pad_x}
                    onChange={(v) => patch('dots_pad_x', v)}
                    max={48}
                  />
                  <PxField
                    label="فاصله"
                    value={settings.dots_gap}
                    onChange={(v) => patch('dots_gap', v)}
                    max={32}
                  />
                  <PxField
                    label="بلور"
                    value={settings.dots_blur}
                    onChange={(v) => patch('dots_blur', v)}
                    max={40}
                  />
                  {settings.dots_place === 'below' ? (
                    <PxField
                      label="فاصله از بالا"
                      value={settings.dots_margin_top}
                      onChange={(v) => patch('dots_margin_top', v)}
                      max={64}
                    />
                  ) : null}
                </div>
              </Section>

              <Section title="سایه">
                <Toggle
                  checked={!!settings.dots_shadow}
                  onChange={(v) => patch('dots_shadow', v)}
                  label="سایه ظرف"
                />
                {settings.dots_shadow ? (
                  <>
                    <div className={styles.wsColorList}>
                      <ColorRow
                        label="رنگ سایه"
                        value={settings.dots_shadow_color}
                        onChange={(v) => patch('dots_shadow_color', v)}
                      />
                    </div>
                    <div className={styles.wsPxGrid}>
                      <PxField
                        label="محو"
                        value={settings.dots_shadow_blur}
                        onChange={(v) => patch('dots_shadow_blur', v)}
                        max={48}
                      />
                      <PxField
                        label="جابه‌جایی"
                        value={settings.dots_shadow_y}
                        onChange={(v) => patch('dots_shadow_y', v)}
                        max={40}
                      />
                    </div>
                  </>
                ) : null}
              </Section>

              <Section title="خود نقطه‌ها">
                <div className={styles.wsColorList}>
                  <ColorRow
                    label="رنگ"
                    value={settings.dots_dot_color}
                    onChange={(v) => patch('dots_dot_color', v)}
                  />
                  <ColorRow
                    label="هاور"
                    value={settings.dots_dot_hover}
                    onChange={(v) => patch('dots_dot_hover', v)}
                  />
                  <ColorRow
                    label="فعال"
                    value={settings.dots_dot_active}
                    onChange={(v) => patch('dots_dot_active', v)}
                  />
                  <ColorRow
                    label="انیمیشن — شروع"
                    value={settings.dots_progress_from}
                    onChange={(v) => patch('dots_progress_from', v)}
                  />
                  <ColorRow
                    label="انیمیشن — پایان"
                    value={settings.dots_progress_to}
                    onChange={(v) => patch('dots_progress_to', v)}
                  />
                </div>
                <div className={styles.wsPxGrid}>
                  <PxField
                    label="اندازه"
                    value={settings.dots_dot_size}
                    onChange={(v) => patch('dots_dot_size', v)}
                    max={24}
                  />
                  <PxField
                    label="عرض فعال"
                    value={settings.dots_dot_active_width}
                    onChange={(v) => patch('dots_dot_active_width', v)}
                    max={64}
                  />
                </div>
              </Section>
            </div>
          ) : (
            <p className={styles.bnHint}>
              اول در تب «عناصر» نمایش نقطه‌ها را روشن کنید.
            </p>
          )
        ) : null}

        {tab === 'play' ? (
          <div className={styles.bnStack}>
            <Section title="پخش خودکار">
              <Toggle
                checked={!!settings.autoplay}
                onChange={(v) => patch('autoplay', v)}
                label="چرخش خودکار"
              />
              {settings.autoplay ? (
                <Seg
                  options={SLIDER_INTERVALS}
                  value={settings.autoplay_ms}
                  onChange={(v) => patch('autoplay_ms', v)}
                />
              ) : null}
            </Section>
          </div>
        ) : null}

        {tab === 'content' ? (
          <div className={styles.bnStack}>
            {isFeaturedNews ? (
              <Section title="اخبار ویژه">
                <div className={styles.wsLabelRow}>
                  <p className={styles.bnLabel}>منبع اسلایدها</p>
                  <Link
                    href="/news-management?tab=featured"
                    className={styles.wsGhostLink}
                  >
                    مدیریت
                  </Link>
                </div>
                <div className={styles.wsPxGrid}>
                  <PxField
                    label="تعداد"
                    value={count}
                    onChange={(v) =>
                      patchRoot('count', Math.max(1, Math.min(20, v || 1)))
                    }
                    min={1}
                    max={20}
                  />
                  <PxField
                    label="افست"
                    value={offset}
                    onChange={(v) =>
                      patchRoot('offset', Math.max(0, Math.min(40, v || 0)))
                    }
                    max={40}
                  />
                </div>
                <p className={styles.bnHint}>
                  افست {offset} = شروع از خبر شماره {offset + 1}
                </p>
              </Section>
            ) : (
              <Section title="اسلایدها">
                <div className={styles.wsLabelRow}>
                  <p className={styles.bnLabel}>مدیریت هیرو</p>
                  <Link href="/hero-slider" className={styles.wsGhostLink}>
                    مدیریت
                  </Link>
                </div>
                <p className={styles.bnHint}>
                  اسلایدها از صفحه مدیریت هیرو خوانده می‌شوند (مشترک برای هر دو
                  دستگاه).
                </p>
              </Section>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}
