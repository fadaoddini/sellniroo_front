'use client'

import React, { useMemo, useState } from 'react'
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
import { useLanguage } from '@/contexts/LanguageContext'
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

const WIDTH_OPTIONS_FA = [
  { id: 'container', label: 'کانتینر' },
  { id: 'full', label: 'تمام‌عرض' },
]
const WIDTH_OPTIONS_EN = [
  { id: 'container', label: 'Container' },
  { id: 'full', label: 'Full width' },
]

const HEIGHTS_EN = [
  { id: 'sm', label: 'Short' },
  { id: 'md', label: 'Medium' },
  { id: 'lg', label: 'Tall' },
]
const INTERVALS_EN = [
  { id: 3000, label: '3 sec' },
  { id: 5000, label: '5 sec' },
  { id: 8000, label: '8 sec' },
]
const DOTS_PLACES_EN = [
  { id: 'overlay', label: 'On slider' },
  { id: 'below', label: 'Below slider' },
]
const DEVICES_EN = [
  { id: 'desktop', label: 'Desktop' },
  { id: 'mobile', label: 'Mobile / app' },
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

function ColorRow({
  label,
  value,
  onChange,
  allowTransparent = false,
  clearLabel = 'شفاف',
}) {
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
            {clearLabel}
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
  const { language, dir } = useLanguage()
  const isEn = language === 'en'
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

  const t = useMemo(
    () =>
      isEn
        ? {
            tabs: [
              { id: 'display', label: 'Elements', Icon: Eye },
              { id: 'layout', label: 'Layout', Icon: SlidersHorizontal },
              { id: 'dots', label: 'Dots', Icon: Palette },
              { id: 'play', label: 'Playback', Icon: Play },
              { id: 'content', label: 'Content', Icon: Images },
            ],
            visibleOn: 'Visible',
            hidden: 'Hidden',
            showDesktop: 'Show on desktop',
            showMobile: 'Show on mobile',
            copyDesktop: 'Copy desktop settings to mobile',
            tabsAria: 'Settings sections',
            elements: 'Slider elements',
            caption: 'Title & description',
            arrows: 'Prev / next arrows',
            dots: 'Slide dots',
            swipe: 'Drag to change slide',
            swipeHint: 'App-like',
            dotsPlace: 'Dots position',
            width: 'Width',
            height: 'Height',
            marginFull: 'Margin (full width: left/right ignored)',
            dotsBox: 'Dots container',
            bg: 'Background',
            border: 'Border',
            borderW: 'Border width',
            radius: 'Radius',
            padY: 'Vertical padding',
            padX: 'Horizontal padding',
            gap: 'Gap',
            blur: 'Blur',
            marginTop: 'Top gap',
            shadow: 'Shadow',
            shadowBox: 'Container shadow',
            shadowColor: 'Shadow color',
            soft: 'Softness',
            offsetY: 'Offset',
            dotsSelf: 'Dots',
            color: 'Color',
            hover: 'Hover',
            active: 'Active',
            animFrom: 'Animation — start',
            animTo: 'Animation — end',
            size: 'Size',
            activeW: 'Active width',
            dotsOff: 'Turn on dots in the Elements tab first.',
            autoplay: 'Autoplay',
            rotate: 'Auto rotate',
            featured: 'Featured news',
            source: 'Slide source',
            manage: 'Manage',
            count: 'Count',
            off: 'Offset',
            offsetHint: (n) => `Offset ${n} = start from news #${n + 1}`,
            slides: 'Slides',
            heroManage: 'Hero manager',
            contentHint:
              'Slides are edited in Hero manager (FA + EN titles). Shared for both devices.',
            transparent: 'Clear',
          }
        : {
            tabs: [
              { id: 'display', label: 'عناصر', Icon: Eye },
              { id: 'layout', label: 'چیدمان', Icon: SlidersHorizontal },
              { id: 'dots', label: 'نقطه‌ها', Icon: Palette },
              { id: 'play', label: 'پخش', Icon: Play },
              { id: 'content', label: 'محتوا', Icon: Images },
            ],
            visibleOn: 'نمایش روشن',
            hidden: 'مخفی',
            showDesktop: 'نمایش در دسکتاپ',
            showMobile: 'نمایش در موبایل',
            copyDesktop: 'کپی تنظیمات دسکتاپ روی موبایل',
            tabsAria: 'بخش تنظیمات',
            elements: 'عناصر اسلایدر',
            caption: 'عنوان و توضیح',
            arrows: 'فلش قبلی / بعدی',
            dots: 'نقطه‌های اسلاید',
            swipe: 'کشیدن برای عوض کردن',
            swipeHint: 'مثل اپ',
            dotsPlace: 'جای نقطه‌ها',
            width: 'عرض',
            height: 'ارتفاع',
            marginFull: 'Margin (تمام‌عرض: چپ/راست بی‌اثر)',
            dotsBox: 'ظرف نقطه‌ها',
            bg: 'پس‌زمینه',
            border: 'بردر',
            borderW: 'ضخامت بردر',
            radius: 'گردی',
            padY: 'پدینگ عمودی',
            padX: 'پدینگ افقی',
            gap: 'فاصله',
            blur: 'بلور',
            marginTop: 'فاصله از بالا',
            shadow: 'سایه',
            shadowBox: 'سایه ظرف',
            shadowColor: 'رنگ سایه',
            soft: 'محو',
            offsetY: 'جابه‌جایی',
            dotsSelf: 'خود نقطه‌ها',
            color: 'رنگ',
            hover: 'هاور',
            active: 'فعال',
            animFrom: 'انیمیشن — شروع',
            animTo: 'انیمیشن — پایان',
            size: 'اندازه',
            activeW: 'عرض فعال',
            dotsOff: 'اول در تب «عناصر» نمایش نقطه‌ها را روشن کنید.',
            autoplay: 'پخش خودکار',
            rotate: 'چرخش خودکار',
            featured: 'اخبار ویژه',
            source: 'منبع اسلایدها',
            manage: 'مدیریت',
            count: 'تعداد',
            off: 'افست',
            offsetHint: (n) => `افست ${n} = شروع از خبر شماره ${n + 1}`,
            slides: 'اسلایدها',
            heroManage: 'مدیریت هیرو',
            contentHint:
              'اسلایدها از صفحه مدیریت هیرو خوانده می‌شوند (عنوان فارسی و انگلیسی). مشترک برای هر دو دستگاه.',
            transparent: 'شفاف',
          },
    [isEn],
  )

  const devices = isEn ? DEVICES_EN : SLIDER_DEVICES
  const widthOptions = isEn ? WIDTH_OPTIONS_EN : WIDTH_OPTIONS_FA
  const heightOptions = isEn ? HEIGHTS_EN : SLIDER_HEIGHTS
  const intervalOptions = isEn ? INTERVALS_EN : SLIDER_INTERVALS
  const dotsPlaceOptions = isEn ? DOTS_PLACES_EN : SLIDER_DOTS_PLACES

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
    <div className={styles.bnPanel} dir={dir} lang={isEn ? 'en' : 'fa'}>
      <div className={styles.bnDeviceRow}>
        {devices.map((d) => {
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
                <em>{visible ? t.visibleOn : t.hidden}</em>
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
                    d.id === 'desktop' ? t.showDesktop : t.showMobile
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
          {t.copyDesktop}
        </button>
      ) : null}

      <div className={styles.bnTabs} role="tablist" aria-label={t.tabsAria}>
        {t.tabs.map(({ id, label, Icon }) => {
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
            <Section title={t.elements}>
              <div className={styles.bnStack}>
                <Toggle
                  checked={!!settings.show_caption}
                  onChange={(v) => patch('show_caption', v)}
                  label={t.caption}
                />
                <Toggle
                  checked={!!settings.show_arrows}
                  onChange={(v) => patch('show_arrows', v)}
                  label={t.arrows}
                />
                <Toggle
                  checked={!!settings.show_dots}
                  onChange={(v) => patch('show_dots', v)}
                  label={t.dots}
                />
                <Toggle
                  checked={!!settings.swipe_drag}
                  onChange={(v) => patch('swipe_drag', v)}
                  label={t.swipe}
                  hint={t.swipeHint}
                />
              </div>
            </Section>
            {settings.show_dots ? (
              <Section title={t.dotsPlace}>
                <Seg
                  options={dotsPlaceOptions}
                  value={settings.dots_place}
                  onChange={(v) => patch('dots_place', v)}
                />
              </Section>
            ) : null}
          </div>
        ) : null}

        {tab === 'layout' ? (
          <div className={styles.bnStack}>
            <Section title={t.width}>
              <Seg
                options={widthOptions}
                value={settings.full_bleed ? 'full' : 'container'}
                onChange={(id) => patch('full_bleed', id === 'full')}
              />
            </Section>

            <Section title={t.height}>
              <Seg
                options={heightOptions}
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
              label={settings.full_bleed ? t.marginFull : 'Margin'}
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
              <Section title={t.dotsBox}>
                <div className={styles.wsColorList}>
                  <ColorRow
                    label={t.bg}
                    value={settings.dots_bg}
                    onChange={(v) => patch('dots_bg', v)}
                    allowTransparent
                    clearLabel={t.transparent}
                  />
                  <ColorRow
                    label={t.border}
                    value={settings.dots_border_color}
                    onChange={(v) => patch('dots_border_color', v)}
                    allowTransparent
                    clearLabel={t.transparent}
                  />
                </div>
                <div className={styles.wsPxGrid}>
                  <PxField
                    label={t.borderW}
                    value={settings.dots_border_width}
                    onChange={(v) => patch('dots_border_width', v)}
                    max={8}
                  />
                  <PxField
                    label={t.radius}
                    value={settings.dots_radius}
                    onChange={(v) => patch('dots_radius', v)}
                    max={999}
                  />
                  <PxField
                    label={t.padY}
                    value={settings.dots_pad_y}
                    onChange={(v) => patch('dots_pad_y', v)}
                    max={32}
                  />
                  <PxField
                    label={t.padX}
                    value={settings.dots_pad_x}
                    onChange={(v) => patch('dots_pad_x', v)}
                    max={48}
                  />
                  <PxField
                    label={t.gap}
                    value={settings.dots_gap}
                    onChange={(v) => patch('dots_gap', v)}
                    max={32}
                  />
                  <PxField
                    label={t.blur}
                    value={settings.dots_blur}
                    onChange={(v) => patch('dots_blur', v)}
                    max={40}
                  />
                  {settings.dots_place === 'below' ? (
                    <PxField
                      label={t.marginTop}
                      value={settings.dots_margin_top}
                      onChange={(v) => patch('dots_margin_top', v)}
                      max={64}
                    />
                  ) : null}
                </div>
              </Section>

              <Section title={t.shadow}>
                <Toggle
                  checked={!!settings.dots_shadow}
                  onChange={(v) => patch('dots_shadow', v)}
                  label={t.shadowBox}
                />
                {settings.dots_shadow ? (
                  <>
                    <div className={styles.wsColorList}>
                      <ColorRow
                        label={t.shadowColor}
                        value={settings.dots_shadow_color}
                        onChange={(v) => patch('dots_shadow_color', v)}
                      />
                    </div>
                    <div className={styles.wsPxGrid}>
                      <PxField
                        label={t.soft}
                        value={settings.dots_shadow_blur}
                        onChange={(v) => patch('dots_shadow_blur', v)}
                        max={48}
                      />
                      <PxField
                        label={t.offsetY}
                        value={settings.dots_shadow_y}
                        onChange={(v) => patch('dots_shadow_y', v)}
                        max={40}
                      />
                    </div>
                  </>
                ) : null}
              </Section>

              <Section title={t.dotsSelf}>
                <div className={styles.wsColorList}>
                  <ColorRow
                    label={t.color}
                    value={settings.dots_dot_color}
                    onChange={(v) => patch('dots_dot_color', v)}
                  />
                  <ColorRow
                    label={t.hover}
                    value={settings.dots_dot_hover}
                    onChange={(v) => patch('dots_dot_hover', v)}
                  />
                  <ColorRow
                    label={t.active}
                    value={settings.dots_dot_active}
                    onChange={(v) => patch('dots_dot_active', v)}
                  />
                  <ColorRow
                    label={t.animFrom}
                    value={settings.dots_progress_from}
                    onChange={(v) => patch('dots_progress_from', v)}
                  />
                  <ColorRow
                    label={t.animTo}
                    value={settings.dots_progress_to}
                    onChange={(v) => patch('dots_progress_to', v)}
                  />
                </div>
                <div className={styles.wsPxGrid}>
                  <PxField
                    label={t.size}
                    value={settings.dots_dot_size}
                    onChange={(v) => patch('dots_dot_size', v)}
                    max={24}
                  />
                  <PxField
                    label={t.activeW}
                    value={settings.dots_dot_active_width}
                    onChange={(v) => patch('dots_dot_active_width', v)}
                    max={64}
                  />
                </div>
              </Section>
            </div>
          ) : (
            <p className={styles.bnHint}>{t.dotsOff}</p>
          )
        ) : null}

        {tab === 'play' ? (
          <div className={styles.bnStack}>
            <Section title={t.autoplay}>
              <Toggle
                checked={!!settings.autoplay}
                onChange={(v) => patch('autoplay', v)}
                label={t.rotate}
              />
              {settings.autoplay ? (
                <Seg
                  options={intervalOptions}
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
              <Section title={t.featured}>
                <div className={styles.wsLabelRow}>
                  <p className={styles.bnLabel}>{t.source}</p>
                  <Link
                    href="/news-management?tab=featured"
                    className={styles.wsGhostLink}
                  >
                    {t.manage}
                  </Link>
                </div>
                <div className={styles.wsPxGrid}>
                  <PxField
                    label={t.count}
                    value={count}
                    onChange={(v) =>
                      patchRoot('count', Math.max(1, Math.min(20, v || 1)))
                    }
                    min={1}
                    max={20}
                  />
                  <PxField
                    label={t.off}
                    value={offset}
                    onChange={(v) =>
                      patchRoot('offset', Math.max(0, Math.min(40, v || 0)))
                    }
                    max={40}
                  />
                </div>
                <p className={styles.bnHint}>{t.offsetHint(offset)}</p>
              </Section>
            ) : (
              <Section title={t.slides}>
                <div className={styles.wsLabelRow}>
                  <p className={styles.bnLabel}>{t.heroManage}</p>
                  <Link href="/hero-slider" className={styles.wsGhostLink}>
                    {t.manage}
                  </Link>
                </div>
                <p className={styles.bnHint}>{t.contentHint}</p>
              </Section>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}
