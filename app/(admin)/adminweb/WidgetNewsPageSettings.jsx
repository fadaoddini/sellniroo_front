'use client'

import React, { useEffect, useState } from 'react'
import {
  Copy,
  Eye,
  LayoutGrid,
  Monitor,
  Palette,
  Smartphone,
  Type,
} from 'lucide-react'
import newsService from '@/services/newsService'
import {
  NEWS_MAGAZINE_ASPECTS,
  NEWS_MAGAZINE_COLUMNS,
  NEWS_MAGAZINE_PAGINATION_STYLES,
  NEWS_FONTS,
  NEWS_PAGE_CARD_STYLES,
  NEWS_PAGE_VIEW_MODES,
  buildNewsPageViewportPatch,
  resolveNewsPageContentSettings,
} from '@/config/newsWidgetSettings'
import styles from './AdminWeb.module.css'

const TABS = [
  { id: 'display', label: 'عناصر', Icon: Eye },
  { id: 'texts', label: 'متن', Icon: Type },
  { id: 'layout', label: 'چیدمان', Icon: LayoutGrid },
  { id: 'colors', label: 'رنگ', Icon: Palette },
]

const DEVICES = [
  { id: 'desktop', label: 'دسکتاپ' },
  { id: 'mobile', label: 'موبایل' },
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

function ColorRow({ label, value, onChange }) {
  return (
    <label className={styles.wsPxField}>
      <span>{label}</span>
      <input
        className={styles.wsInput}
        type="color"
        value={value || '#c27800'}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}

function TextField({ label, value, onChange, ltr = false, multiline = false }) {
  const props = {
    className: styles.wsInput,
    value: value || '',
    onChange: (e) => onChange(e.target.value),
    dir: ltr ? 'ltr' : undefined,
    lang: ltr ? 'en' : undefined,
  }
  return (
    <label className={styles.wsPxField}>
      <span>{label}</span>
      {multiline ? <textarea {...props} rows={3} /> : <input type="text" {...props} />}
    </label>
  )
}

/**
 * پنل تنظیمات محتوای /news — تب‌آیکن + دسکتاپ/موبایل مثل نوار خبر فوری
 */
export default function WidgetNewsPageSettings({ settings: raw, onChange }) {
  const [device, setDevice] = useState('desktop')
  const [tab, setTab] = useState('display')
  const [categories, setCategories] = useState([])
  const settings = resolveNewsPageContentSettings(raw || {}, device)
  const visibility = resolveNewsPageContentSettings(raw || {}, 'desktop')

  useEffect(() => {
    let cancelled = false
    newsService.getCategories().then((res) => {
      if (cancelled) return
      const list = Array.isArray(res?.data) ? res.data : []
      const flat = []
      const walk = (nodes, depth = 0) => {
        ;(nodes || []).forEach((n) => {
          if (!n?.slug) return
          flat.push({
            slug: n.slug,
            name: `${depth ? `${'— '.repeat(depth)}` : ''}${n.name}`,
          })
          if (Array.isArray(n.children) && n.children.length) {
            walk(n.children, depth + 1)
          }
        })
      }
      walk(list)
      setCategories(flat)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const patch = (key, value) => {
    onChange(buildNewsPageViewportPatch(raw || {}, device, key, value))
  }

  const copyDesktopToMobile = () => {
    const snap = resolveNewsPageContentSettings(raw || {}, 'desktop')
    onChange({
      mobile: {
        columns: snap.columns,
        view_mode: snap.view_mode,
        card_style: snap.card_style,
        show_sidebar: snap.show_sidebar,
        show_view_toggle: snap.show_view_toggle,
        show_contribute: snap.show_contribute,
        show_quick_tabs: snap.show_quick_tabs,
      },
    })
    setDevice('mobile')
  }

  return (
    <div className={styles.bnPanel}>
      <div className={styles.bnDeviceRow}>
        {DEVICES.map((d) => {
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
                className={`${styles.wsSwitch} ${visible ? styles.wsSwitchOn : ''}`}
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="checkbox"
                  checked={visible}
                  onChange={(e) =>
                    onChange({
                      [d.id === 'desktop' ? 'show_on_desktop' : 'show_on_mobile']:
                        e.target.checked,
                    })
                  }
                  aria-label={
                    d.id === 'desktop' ? 'نمایش در دسکتاپ' : 'نمایش در موبایل'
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
            <Toggle
              checked={!!settings.show_sidebar}
              onChange={(v) => patch('show_sidebar', v)}
              label="سایدبار فیلتر"
              hint="جستجو، دسته و مرتب‌سازی"
            />
            <Toggle
              checked={!!settings.show_search}
              onChange={(v) => patch('show_search', v)}
              label="جستجو"
            />
            <Toggle
              checked={!!settings.show_special}
              onChange={(v) => patch('show_special', v)}
              label="فیلتر ویژه و تازه‌ها"
            />
            <Toggle
              checked={!!settings.show_categories}
              onChange={(v) => patch('show_categories', v)}
              label="دسته‌بندی"
            />
            <Toggle
              checked={!!settings.show_sort}
              onChange={(v) => patch('show_sort', v)}
              label="مرتب‌سازی"
            />
            <Toggle
              checked={!!settings.show_title}
              onChange={(v) => patch('show_title', v)}
              label="عنوان بخش"
            />
            <Toggle
              checked={!!settings.show_count}
              onChange={(v) => patch('show_count', v)}
              label="تعداد خبر"
            />
            <Toggle
              checked={!!settings.show_view_toggle}
              onChange={(v) => patch('show_view_toggle', v)}
              label="تغییر نحوه نمایش"
            />
            <Toggle
              checked={!!settings.show_contribute}
              onChange={(v) => patch('show_contribute', v)}
              label="باکس شما هم بنویسید"
            />
            <Toggle
              checked={!!settings.show_quick_tabs}
              onChange={(v) => patch('show_quick_tabs', v)}
              label="تب‌های سریع"
            />
            <Toggle
              checked={!!settings.show_pagination}
              onChange={(v) => patch('show_pagination', v)}
              label="صفحه‌بندی"
            />
            <Toggle
              checked={!!settings.show_card_image}
              onChange={(v) => patch('show_card_image', v)}
              label="تصویر کارت"
            />
            <Toggle
              checked={!!settings.show_card_title}
              onChange={(v) => patch('show_card_title', v)}
              label="عنوان کارت"
            />
            <Toggle
              checked={!!settings.show_card_excerpt}
              onChange={(v) => patch('show_card_excerpt', v)}
              label="لید کارت"
            />
            <Toggle
              checked={!!settings.show_card_date}
              onChange={(v) => patch('show_card_date', v)}
              label="تاریخ کارت"
            />
            <Toggle
              checked={!!settings.show_card_source}
              onChange={(v) => patch('show_card_source', v)}
              label="منبع کارت"
            />
            <Toggle
              checked={!!settings.show_read_more}
              onChange={(v) => patch('show_read_more', v)}
              label="ادامه مطلب"
            />
            <Toggle
              checked={!!settings.show_likes}
              onChange={(v) => patch('show_likes', v)}
              label="لایک"
            />
            <Toggle
              checked={!!settings.show_share}
              onChange={(v) => patch('show_share', v)}
              label="اشتراک"
            />
          </div>
        ) : null}

        {tab === 'texts' ? (
          <div className={styles.bnStack}>
            <p className={styles.wsMiniLabel}>فونت فارسی</p>
            <div
              className={styles.wsSeg}
              style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}
            >
              {NEWS_FONTS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`${styles.wsSegBtn} ${
                    settings.font_family === o.id ? styles.wsSegBtnActive : ''
                  }`}
                  onClick={() => patch('font_family', o.id)}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <p className={styles.wsHint}>حالت انگلیسی همیشه با فونت Arial نمایش داده می‌شود.</p>
            <label className={styles.wsPxField}>
              <span>اندازه فونت متن</span>
              <input
                className={styles.wsInput}
                type="number"
                min={12}
                max={22}
                value={settings.font_size}
                onChange={(e) => patch('font_size', Number(e.target.value))}
              />
            </label>
            <label className={styles.wsPxField}>
              <span>اندازه فونت عنوان</span>
              <input
                className={styles.wsInput}
                type="number"
                min={14}
                max={32}
                value={settings.title_font_size}
                onChange={(e) => patch('title_font_size', Number(e.target.value))}
              />
            </label>
            <TextField
              label="عنوان بخش (فارسی)"
              value={settings.title}
              onChange={(v) => patch('title', v)}
            />
            <TextField
              label="عنوان بخش (English)"
              value={settings.title_en}
              onChange={(v) => patch('title_en', v)}
              ltr
            />
            <TextField
              label="متن جستجو (فارسی)"
              value={settings.search_placeholder}
              onChange={(v) => patch('search_placeholder', v)}
            />
            <TextField
              label="متن جستجو (English)"
              value={settings.search_placeholder_en}
              onChange={(v) => patch('search_placeholder_en', v)}
              ltr
            />
            <TextField
              label="برچسب فیلتر (فارسی)"
              value={settings.filters_label}
              onChange={(v) => patch('filters_label', v)}
            />
            <TextField
              label="برچسب فیلتر (English)"
              value={settings.filters_label_en}
              onChange={(v) => patch('filters_label_en', v)}
              ltr
            />
            <TextField
              label="برچسب دسته‌ها (فارسی)"
              value={settings.categories_label}
              onChange={(v) => patch('categories_label', v)}
            />
            <TextField
              label="برچسب دسته‌ها (English)"
              value={settings.categories_label_en}
              onChange={(v) => patch('categories_label_en', v)}
              ltr
            />
            <TextField
              label="ادامه مطلب (فارسی)"
              value={settings.read_more_text}
              onChange={(v) => patch('read_more_text', v)}
            />
            <TextField
              label="ادامه مطلب (English)"
              value={settings.read_more_text_en}
              onChange={(v) => patch('read_more_text_en', v)}
              ltr
            />
            <TextField
              label="عنوان باکس ارسال (فارسی)"
              value={settings.contribute_title}
              onChange={(v) => patch('contribute_title', v)}
            />
            <TextField
              label="عنوان باکس ارسال (English)"
              value={settings.contribute_title_en}
              onChange={(v) => patch('contribute_title_en', v)}
              ltr
            />
            <TextField
              label="متن باکس ارسال (فارسی)"
              value={settings.contribute_body}
              onChange={(v) => patch('contribute_body', v)}
              multiline
            />
            <TextField
              label="متن باکس ارسال (English)"
              value={settings.contribute_body_en}
              onChange={(v) => patch('contribute_body_en', v)}
              ltr
              multiline
            />
            <TextField
              label="دکمه ارسال (فارسی)"
              value={settings.contribute_btn}
              onChange={(v) => patch('contribute_btn', v)}
            />
            <TextField
              label="دکمه ارسال (English)"
              value={settings.contribute_btn_en}
              onChange={(v) => patch('contribute_btn_en', v)}
              ltr
            />
            <label className={styles.wsPxField}>
              <span>دسته پیش‌فرض</span>
              <select
                className={styles.wsInput}
                value={settings.category_slug || ''}
                onChange={(e) => patch('category_slug', e.target.value)}
              >
                <option value="">همه دسته‌ها</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ) : null}

        {tab === 'layout' ? (
          <div className={styles.bnStack}>
            <p className={styles.wsMiniLabel}>نحوه نمایش پیش‌فرض</p>
            <div
              className={styles.wsSeg}
              style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}
            >
              {NEWS_PAGE_VIEW_MODES.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`${styles.wsSegBtn} ${
                    settings.view_mode === o.id ? styles.wsSegBtnActive : ''
                  }`}
                  onClick={() => patch('view_mode', o.id)}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <p className={styles.wsMiniLabel}>کارت در هر ردیف</p>
            <div
              className={styles.wsSeg}
              style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}
            >
              {NEWS_MAGAZINE_COLUMNS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`${styles.wsSegBtn} ${
                    Number(settings.columns) === o.id ? styles.wsSegBtnActive : ''
                  }`}
                  onClick={() => patch('columns', o.id)}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <p className={styles.wsMiniLabel}>سبک کارت</p>
            <div
              className={styles.wsSeg}
              style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}
            >
              {NEWS_PAGE_CARD_STYLES.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`${styles.wsSegBtn} ${
                    settings.card_style === o.id ? styles.wsSegBtnActive : ''
                  }`}
                  onClick={() => patch('card_style', o.id)}
                  title={o.hint}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <label className={styles.wsPxField}>
              <span>تعداد در هر صفحه</span>
              <input
                className={styles.wsInput}
                type="number"
                min={4}
                max={24}
                value={settings.per_page}
                onChange={(e) => patch('per_page', Number(e.target.value))}
              />
            </label>
            <p className={styles.wsMiniLabel}>نسبت تصویر</p>
            <div
              className={styles.wsSeg}
              style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}
            >
              {NEWS_MAGAZINE_ASPECTS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`${styles.wsSegBtn} ${
                    settings.card_aspect === o.id ? styles.wsSegBtnActive : ''
                  }`}
                  onClick={() => patch('card_aspect', o.id)}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <label className={styles.wsPxField}>
              <span>گردی کارت</span>
              <input
                className={styles.wsInput}
                type="number"
                min={0}
                max={48}
                value={settings.card_radius}
                onChange={(e) => {
                  const v = Number(e.target.value)
                  onChange({
                    card_radius: v,
                    card_radius_top_left: v,
                    card_radius_top_right: v,
                    card_radius_bottom_left: v,
                    card_radius_bottom_right: v,
                  })
                }}
              />
            </label>
            <Toggle
              checked={!!settings.card_border}
              onChange={(v) => patch('card_border', v)}
              label="بردر کارت"
            />
            <Toggle
              checked={!!settings.card_shadow}
              onChange={(v) => patch('card_shadow', v)}
              label="سایه کارت"
            />
            <p className={styles.wsMiniLabel}>شکل صفحه‌بندی</p>
            <div
              className={styles.wsSeg}
              style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}
            >
              {NEWS_MAGAZINE_PAGINATION_STYLES.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`${styles.wsSegBtn} ${
                    settings.pagination_style === o.id
                      ? styles.wsSegBtnActive
                      : ''
                  }`}
                  onClick={() => patch('pagination_style', o.id)}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {tab === 'colors' ? (
          <div className={styles.bnStack}>
            <ColorRow
              label="رنگ تاکید"
              value={settings.accent_color}
              onChange={(v) => patch('accent_color', v)}
            />
            <ColorRow
              label="رنگ عنوان"
              value={settings.title_color || settings.ink_color}
              onChange={(v) => patch('title_color', v)}
            />
            <ColorRow
              label="رنگ متن"
              value={settings.ink_color}
              onChange={(v) => patch('ink_color', v)}
            />
            <ColorRow
              label="رنگ فرعی"
              value={settings.muted_color}
              onChange={(v) => patch('muted_color', v)}
            />
            <ColorRow
              label="پس‌زمینه کارت"
              value={settings.surface_bg}
              onChange={(v) => patch('surface_bg', v)}
            />
            <ColorRow
              label="رنگ ادامه مطلب"
              value={settings.read_more_color}
              onChange={(v) => patch('read_more_color', v)}
            />
            <ColorRow
              label="رنگ بردر کارت"
              value={
                String(settings.card_border_color || '').startsWith('#')
                  ? settings.card_border_color
                  : '#d9cbb8'
              }
              onChange={(v) => patch('card_border_color', v)}
            />
          </div>
        ) : null}
      </div>
    </div>
  )
}
