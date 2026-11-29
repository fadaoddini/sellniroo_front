'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { ChevronDown, Smartphone } from 'lucide-react'
import { fetchMenuLists } from '@/services/menuLists'
import {
  DEFAULT_NAV_WIDGET_SETTINGS,
  PROFILE_MODES,
  normalizeNavWidgetSettings,
} from '@/config/navWidgetSettings'
import LucideIconPicker from '@/components/common/LucideIconPicker'
import WidgetBreakingNewsSettings from './WidgetBreakingNewsSettings'
import styles from './AdminWeb.module.css'

function Toggle({ checked, onChange, label, hint }) {
  return (
    <label className={styles.wsRow}>
      <span className={styles.wsRowText}>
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

function Accordion({ id, title, openId, setOpenId, children }) {
  const open = openId === id
  return (
    <div className={`${styles.wsAcc} ${open ? styles.wsAccOpen : ''}`}>
      <button
        type="button"
        className={styles.wsAccHead}
        onClick={() => setOpenId(open ? null : id)}
        aria-expanded={open}
      >
        <span>{title}</span>
        <ChevronDown size={14} />
      </button>
      {open ? <div className={styles.wsAccBody}>{children}</div> : null}
    </div>
  )
}

/**
 * پنل تنظیمات مینیمال ویجت نوار خبر / منو / پروفایل
 * نوار خبر فوری → WidgetBreakingNewsSettings (تب‌آیکن + دسکتاپ/موبایل)
 */
export default function WidgetNavSettings({ type, settings: raw, onChange }) {
  if (type === 'breaking_news') {
    return <WidgetBreakingNewsSettings settings={raw} onChange={onChange} />
  }
  return (
    <WidgetNavChromeSettings type={type} settings={raw} onChange={onChange} />
  )
}

function WidgetNavChromeSettings({ type, settings: raw, onChange }) {
  const [menus, setMenus] = useState([])
  const [openId, setOpenId] = useState('display')

  const rawSettings = raw || DEFAULT_NAV_WIDGET_SETTINGS
  const settings = normalizeNavWidgetSettings(rawSettings)

  useEffect(() => {
    fetchMenuLists({ force: true })
      .then((list) => setMenus(Array.isArray(list) ? list : []))
      .catch(() => setMenus([]))
  }, [])

  const showMenuFields =
    type === 'hamburger_menu' ||
    type === 'header_menu' ||
    type === 'nav_bar'
  const showProfileFields = type === 'profile' || type === 'nav_bar'

  const patch = (key, value) => {
    onChange({ [key]: value })
  }

  return (
    <div className={styles.wsMinimal}>
      <div
        className={`${styles.wsMobileCard} ${
          settings.show_on_mobile ? '' : styles.wsMobileCardOff
        }`}
      >
        <div className={styles.wsMobileMeta}>
          <Smartphone size={15} strokeWidth={1.75} />
          <div>
            <strong>موبایل</strong>
            <span>
              {settings.show_on_mobile
                ? 'نمایش داده می‌شود'
                : 'مخفی زیر ۷۶۸px'}
            </span>
          </div>
        </div>
        <span
          className={`${styles.wsSwitch} ${
            settings.show_on_mobile ? styles.wsSwitchOn : ''
          }`}
        >
          <input
            type="checkbox"
            checked={!!settings.show_on_mobile}
            onChange={(e) => patch('show_on_mobile', e.target.checked)}
            aria-label="نمایش در موبایل"
          />
          <i />
        </span>
      </div>

      <Accordion id="display" title="نمایش" openId={openId} setOpenId={setOpenId}>
        <div className={styles.wsStack}>
          {showMenuFields && type !== 'header_menu' ? (
            <Toggle
              checked={!!settings.show_hamburger}
              onChange={(v) => patch('show_hamburger', v)}
              label="منوی همبرگری"
            />
          ) : null}
          {type === 'nav_bar' ? (
            <Toggle
              checked={!!settings.show_menu_items}
              onChange={(v) => patch('show_menu_items', v)}
              label="لینک‌های افقی"
            />
          ) : null}
        </div>
      </Accordion>

      {showMenuFields ? (
        <Accordion id="menu" title="منو" openId={openId} setOpenId={setOpenId}>
          <div className={styles.wsLabelRow}>
            <p className={styles.wsMiniLabel}>فهرست</p>
            <Link href="/menu-lists" className={styles.wsGhostLink}>
              مدیریت
            </Link>
          </div>
          <select
            className={styles.wsSelect}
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
        </Accordion>
      ) : null}

      {showProfileFields ? (
        <Accordion
          id="profile"
          title="پروفایل"
          openId={openId}
          setOpenId={setOpenId}
        >
          <p className={styles.wsMiniLabel}>حالت نمایش</p>
          <div className={styles.wsSeg}>
            {PROFILE_MODES.map((m) => {
              const on = settings.profile_mode === m.id
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`${styles.wsSegBtn} ${on ? styles.wsSegBtnActive : ''}`}
                  onClick={() => patch('profile_mode', m.id)}
                >
                  {m.label}
                </button>
              )
            })}
          </div>

          <div className={styles.wsStack}>
            <Toggle
              checked={!!settings.guest_visible}
              onChange={(v) => patch('guest_visible', v)}
              label="دکمه مهمان"
              hint="قبل از ورود"
            />
          </div>

          {settings.guest_visible ? (
            <div className={styles.wsGuest}>
              <div className={styles.wsGuestGrid}>
                <input
                  className={styles.wsInput}
                  type="text"
                  value={settings.guest_label}
                  onChange={(e) => patch('guest_label', e.target.value)}
                  placeholder="متن"
                />
                <input
                  className={styles.wsInput}
                  type="text"
                  dir="ltr"
                  value={settings.guest_href}
                  onChange={(e) => patch('guest_href', e.target.value)}
                  placeholder="/login"
                />
              </div>
              <LucideIconPicker
                value={settings.guest_icon || 'LogIn'}
                onChange={(name) => patch('guest_icon', name)}
              />
            </div>
          ) : null}
        </Accordion>
      ) : null}
    </div>
  )
}
