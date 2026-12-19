'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  LayoutGrid,
  Menu,
  Monitor,
  Palette,
  Smartphone,
  SlidersHorizontal,
  UserRound,
} from 'lucide-react'
import {
  SITE_TOP_NAV_ALIGNS,
  SITE_TOP_NAV_BAR_COLORS,
  SITE_TOP_NAV_DEVICES,
  SITE_TOP_NAV_DRAWER_COLORS,
  SITE_TOP_NAV_MOBILE_MODES,
  SITE_TOP_NAV_MOBILE_STYLE_OPTIONS,
  SITE_TOP_NAV_PROFILE_COLORS,
  SITE_TOP_NAV_PROFILE_MENU_COLORS,
  DEFAULT_SITE_TOP_NAV_WIDGET_SETTINGS,
  buildSiteTopNavViewportPatch,
  getSiteTopNavVisibilityFlags,
  normalizeMobileCenterItemId,
  normalizeMobileNavItemIds,
  normalizeMobileNavStyle,
  normalizeSiteTopNavSettings,
  snapshotSiteTopNavViewportSettings,
} from '@/config/siteTopNavWidgetSettings'
import {
  fetchHeaderMenu,
  sortHeaderMenuItems,
} from '@/services/headerMenu'
import WidgetSiteMenuThemes from './WidgetSiteMenuThemes'
import {
  BoxRadiusEditor,
  BoxSpacingEditor,
  LogoDropZone,
} from './WidgetBarLayoutEditors'
import styles from './AdminWeb.module.css'

const TABS = [
  { id: 'display', label: 'عناصر', Icon: Eye },
  { id: 'layout', label: 'چیدمان', Icon: SlidersHorizontal },
  { id: 'colors', label: 'رنگ', Icon: Palette },
  { id: 'menu', label: 'منو', Icon: Menu },
  { id: 'mobile', label: 'موبایل', Icon: LayoutGrid },
  { id: 'profile', label: 'پروفایل', Icon: UserRound },
]

const WIDTH_OPTIONS = [
  { id: 'container', label: 'کانتینر' },
  { id: 'full', label: 'تمام‌عرض' },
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

function Seg({ options, value, onChange }) {
  return (
    <div
      className={styles.wsSeg}
      style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}
    >
      {options.map((opt) => {
        const on = value === opt.id
        return (
          <button
            key={String(opt.id)}
            type="button"
            className={`${styles.wsSegBtn} ${on ? styles.wsSegBtnActive : ''}`}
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
  const hex = value && /^#/.test(value) ? value : '#0a0b0d'
  return (
    <div className={styles.wsColorRow}>
      <span className={styles.wsColorRowLabel}>{label}</span>
      <div className={styles.wsColorRowControls}>
        <input
          type="color"
          className={styles.wsColorSwatch}
          value={isTransparent ? '#0a0b0d' : hex}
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
              onChange(isTransparent ? '#0a0b0d' : 'transparent')
            }
          >
            شفاف
          </button>
        ) : null}
      </div>
    </div>
  )
}

function TextField({ label, value, onChange, placeholder, dir }) {
  return (
    <label className={styles.wsPxField}>
      <span>{label}</span>
      <input
        type="text"
        className={styles.wsColorHex}
        style={{ width: '100%', maxWidth: 'none' }}
        value={value || ''}
        placeholder={placeholder}
        dir={dir}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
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

export default function WidgetSiteTopNavSettings({
  settings: raw,
  onChange,
}) {
  const rawSettings = raw || DEFAULT_SITE_TOP_NAV_WIDGET_SETTINGS
  const [device, setDevice] = useState('desktop')
  const [tab, setTab] = useState('display')
  const [headerItems, setHeaderItems] = useState([])
  const visibility = getSiteTopNavVisibilityFlags(rawSettings)
  const settings = normalizeSiteTopNavSettings(rawSettings, {
    viewport: device,
  })
  const selectedMobileIds = normalizeMobileNavItemIds(
    rawSettings.mobile_nav_item_ids
  )
  const manualMobileItems = Array.isArray(selectedMobileIds)
  const mobileNavStyle = normalizeMobileNavStyle(rawSettings.mobile_nav_style)
  const mobileCenterItemId = normalizeMobileCenterItemId(
    rawSettings.mobile_center_item_id
  )
  const mobileCatalog = useMemo(
    () => sortHeaderMenuItems(headerItems || [], 'mobile'),
    [headerItems]
  )
  const mobileActiveCatalog = useMemo(
    () => mobileCatalog.filter((item) => item.is_active !== false),
    [mobileCatalog]
  )
  const centerCandidateItems = useMemo(() => {
    if (!selectedMobileIds?.length) return mobileActiveCatalog
    const map = new Map(mobileActiveCatalog.map((item) => [Number(item.id), item]))
    return selectedMobileIds
      .map((id) => map.get(Number(id)))
      .filter(Boolean)
  }, [mobileActiveCatalog, selectedMobileIds])

  useEffect(() => {
    let cancelled = false
    fetchHeaderMenu({ force: true, activeOnly: false })
      .then((list) => {
        if (!cancelled) setHeaderItems(Array.isArray(list) ? list : [])
      })
      .catch(() => {
        if (!cancelled) setHeaderItems([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  const patch = (key, value) => {
    onChange(buildSiteTopNavViewportPatch(rawSettings, device, key, value))
  }

  const setMobileNavIds = (ids) => {
    onChange({ mobile_nav_item_ids: normalizeMobileNavItemIds(ids) })
  }

  const toggleMobileNavId = (id, checked) => {
    const n = Number(id)
    if (!Number.isFinite(n)) return
    const current = selectedMobileIds ? [...selectedMobileIds] : []
    if (checked) {
      if (!current.includes(n)) current.push(n)
      setMobileNavIds(current)
      return
    }
    setMobileNavIds(current.filter((x) => x !== n))
  }

  const moveMobileNavId = (id, dir) => {
    if (!selectedMobileIds?.length) return
    const idx = selectedMobileIds.indexOf(Number(id))
    if (idx < 0) return
    const next = [...selectedMobileIds]
    const swap = idx + dir
    if (swap < 0 || swap >= next.length) return
    ;[next[idx], next[swap]] = [next[swap], next[idx]]
    setMobileNavIds(next)
  }

  const enableManualMobileItems = (on) => {
    if (!on) {
      onChange({ mobile_nav_item_ids: null })
      return
    }
    const defaults = mobileCatalog
      .filter((item) => item.is_active !== false)
      .slice(0, 5)
      .map((item) => Number(item.id))
      .filter((n) => Number.isFinite(n) && n > 0)
    setMobileNavIds(defaults)
  }

  const copyDesktopToMobile = () => {
    onChange({
      mobile: snapshotSiteTopNavViewportSettings(rawSettings, 'desktop'),
    })
    setDevice('mobile')
  }

  const setAllRadius = (v) => {
    const vp = device === 'mobile' ? 'mobile' : 'desktop'
    const current = snapshotSiteTopNavViewportSettings(rawSettings, vp)
    onChange({
      [vp]: {
        ...current,
        radius: v,
        radius_tl: v,
        radius_tr: v,
        radius_br: v,
        radius_bl: v,
      },
    })
  }

  return (
    <div className={styles.bnPanel}>
      <WidgetSiteMenuThemes
        settings={rawSettings}
        onChange={(next) => {
          if (typeof onChange === 'function') onChange(next)
        }}
      />

      <div className={styles.bnDeviceRow}>
        {SITE_TOP_NAV_DEVICES.map((d) => {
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
            <Section title="عناصر نوار">
              <div className={styles.bnStack}>
                <Toggle
                  checked={!!settings.show_logo}
                  onChange={(v) => patch('show_logo', v)}
                  label="لوگو"
                />
                <Toggle
                  checked={!!settings.show_nav}
                  onChange={(v) => patch('show_nav', v)}
                  label="لینک‌های منو"
                />
                <Toggle
                  checked={!!settings.show_cta}
                  onChange={(v) => patch('show_cta', v)}
                  label="دکمه CTA"
                />
                <Toggle
                  checked={!!settings.filter_by_modules}
                  onChange={(v) => patch('filter_by_modules', v)}
                  label="فیلتر با ماژول‌ها"
                />
              </div>
            </Section>

            {settings.show_logo ? (
              <Section title="لوگو و برند">
                <LogoDropZone
                  onSaved={() => {
                    if (!settings.use_site_logo) patch('use_site_logo', true)
                  }}
                />
                <TextField
                  label="لینک لوگو"
                  value={settings.logo_href}
                  onChange={(v) => patch('logo_href', v)}
                  placeholder="/"
                  dir="ltr"
                />
              </Section>
            ) : null}

            {settings.show_cta ? (
              <Section title="CTA">
                <TextField
                  label="متن فارسی"
                  value={settings.cta_label}
                  onChange={(v) => patch('cta_label', v)}
                  placeholder="مثلاً ورود به سامانه"
                  dir="rtl"
                />
                <TextField
                  label="متن انگلیسی"
                  value={settings.cta_label_en}
                  onChange={(v) => patch('cta_label_en', v)}
                  placeholder="e.g. Sign in"
                  dir="ltr"
                />
                <TextField
                  label="لینک"
                  value={settings.cta_href}
                  onChange={(v) => patch('cta_href', v)}
                  placeholder="/post-job"
                  dir="ltr"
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
            <Section title="رفتار">
              <div className={styles.bnStack}>
                <Toggle
                  checked={!!settings.sticky}
                  onChange={(v) => patch('sticky', v)}
                  label="چسبان"
                />
                <Toggle
                  checked={!!settings.shadow}
                  onChange={(v) => patch('shadow', v)}
                  label="سایه"
                />
              </div>
              <div className={styles.wsPxGrid}>
                <PxField
                  label="ارتفاع"
                  value={settings.height}
                  onChange={(v) => patch('height', v)}
                  min={40}
                  max={120}
                />
                <PxField
                  label="آفست"
                  value={settings.sticky_offset}
                  onChange={(v) => patch('sticky_offset', v)}
                  max={120}
                />
                <PxField
                  label="بلور"
                  value={settings.blur}
                  onChange={(v) => patch('blur', v)}
                  max={40}
                />
                <PxField
                  label="بردر"
                  value={settings.border_width}
                  onChange={(v) => patch('border_width', v)}
                  max={4}
                />
                {settings.show_logo ? (
                  <PxField
                    label="لوگو"
                    value={settings.logo_height}
                    onChange={(v) => patch('logo_height', v)}
                    min={20}
                    max={72}
                  />
                ) : null}
              </div>
            </Section>

            <BoxRadiusEditor
              all={settings.radius}
              tl={settings.radius_tl}
              tr={settings.radius_tr}
              br={settings.radius_br}
              bl={settings.radius_bl}
              onChangeAll={setAllRadius}
              onChangeCorner={(corner, v) => patch(`radius_${corner}`, v)}
              max={48}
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

        {tab === 'colors' ? (
          <div className={styles.bnStack}>
            <Section title="نوار">
              <div className={styles.wsColorList}>
                {SITE_TOP_NAV_BAR_COLORS.map((f) => (
                  <ColorRow
                    key={f.key}
                    label={f.label}
                    value={settings[f.key]}
                    onChange={(v) => patch(f.key, v)}
                    allowTransparent={
                      f.key === 'color_bg' || f.key === 'color_border'
                    }
                  />
                ))}
              </div>
            </Section>
            <Section title="کشو">
              <div className={styles.wsColorList}>
                {SITE_TOP_NAV_DRAWER_COLORS.map((f) => (
                  <ColorRow
                    key={f.key}
                    label={f.label}
                    value={settings[f.key]}
                    onChange={(v) => patch(f.key, v)}
                  />
                ))}
              </div>
            </Section>
          </div>
        ) : null}

        {tab === 'menu' ? (
          <div className={styles.bnStack}>
            <Section title="ظاهر">
              <div className={styles.bnStack}>
                <Toggle
                  checked={!!settings.show_icons}
                  onChange={(v) => patch('show_icons', v)}
                  label="آیکن کنار لینک"
                />
                <Toggle
                  checked={!!settings.show_labels}
                  onChange={(v) => patch('show_labels', v)}
                  label="متن لینک"
                />
                <Toggle
                  checked={!!settings.underline}
                  onChange={(v) => patch('underline', v)}
                  label="خط زیر هاور"
                />
              </div>
              <p className={`${styles.wsMiniLabel} ${styles.wsMiniLabelSpaced}`}>
                تراز
              </p>
              <Seg
                options={SITE_TOP_NAV_ALIGNS}
                value={settings.nav_align}
                onChange={(v) => patch('nav_align', v)}
              />
              <div className={`${styles.wsPxGrid} ${styles.wsMiniLabelSpaced}`}>
                <PxField
                  label="فاصله"
                  value={settings.nav_gap}
                  onChange={(v) => patch('nav_gap', v)}
                  max={32}
                />
                <PxField
                  label="گردی"
                  value={settings.link_radius}
                  onChange={(v) => patch('link_radius', v)}
                  max={24}
                />
                <PxField
                  label="فونت"
                  value={settings.font_size}
                  onChange={(v) => patch('font_size', v)}
                  min={10}
                  max={20}
                />
              </div>
              <div className={styles.wsLabelRow}>
                <p className={styles.wsMiniLabel}>آیتم‌ها</p>
                <Link
                  href="/header-menu?tab=links"
                  className={styles.wsGhostLink}
                >
                  مدیریت
                </Link>
              </div>
            </Section>
          </div>
        ) : null}

        {tab === 'mobile' ? (
          <div className={styles.bnStack}>
            <Section title="نوار بالا">
              <div className={styles.bnStack}>
                <Toggle
                  checked={!!settings.mobile_show_top}
                  onChange={(v) => patch('mobile_show_top', v)}
                  label="نوار بالا در موبایل"
                  hint="خاموش = فقط منوی پایین"
                />
              </div>
              {settings.mobile_show_top ? (
                <>
                  <p
                    className={`${styles.wsMiniLabel} ${styles.wsMiniLabelSpaced}`}
                  >
                    حالت منوی بالا
                  </p>
                  <Seg
                    options={SITE_TOP_NAV_MOBILE_MODES}
                    value={settings.mobile_mode}
                    onChange={(v) => patch('mobile_mode', v)}
                  />
                  {settings.mobile_mode === 'drawer' ? (
                    <div className={styles.wsPxGrid}>
                      <PxField
                        label="عرض کشو"
                        value={settings.drawer_width}
                        onChange={(v) => patch('drawer_width', v)}
                        min={220}
                        max={420}
                      />
                    </div>
                  ) : null}
                </>
              ) : null}
            </Section>

            <Section title="منوی پایین">
              <Toggle
                checked={!!settings.mobile_bottom_nav}
                onChange={(v) => patch('mobile_bottom_nav', v)}
                label="منوی پایین موبایل"
              />
            </Section>

            {settings.mobile_bottom_nav ? (
              <>
                <Section title="ظاهر">
                  <div className={styles.wsMobileStyleGrid}>
                    {SITE_TOP_NAV_MOBILE_STYLE_OPTIONS.map((opt) => {
                      const active =
                        (mobileNavStyle == null && opt.id == null) ||
                        mobileNavStyle === opt.id
                      return (
                        <button
                          key={String(opt.id)}
                          type="button"
                          className={`${styles.wsMobileStyleCard} ${
                            active ? styles.wsMobileStyleCardOn : ''
                          }`}
                          onClick={() =>
                            onChange({
                              mobile_bottom_nav: true,
                              mobile_nav_style: opt.id,
                              ...(opt.id !== 'center_circle'
                                ? { mobile_center_item_id: null }
                                : {}),
                            })
                          }
                        >
                          <strong>{opt.label}</strong>
                          <span>{opt.hint}</span>
                        </button>
                      )
                    })}
                  </div>
                </Section>

                {mobileNavStyle === 'center_circle' ? (
                  <Section title="آیتم دایره وسط">
                    <select
                      className={styles.wsSelect}
                      value={mobileCenterItemId ?? ''}
                      onChange={(e) => {
                        const v = e.target.value
                        onChange({
                          mobile_center_item_id: v === '' ? null : Number(v),
                        })
                      }}
                    >
                      <option value="">خودکار / مثل داشبورد</option>
                      {centerCandidateItems.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.label_fa || item.label_en || item.href}
                        </option>
                      ))}
                    </select>
                  </Section>
                ) : null}

                <Section title="آیتم‌های منوی پایین">
                  <Toggle
                    checked={manualMobileItems}
                    onChange={enableManualMobileItems}
                    label="انتخاب دستی از داشبورد"
                    hint="خاموش = همهٔ آیتم‌های فعال"
                  />
                  {manualMobileItems ? (
                    <div className={styles.wsNavPickList}>
                      {mobileCatalog.length === 0 ? (
                        <p className={styles.wsHint}>
                          هنوز آیتمی در منوی هدر نیست.
                        </p>
                      ) : (
                        mobileCatalog.map((item) => {
                          const id = Number(item.id)
                          const checked = selectedMobileIds.includes(id)
                          const orderIdx = checked
                            ? selectedMobileIds.indexOf(id)
                            : -1
                          const inactive = item.is_active === false
                          return (
                            <div
                              key={item.id}
                              className={`${styles.wsNavPickRow} ${
                                inactive ? styles.wsNavPickRowOff : ''
                              }`}
                            >
                              <label className={styles.wsNavPickCheck}>
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  disabled={inactive}
                                  onChange={(e) =>
                                    toggleMobileNavId(id, e.target.checked)
                                  }
                                />
                                <span>
                                  {item.label_fa || item.label_en || item.href}
                                  {inactive ? ' (غیرفعال)' : ''}
                                </span>
                              </label>
                              {checked ? (
                                <div className={styles.wsNavPickOrder}>
                                  <span>{orderIdx + 1}</span>
                                  <button
                                    type="button"
                                    className={styles.wsTinyBtn}
                                    aria-label="بالا"
                                    disabled={orderIdx <= 0}
                                    onClick={() => moveMobileNavId(id, -1)}
                                  >
                                    <ChevronUp size={12} />
                                  </button>
                                  <button
                                    type="button"
                                    className={styles.wsTinyBtn}
                                    aria-label="پایین"
                                    disabled={
                                      orderIdx < 0 ||
                                      orderIdx >= selectedMobileIds.length - 1
                                    }
                                    onClick={() => moveMobileNavId(id, 1)}
                                  >
                                    <ChevronDown size={12} />
                                  </button>
                                </div>
                              ) : null}
                            </div>
                          )
                        })
                      )}
                    </div>
                  ) : null}
                  <Link
                    href="/header-menu?tab=mobile"
                    className={styles.wsGhostLink}
                  >
                    مدیریت در داشبورد
                  </Link>
                </Section>
              </>
            ) : (
              <Link
                href="/header-menu?tab=mobile"
                className={styles.wsGhostLink}
              >
                تنظیم ظاهر منوی پایین در داشبورد
              </Link>
            )}
          </div>
        ) : null}

        {tab === 'profile' ? (
          <div className={styles.bnStack}>
            <Section title="نمایش">
              <div className={styles.bnStack}>
                <Toggle
                  checked={!!rawSettings.show_date}
                  onChange={(v) => patch('show_date', v)}
                  label="تاریخ"
                />
                <Toggle
                  checked={rawSettings.guest_visible !== false}
                  onChange={(v) => patch('guest_visible', v)}
                  label="دکمه مهمان"
                />
              </div>
              <p className={`${styles.wsMiniLabel} ${styles.wsMiniLabelSpaced}`}>
                حالت
              </p>
              <Seg
                options={[
                  { id: 'hidden', label: 'مخفی' },
                  { id: 'avatar', label: 'آواتار' },
                  { id: 'name', label: 'نام' },
                  { id: 'both', label: 'هر دو' },
                ]}
                value={rawSettings.profile_mode || 'hidden'}
                onChange={(v) => patch('profile_mode', v)}
              />
              {(rawSettings.profile_mode || 'hidden') !== 'hidden' ? (
                <>
                  <p
                    className={`${styles.wsMiniLabel} ${styles.wsMiniLabelSpaced}`}
                  >
                    شکل آواتار
                  </p>
                  <Seg
                    options={[
                      { id: 'circle', label: 'دایره' },
                      { id: 'rounded', label: 'گرد' },
                    ]}
                    value={rawSettings.avatar_shape || 'circle'}
                    onChange={(v) => patch('avatar_shape', v)}
                  />
                </>
              ) : null}
            </Section>

            {(rawSettings.profile_mode || 'hidden') !== 'hidden' ||
            rawSettings.show_date ||
            rawSettings.guest_visible !== false ? (
              <Section title="رنگ روی نوار">
                <div className={styles.wsColorList}>
                  {SITE_TOP_NAV_PROFILE_COLORS.map((f) => (
                    <ColorRow
                      key={f.key}
                      label={f.label}
                      value={rawSettings[f.key] ?? ''}
                      onChange={(v) => patch(f.key, v)}
                      allowTransparent={f.key === 'color_profile_bg'}
                    />
                  ))}
                </div>
              </Section>
            ) : null}

            {(rawSettings.profile_mode || 'hidden') !== 'hidden' ? (
              <Section title="منوی بازشونده">
                <div className={styles.wsColorList}>
                  {SITE_TOP_NAV_PROFILE_MENU_COLORS.map((f) => (
                    <ColorRow
                      key={f.key}
                      label={f.label}
                      value={rawSettings[f.key] || ''}
                      onChange={(v) => patch(f.key, v)}
                    />
                  ))}
                </div>
              </Section>
            ) : null}

            {rawSettings.guest_visible !== false ? (
              <Section title="مهمان">
                <TextField
                  label="متن فارسی"
                  value={rawSettings.guest_label || ''}
                  onChange={(v) => patch('guest_label', v)}
                  placeholder="ورود"
                  dir="rtl"
                />
                <TextField
                  label="متن انگلیسی"
                  value={rawSettings.guest_label_en || ''}
                  onChange={(v) => patch('guest_label_en', v)}
                  placeholder="Login"
                  dir="ltr"
                />
                <TextField
                  label="لینک"
                  value={rawSettings.guest_href || ''}
                  onChange={(v) => patch('guest_href', v)}
                  placeholder="/login"
                  dir="ltr"
                />
              </Section>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}
