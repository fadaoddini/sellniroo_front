'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Briefcase,
  Copy,
  Eye,
  Menu,
  Monitor,
  Palette,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Smartphone,
  UserRound,
} from 'lucide-react'
import { fetchMenuLists } from '@/services/menuLists'
import {
  CART_PLACES,
  DATE_FONT_WEIGHTS,
  DEFAULT_NAV_WIDGET_SETTINGS,
  JOB_CTA_PLACES,
  NAV_BAR_COLORS,
  NAV_CART_COLORS,
  NAV_DEVICES,
  NAV_JOB_CTA_COLORS,
  NAV_LOGO_PLACES,
  NAV_MENU_COLORS,
  NAV_PROFILE_COLORS,
  NAV_PROFILE_MENU_COLORS,
  NAV_SEARCH_MODES,
  NAV_SHARED_ROOT_KEYS,
  PROFILE_MODES,
  PROFILE_SHAPES,
  SHEET_SPEEDS,
  buildNavViewportPatch,
  getNavVisibilityFlags,
  normalizeNavWidgetSettings,
  snapshotNavViewportSettings,
} from '@/config/navWidgetSettings'
import LucideIconPicker from '@/components/common/LucideIconPicker'
import WidgetBreakingNewsThemes from './WidgetBreakingNewsThemes'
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
  { id: 'cart', label: 'سبد', Icon: ShoppingCart },
  { id: 'jobs', label: 'رزومه', Icon: Briefcase },
  { id: 'search', label: 'جستجو', Icon: Search },
  { id: 'profile', label: 'پروفایل', Icon: UserRound },
]

const BAR_COLORS_CORE = NAV_BAR_COLORS.filter((f) => f.key !== 'color_date')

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
  const hex = value && /^#/.test(value) ? value : '#14181f'
  return (
    <div className={styles.bnColor}>
      <span>{label}</span>
      <div className={styles.bnColorControls}>
        <input
          type="color"
          value={isTransparent ? '#ffffff' : hex}
          disabled={isTransparent}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
        />
        <input
          type="text"
          dir="ltr"
          value={value || ''}
          placeholder="auto"
          onChange={(e) => onChange(e.target.value)}
        />
        {allowTransparent ? (
          <button
            type="button"
            className={`${styles.wsTinyBtn} ${
              isTransparent ? styles.wsTinyBtnOn : ''
            }`}
            onClick={() => onChange(isTransparent ? '' : 'transparent')}
          >
            شفاف
          </button>
        ) : null}
        {value && !isTransparent ? (
          <button
            type="button"
            className={styles.wsTinyBtn}
            onClick={() => onChange('')}
          >
            ×
          </button>
        ) : null}
      </div>
    </div>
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
            title={opt.hint || opt.label}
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
 * پنل جمع‌وجور نوار خبر فوری — تب‌آیکن + دسکتاپ/موبایل جدا
 */
export default function WidgetBreakingNewsSettings({
  settings: raw,
  onChange,
}) {
  const [device, setDevice] = useState('desktop')
  const [tab, setTab] = useState('display')
  const [menus, setMenus] = useState([])

  const rawSettings = raw || DEFAULT_NAV_WIDGET_SETTINGS
  const visibility = getNavVisibilityFlags(rawSettings)
  const settings = normalizeNavWidgetSettings(rawSettings, { viewport: device })

  useEffect(() => {
    fetchMenuLists({ force: true })
      .then((list) => setMenus(Array.isArray(list) ? list : []))
      .catch(() => setMenus([]))
  }, [])

  const patch = (key, value) => {
    if (NAV_SHARED_ROOT_KEYS.has(key)) {
      onChange({ [key]: value })
      return
    }
    onChange(buildNavViewportPatch(rawSettings, device, key, value))
  }

  const copyDesktopToMobile = () => {
    const snap = snapshotNavViewportSettings(rawSettings, 'desktop')
    onChange({ mobile: snap })
    setDevice('mobile')
  }

  const setAllRadius = (v) => {
    const vp = device === 'mobile' ? 'mobile' : 'desktop'
    const current = snapshotNavViewportSettings(rawSettings, vp)
    onChange({
      [vp]: {
        ...current,
        bar_radius: v,
        bar_radius_tl: v,
        bar_radius_tr: v,
        bar_radius_br: v,
        bar_radius_bl: v,
      },
    })
  }

  return (
    <div className={styles.bnPanel}>
      <WidgetBreakingNewsThemes
        settings={rawSettings}
        onChange={(next) => {
          if (typeof onChange === 'function') onChange(next)
        }}
      />

      <div className={styles.bnDeviceRow}>
        {NAV_DEVICES.map((d) => {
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
                  checked={!!settings.show_ticker}
                  onChange={(v) => patch('show_ticker', v)}
                  label="تیتر خبری"
                />
                <Toggle
                  checked={!!settings.show_hamburger}
                  onChange={(v) => patch('show_hamburger', v)}
                  label="همبرگر"
                />
                <Toggle
                  checked={!!settings.show_menu_items}
                  onChange={(v) => patch('show_menu_items', v)}
                  label="لینک‌های افقی"
                />
                <Toggle
                  checked={!!settings.show_logo}
                  onChange={(v) => patch('show_logo', v)}
                  label="لوگو"
                />
                <Toggle
                  checked={!!settings.show_date}
                  onChange={(v) => patch('show_date', v)}
                  label="تاریخ"
                />
                <Toggle
                  checked={!!settings.show_lang}
                  onChange={(v) => patch('show_lang', v)}
                  label="انتخاب زبان"
                  hint="فقط فارسی و انگلیسی"
                />
              </div>
            </Section>

            {settings.show_logo ? (
              <Section title="لوگو">
                <div className={styles.bnStack}>
                  <LogoDropZone
                    onSaved={() => {
                      if (!settings.use_site_logo) patch('use_site_logo', true)
                    }}
                  />
                  <Seg
                    options={NAV_LOGO_PLACES}
                    value={settings.logo_place}
                    onChange={(v) => patch('logo_place', v)}
                    cols={2}
                  />
                  <div className={styles.bnPxGrid}>
                    <PxField
                      label="ارتفاع"
                      value={settings.logo_height}
                      onChange={(v) => patch('logo_height', v)}
                      min={16}
                      max={64}
                    />
                  </div>
                  <label className={styles.bnField}>
                    <span>لینک</span>
                    <input
                      type="text"
                      dir="ltr"
                      value={settings.logo_href || '/'}
                      onChange={(e) => patch('logo_href', e.target.value)}
                      placeholder="/"
                    />
                  </label>
                </div>
              </Section>
            ) : null}

            {settings.show_date ? (
              <Section title="تاریخ">
                <div className={styles.bnPxGrid}>
                  <PxField
                    label="اندازه"
                    value={settings.date_font_size}
                    onChange={(v) => patch('date_font_size', v)}
                    min={9}
                    max={22}
                  />
                </div>
                <Seg
                  options={DATE_FONT_WEIGHTS}
                  value={settings.date_font_weight}
                  onChange={(v) => patch('date_font_weight', v)}
                  cols={5}
                />
                <ColorRow
                  label="رنگ"
                  value={settings.color_date}
                  onChange={(v) => patch('color_date', v)}
                />
              </Section>
            ) : null}
          </div>
        ) : null}

        {tab === 'layout' ? (
          <div className={styles.bnStack}>
            <Section title="عرض">
              <Seg
                options={[
                  { id: 'container', label: 'کانتینر' },
                  { id: 'full', label: 'تمام‌عرض' },
                ]}
                value={settings.bar_full_bleed ? 'full' : 'container'}
                onChange={(id) => patch('bar_full_bleed', id === 'full')}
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
              <div className={styles.bnPxGrid}>
                <PxField
                  label="ارتفاع"
                  value={settings.height}
                  onChange={(v) => patch('height', v)}
                  min={28}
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
                  max={8}
                />
              </div>
            </Section>

            <BoxRadiusEditor
              all={settings.bar_radius}
              tl={settings.bar_radius_tl}
              tr={settings.bar_radius_tr}
              br={settings.bar_radius_br}
              bl={settings.bar_radius_bl}
              onChangeAll={setAllRadius}
              onChangeCorner={(corner, v) =>
                patch(`bar_radius_${corner}`, v)
              }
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
                settings.bar_full_bleed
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
          <div className={styles.bnColorList}>
            {BAR_COLORS_CORE.map((f) => (
              <ColorRow
                key={f.key}
                label={f.label}
                value={settings[f.key]}
                onChange={(v) => patch(f.key, v)}
              />
            ))}
          </div>
        ) : null}

        {tab === 'menu' ? (
          <div className={styles.bnStack}>
            <Section title="فهرست">
              <div className={styles.bnLabelRow}>
                <p className={styles.bnLabel}>منوی فعال</p>
                <Link href="/menu-lists" className={styles.wsGhostLink}>
                  مدیریت فهرست‌ها
                </Link>
              </div>
              <select
                className={styles.bnSelect}
                value={settings.menu_slug}
                onChange={(e) => patch('menu_slug', e.target.value)}
              >
                {menus.length === 0 ? (
                  <option value="main">منوی اصلی</option>
                ) : (
                  menus.map((m) => (
                    <option key={m.slug} value={m.slug}>
                      {m.name}
                      {m.items_count != null ? ` (${m.items_count})` : ''}
                    </option>
                  ))
                )}
              </select>
              <p className={styles.bnHint || undefined} style={{ fontSize: '0.75rem', opacity: 0.75, margin: '0.35rem 0 0' }}>
                برای سیستم غرفه، «منوی رزرو غرفه نمایشگاهی» (`festival_menu`) را
                انتخاب کنید تا در دراپ‌داون پروفایل دیده شود. لینک‌های هدر سایت را از{' '}
                <Link href="/header-menu?tab=links" className={styles.wsGhostLink}>
                  لینک‌های منو
                </Link>{' '}
                ویرایش کنید.
              </p>
              {settings.show_ticker ? (
                <Link href="/ticker" className={styles.wsGhostLink}>
                  مدیریت تیترها
                </Link>
              ) : null}
            </Section>

            <Section title="ظاهر">
              <div className={styles.bnStack}>
                <Toggle
                  checked={!!settings.show_menu_icons}
                  onChange={(v) => patch('show_menu_icons', v)}
                  label="آیکن کنار لینک"
                />
                <Toggle
                  checked={!!settings.underline}
                  onChange={(v) => patch('underline', v)}
                  label="خط زیر هاور"
                />
              </div>
              <div className={styles.bnPxGrid}>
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
                  max={22}
                />
                {settings.show_hamburger ? (
                  <PxField
                    label="عرض کشو"
                    value={settings.drawer_width}
                    onChange={(v) => patch('drawer_width', v)}
                    min={220}
                    max={420}
                  />
                ) : null}
              </div>
            </Section>

            <Section title="رنگ لینک و کشو">
              <div className={styles.bnColorList}>
                {NAV_MENU_COLORS.map((f) => (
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

        {tab === 'cart' ? (
          <div className={styles.bnStack}>
            <Section title="سبد خرید">
              <div className={styles.bnStack}>
                <Toggle
                  checked={!!settings.show_cart}
                  onChange={(v) => patch('show_cart', v)}
                  label="نمایش آیکن سبد"
                  hint="کنار پروفایل"
                />
              </div>
            </Section>

            {settings.show_cart ? (
              <>
                <Section title="نمایش">
                  <div className={styles.bnStack}>
                    <Toggle
                      checked={!!settings.cart_show_empty}
                      onChange={(v) => patch('cart_show_empty', v)}
                      label="نمایش وقتی سبد خالی است"
                    />
                    <Toggle
                      checked={!!settings.cart_show_badge}
                      onChange={(v) => patch('cart_show_badge', v)}
                      label="نمایش بج تعداد"
                    />
                  </div>
                  <p className={styles.bnLabel}>جایگاه</p>
                  <Seg
                    options={CART_PLACES}
                    value={settings.cart_place}
                    onChange={(v) => patch('cart_place', v)}
                    cols={2}
                  />
                  <p className={styles.bnLabel}>آیکن</p>
                  <LucideIconPicker
                    value={settings.cart_icon || 'ShoppingCart'}
                    onChange={(name) => patch('cart_icon', name)}
                  />
                  <label className={styles.bnField}>
                    <span>لینک (خالی = خودکار)</span>
                    <input
                      type="text"
                      dir="ltr"
                      value={settings.cart_href || ''}
                      onChange={(e) => patch('cart_href', e.target.value)}
                      placeholder="/cart"
                    />
                  </label>
                </Section>

                <Section title="اندازه">
                  <div className={styles.bnPxGrid}>
                    <PxField
                      label="آیکن"
                      value={settings.cart_icon_size}
                      onChange={(v) => patch('cart_icon_size', v)}
                      min={12}
                      max={28}
                    />
                    <PxField
                      label="دکمه"
                      value={settings.cart_btn_size}
                      onChange={(v) => patch('cart_btn_size', v)}
                      min={24}
                      max={56}
                    />
                    <PxField
                      label="گردی"
                      value={settings.cart_btn_radius}
                      onChange={(v) => patch('cart_btn_radius', v)}
                      min={0}
                      max={28}
                    />
                    <PxField
                      label="بج"
                      value={settings.cart_badge_size}
                      onChange={(v) => patch('cart_badge_size', v)}
                      min={12}
                      max={28}
                    />
                  </div>
                </Section>

                <Section title="رنگ سبد">
                  <div className={styles.bnColorList}>
                    {NAV_CART_COLORS.map((f) => (
                      <ColorRow
                        key={f.key}
                        label={f.label}
                        value={settings[f.key]}
                        onChange={(v) => patch(f.key, v)}
                        allowTransparent={
                          f.key === 'color_cart_bg' ||
                          f.key === 'color_cart_border'
                        }
                      />
                    ))}
                  </div>
                </Section>
              </>
            ) : null}
          </div>
        ) : null}

        {tab === 'jobs' ? (
          <div className={styles.bnStack}>
            <Section
              title="ساخت رزومه و شرکت"
              hint="اگر کاربر وارد نباشد، دیالوگ ورود نمایش داده می‌شود"
            >
              <div className={styles.bnStack}>
                <Toggle
                  checked={!!settings.show_resume_cta}
                  onChange={(v) => patch('show_resume_cta', v)}
                  label="دکمه ساخت رزومه"
                />
                <Toggle
                  checked={!!settings.show_company_cta}
                  onChange={(v) => patch('show_company_cta', v)}
                  label="دکمه ساخت شرکت"
                />
              </div>
            </Section>

            {settings.show_resume_cta || settings.show_company_cta ? (
              <>
                <Section title="جایگاه">
                  <Seg
                    options={JOB_CTA_PLACES}
                    value={settings.job_cta_place}
                    onChange={(v) => patch('job_cta_place', v)}
                    cols={2}
                  />
                </Section>

                {settings.show_resume_cta ? (
                  <Section title="رزومه">
                    <label className={styles.bnField}>
                      <span>متن دکمه</span>
                      <input
                        type="text"
                        value={settings.resume_cta_label || ''}
                        onChange={(e) =>
                          patch('resume_cta_label', e.target.value)
                        }
                        placeholder="ساخت رزومه"
                      />
                    </label>
                    <label className={styles.bnField}>
                      <span>لینک</span>
                      <input
                        type="text"
                        dir="ltr"
                        value={settings.resume_cta_href || ''}
                        onChange={(e) =>
                          patch('resume_cta_href', e.target.value)
                        }
                        placeholder="/profile?tab=resume"
                      />
                    </label>
                  </Section>
                ) : null}

                {settings.show_company_cta ? (
                  <Section title="شرکت">
                    <label className={styles.bnField}>
                      <span>متن دکمه</span>
                      <input
                        type="text"
                        value={settings.company_cta_label || ''}
                        onChange={(e) =>
                          patch('company_cta_label', e.target.value)
                        }
                        placeholder="ساخت شرکت"
                      />
                    </label>
                    <label className={styles.bnField}>
                      <span>لینک</span>
                      <input
                        type="text"
                        dir="ltr"
                        value={settings.company_cta_href || ''}
                        onChange={(e) =>
                          patch('company_cta_href', e.target.value)
                        }
                        placeholder="/profile?tab=company"
                      />
                    </label>
                  </Section>
                ) : null}

                <Section title="رنگ دکمه‌ها">
                  <div className={styles.bnColorList}>
                    {NAV_JOB_CTA_COLORS.filter((f) => {
                      if (
                        f.key.startsWith('color_resume_') &&
                        !settings.show_resume_cta
                      ) {
                        return false
                      }
                      if (
                        f.key.startsWith('color_company_') &&
                        !settings.show_company_cta
                      ) {
                        return false
                      }
                      return true
                    }).map((f) => (
                      <ColorRow
                        key={f.key}
                        label={f.label}
                        value={settings[f.key]}
                        onChange={(v) => patch(f.key, v)}
                        allowTransparent={
                          f.key.endsWith('_bg') || f.key.endsWith('_border')
                        }
                      />
                    ))}
                  </div>
                </Section>
              </>
            ) : null}
          </div>
        ) : null}

        {tab === 'search' ? (
          <div className={styles.bnStack}>
            <Section title="جستجو">
              <Toggle
                checked={!!settings.show_search}
                onChange={(v) => patch('show_search', v)}
                label="نمایش جستجو"
                hint="کنار پروفایل"
              />
            </Section>

            {settings.show_search ? (
              <Section title="حالت و متن">
                <p className={styles.bnLabel}>حالت</p>
                <Seg
                  options={NAV_SEARCH_MODES}
                  value={settings.search_mode || 'icon'}
                  onChange={(v) => patch('search_mode', v)}
                  cols={2}
                />
                <p className={styles.bnHint}>
                  {(settings.search_mode || 'icon') === 'bar'
                    ? 'نوار کامل: فیلد + دکمه + متن راهنما.'
                    : 'آیکن؛ با کلیک فضای جستجو باز می‌شود.'}
                </p>
                <label className={styles.bnField}>
                  <span>متن داخل فیلد</span>
                  <input
                    type="text"
                    value={settings.search_placeholder || ''}
                    onChange={(e) =>
                      patch('search_placeholder', e.target.value)
                    }
                    placeholder="جستجو در سایت…"
                  />
                </label>
                {(settings.search_mode || 'icon') === 'bar' ? (
                  <label className={styles.bnField}>
                    <span>متن دکمه</span>
                    <input
                      type="text"
                      value={settings.search_button_label || ''}
                      onChange={(e) =>
                        patch('search_button_label', e.target.value)
                      }
                      placeholder="جستجو"
                    />
                  </label>
                ) : null}
                <label className={styles.bnField}>
                  <span>مسیر نتایج</span>
                  <input
                    type="text"
                    dir="ltr"
                    value={settings.search_href || ''}
                    onChange={(e) => patch('search_href', e.target.value)}
                    placeholder="/search"
                  />
                </label>
                <p className={styles.bnHint}>
                  پیش‌فرض /search — می‌توانید /news یا /jobs بگذارید.
                </p>
              </Section>
            ) : null}
          </div>
        ) : null}

        {tab === 'profile' ? (
          <div className={styles.bnStack}>
            <Section title="حالت نمایش">
              <Seg
                options={PROFILE_MODES}
                value={settings.profile_mode}
                onChange={(v) => patch('profile_mode', v)}
              />
            </Section>

            {settings.profile_mode !== 'hidden' ? (
              <>
                <Section title="آواتار">
                  <p className={styles.bnLabel}>شکل</p>
                  <Seg
                    options={PROFILE_SHAPES}
                    value={settings.avatar_shape}
                    onChange={(v) => patch('avatar_shape', v)}
                    cols={2}
                  />
                  <div className={styles.bnPxGrid} style={{ marginTop: 8 }}>
                    <PxField
                      label="ضخامت حاشیه"
                      value={settings.avatar_border_width}
                      onChange={(v) => patch('avatar_border_width', v)}
                    />
                  </div>
                  <div className={styles.bnColorList}>
                    {NAV_PROFILE_COLORS.map((f) => (
                      <ColorRow
                        key={f.key}
                        label={f.label}
                        value={settings[f.key]}
                        onChange={(v) => patch(f.key, v)}
                        allowTransparent={
                          f.key === 'color_profile_bg' ||
                          f.key === 'color_avatar_border'
                        }
                      />
                    ))}
                  </div>
                </Section>

                <Section
                  title="منوی بازشونده"
                  hint="دراپ‌داون دسکتاپ و شیت موبایل"
                >
                  <div className={styles.bnColorList}>
                    {NAV_PROFILE_MENU_COLORS.map((f) => (
                      <ColorRow
                        key={f.key}
                        label={f.label}
                        value={settings[f.key]}
                        onChange={(v) => patch(f.key, v)}
                        allowTransparent={
                          f.key === 'color_profile_menu_bg' ||
                          f.key === 'color_profile_menu_hover_bg' ||
                          f.key === 'color_profile_menu_border'
                        }
                      />
                    ))}
                  </div>
                  <p className={styles.bnLabel}>سرعت شیت موبایل</p>
                  <Seg
                    options={SHEET_SPEEDS}
                    value={settings.sheet_ms}
                    onChange={(v) => patch('sheet_ms', v)}
                    cols={4}
                  />
                </Section>
              </>
            ) : null}

            <Section title="مهمان">
              <Toggle
                checked={!!settings.guest_visible}
                onChange={(v) => patch('guest_visible', v)}
                label="دکمه مهمان"
                hint="قبل از ورود"
              />
              {settings.guest_visible ? (
                <div className={styles.bnGuest}>
                  <input
                    type="text"
                    value={settings.guest_label}
                    onChange={(e) => patch('guest_label', e.target.value)}
                    placeholder="متن"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={settings.guest_href}
                    onChange={(e) => patch('guest_href', e.target.value)}
                    placeholder="/login"
                  />
                  <LucideIconPicker
                    value={settings.guest_icon || 'LogIn'}
                    onChange={(name) => patch('guest_icon', name)}
                  />
                </div>
              ) : null}
            </Section>
          </div>
        ) : null}
      </div>
    </div>
  )
}
