'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Eye, LayoutGrid, Palette, Type } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import {
  fetchSiteSettings,
  saveNewsSinglePageSettings,
} from '@/services/siteSettings'
import {
  DEFAULT_NEWS_SINGLE_PAGE_SETTINGS,
  NEWS_SINGLE_COMPOSITIONS,
  NEWS_SINGLE_FONT_FIELDS,
  NEWS_SINGLE_FONTS,
  NEWS_SINGLE_GALLERY_RATIOS,
  NEWS_SINGLE_META_PLACEMENTS,
  NEWS_SINGLE_META_STYLES,
  applyNewsSingleComposition,
  normalizeNewsSinglePageSettings,
} from '@/config/newsSinglePageSettings'
import styles from './AdminWeb.module.css'

const TABS = [
  { id: 'display', label: 'عناصر', Icon: Eye },
  { id: 'layout', label: 'چیدمان', Icon: LayoutGrid },
  { id: 'fonts', label: 'فونت', Icon: Type },
  { id: 'colors', label: 'رنگ', Icon: Palette },
]

const DISPLAY_TOGGLES = [
  ['show_back_link', 'لینک بازگشت'],
  ['show_badges', 'برچسب‌های ویژه'],
  ['show_status_badge', 'وضعیت خبر'],
  ['show_gallery', 'گالری تصویر'],
  ['show_thumbnails', 'تصاویر بندانگشتی'],
  ['show_title', 'عنوان'],
  ['show_subtitle', 'زیرعنوان'],
  ['show_excerpt', 'لید / خلاصه'],
  ['show_body', 'متن کامل'],
  ['show_keywords', 'کلمات کلیدی'],
  ['show_meta_date', 'تاریخ'],
  ['show_meta_reading_time', 'زمان مطالعه'],
  ['show_meta_views', 'بازدید'],
  ['show_meta_writer', 'نویسنده'],
  ['show_meta_source', 'منبع'],
  ['show_meta_category', 'دسته'],
  ['show_like', 'لایک'],
  ['show_comment_btn', 'دکمه نظر'],
  ['show_share', 'اشتراک‌گذاری'],
  ['share_bale', 'اشتراک در بله'],
  ['share_eitaa', 'اشتراک در ایتا'],
  ['share_rubika', 'اشتراک در روبیکا'],
  ['share_soroush', 'اشتراک در سروش'],
  ['comments_enabled', 'ارسال نظر'],
  ['allow_guest_comments', 'نظر مهمان'],
  ['show_comments_list', 'لیست نظرات'],
  ['show_json_ld', 'JSON-LD سئو'],
]

function Toggle({ checked, onChange, label }) {
  return (
    <label className={styles.bnToggle}>
      <span className={styles.bnToggleText}>
        <span>{label}</span>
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
        value={/^#[0-9a-fA-F]{6}$/.test(value || '') ? value : '#c27800'}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}

/**
 * تنظیمات کامل ویجت سینگل مجله — جدا از مطالب مرتبط
 */
export default function WidgetNewsArticleSettings() {
  const { getAuthHeaders } = useAuth()
  const [tab, setTab] = useState('display')
  const [form, setForm] = useState(() =>
    normalizeNewsSinglePageSettings(DEFAULT_NEWS_SINGLE_PAGE_SETTINGS),
  )
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchSiteSettings({ force: true })
      .then((s) => {
        if (!cancelled) {
          setForm(normalizeNewsSinglePageSettings(s?.news_single_page))
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const save = async (next) => {
    const normalized = normalizeNewsSinglePageSettings(next)
    setForm(normalized)
    setSaving(true)
    setMsg('')
    try {
      const saved = await saveNewsSinglePageSettings(normalized, getAuthHeaders())
      setForm(normalizeNewsSinglePageSettings(saved))
      setMsg('ذخیره شد')
    } catch (err) {
      setMsg(err?.message || 'ذخیره ناموفق')
    } finally {
      setSaving(false)
    }
  }

  const patch = (key, value) => save({ ...form, [key]: value })

  return (
    <div className={styles.bnPanel}>
      <p className={styles.wsHint}>
        ویجت سینگل مجله — گالری، عنوان، متن، لایک و کامنت. مطالب مرتبط ویجت جداست.
      </p>
      <div className={styles.bnTabs} role="tablist" aria-label="تنظیمات سینگل مجله">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`${styles.bnTab} ${tab === id ? styles.bnTabOn : ''}`}
            onClick={() => setTab(id)}
            disabled={saving}
          >
            <Icon size={14} strokeWidth={1.85} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className={styles.bnBody} role="tabpanel">
        {tab === 'display' ? (
          <div className={styles.bnStack}>
            {DISPLAY_TOGGLES.map(([key, label]) => (
              <Toggle
                key={key}
                checked={!!form[key]}
                onChange={(v) => patch(key, v)}
                label={label}
              />
            ))}
          </div>
        ) : null}

        {tab === 'layout' ? (
          <div className={styles.bnStack}>
            <p className={styles.wsMiniLabel}>قالب بدنه</p>
            <div className={styles.wsSeg} style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              {NEWS_SINGLE_COMPOSITIONS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`${styles.wsSegBtn} ${
                    form.layout === o.id ? styles.wsSegBtnActive : ''
                  }`}
                  onClick={() => save(applyNewsSingleComposition(form, o.id))}
                  disabled={saving}
                  title={o.desc}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <p className={styles.wsMiniLabel}>نسبت گالری</p>
            <div className={styles.wsSeg} style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
              {NEWS_SINGLE_GALLERY_RATIOS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`${styles.wsSegBtn} ${
                    form.gallery_aspect === o.id ? styles.wsSegBtnActive : ''
                  }`}
                  onClick={() => patch('gallery_aspect', o.id)}
                  disabled={saving}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <p className={styles.wsMiniLabel}>طرح متا</p>
            <div className={styles.wsSeg} style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              {NEWS_SINGLE_META_STYLES.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`${styles.wsSegBtn} ${
                    form.meta_style === o.id ? styles.wsSegBtnActive : ''
                  }`}
                  onClick={() => patch('meta_style', o.id)}
                  disabled={saving}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <p className={styles.wsMiniLabel}>جایگاه متا</p>
            <div className={styles.wsSeg} style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              {NEWS_SINGLE_META_PLACEMENTS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`${styles.wsSegBtn} ${
                    form.meta_placement === o.id ? styles.wsSegBtnActive : ''
                  }`}
                  onClick={() => patch('meta_placement', o.id)}
                  disabled={saving}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <label className={styles.wsPxField}>
              <span>حداکثر عرض</span>
              <input
                className={styles.wsInput}
                type="number"
                min={640}
                max={1200}
                value={form.section_max_width}
                onChange={(e) => patch('section_max_width', Number(e.target.value))}
              />
            </label>
          </div>
        ) : null}

        {tab === 'fonts' ? (
          <div className={styles.bnStack}>
            <p className={styles.wsHint}>
              فارسی از ایران / ایران بولد / ایران اکسترا؛ انگلیسی همیشه Arial
            </p>
            {NEWS_SINGLE_FONT_FIELDS.map((field) => (
              <div key={field.key}>
                <p className={styles.wsMiniLabel}>{field.label}</p>
                <div
                  className={styles.wsSeg}
                  style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}
                >
                  {NEWS_SINGLE_FONTS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={`${styles.wsSegBtn} ${
                        form[field.key] === o.id ? styles.wsSegBtnActive : ''
                      }`}
                      onClick={() => patch(field.key, o.id)}
                      disabled={saving}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <label className={styles.wsPxField}>
              <span>اندازه عنوان</span>
              <input
                className={styles.wsInput}
                type="number"
                min={18}
                max={48}
                value={form.title_font_size}
                onChange={(e) => patch('title_font_size', Number(e.target.value))}
              />
            </label>
            <label className={styles.wsPxField}>
              <span>اندازه متن بدنه</span>
              <input
                className={styles.wsInput}
                type="number"
                min={13}
                max={22}
                value={form.content_font_size}
                onChange={(e) => patch('content_font_size', Number(e.target.value))}
              />
            </label>
          </div>
        ) : null}

        {tab === 'colors' ? (
          <div className={styles.bnStack}>
            <ColorRow
              label="متن"
              value={form.ink_color}
              onChange={(v) => patch('ink_color', v)}
            />
            <ColorRow
              label="متن فرعی"
              value={form.muted_color}
              onChange={(v) => patch('muted_color', v)}
            />
            <ColorRow
              label="تاکید"
              value={form.accent_color}
              onChange={(v) => patch('accent_color', v)}
            />
            <ColorRow
              label="پس‌زمینه"
              value={form.surface_bg}
              onChange={(v) => patch('surface_bg', v)}
            />
            <ColorRow
              label="متن متا"
              value={form.meta_text_color}
              onChange={(v) => patch('meta_text_color', v)}
            />
            <ColorRow
              label="آیکن متا"
              value={form.meta_icon_color}
              onChange={(v) => patch('meta_icon_color', v)}
            />
          </div>
        ) : null}
      </div>

      {msg ? <p className={styles.wsHint}>{msg}</p> : null}
      <Link href="/news-single" className={styles.wsGhostLink}>
        تنظیمات کامل صفحه سینگل
      </Link>
    </div>
  )
}
