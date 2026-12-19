'use client'

import React, { useState } from 'react'
import { Eye, LayoutGrid, Palette, Type } from 'lucide-react'
import {
  NEWS_RELATED_CARD_STYLES,
  NEWS_RELATED_FONT_FIELDS,
  NEWS_RELATED_FONTS,
  NEWS_RELATED_LAYOUTS,
  NEWS_RELATED_SOURCES,
  normalizeNewsRelatedWidgetSettings,
} from '@/config/newsRelatedWidgetSettings'
import styles from './AdminWeb.module.css'

const TABS = [
  { id: 'display', label: 'عناصر', Icon: Eye },
  { id: 'texts', label: 'متن', Icon: Type },
  { id: 'layout', label: 'چیدمان', Icon: LayoutGrid },
  { id: 'colors', label: 'رنگ و فونت', Icon: Palette },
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
        value={/^#[0-9a-fA-F]{6}$/.test(value || '') ? value : '#c27800'}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}

function TextField({ label, value, onChange, ltr = false }) {
  return (
    <label className={styles.wsPxField}>
      <span>{label}</span>
      <input
        className={styles.wsInput}
        type="text"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        dir={ltr ? 'ltr' : undefined}
      />
    </label>
  )
}

export default function WidgetNewsRelatedSettings({ settings: raw, onChange }) {
  const [tab, setTab] = useState('display')
  const settings = normalizeNewsRelatedWidgetSettings(raw || {})
  const patch = (key, value) => onChange({ [key]: value })

  return (
    <div className={styles.bnPanel}>
      <p className={styles.wsHint}>
        ویجت مطالب مرتبط مجله — منبع، تعداد، مارجین از بالا، ظاهر کارت و فونت جدا از سینگل.
      </p>
      <div className={styles.bnTabs} role="tablist" aria-label="تنظیمات مطالب مرتبط">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`${styles.bnTab} ${tab === id ? styles.bnTabOn : ''}`}
            onClick={() => setTab(id)}
          >
            <Icon size={14} strokeWidth={1.85} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className={styles.bnBody} role="tabpanel">
        {tab === 'display' ? (
          <div className={styles.bnStack}>
            <Toggle
              checked={settings.enabled}
              onChange={(v) => patch('enabled', v)}
              label="نمایش ویجت"
            />
            <Toggle
              checked={settings.show_on_desktop}
              onChange={(v) => patch('show_on_desktop', v)}
              label="نمایش در دسکتاپ"
            />
            <Toggle
              checked={settings.show_on_mobile}
              onChange={(v) => patch('show_on_mobile', v)}
              label="نمایش در موبایل"
            />
            <Toggle
              checked={settings.show_title}
              onChange={(v) => patch('show_title', v)}
              label="عنوان بخش"
            />
            <Toggle
              checked={settings.show_empty}
              onChange={(v) => patch('show_empty', v)}
              label="پیام خالی بودن"
            />
            <Toggle
              checked={settings.show_back_link}
              onChange={(v) => patch('show_back_link', v)}
              label="دکمه همه مطالب مجله"
            />
            <Toggle
              checked={settings.show_card_image}
              onChange={(v) => patch('show_card_image', v)}
              label="تصویر کارت"
            />
            <Toggle
              checked={settings.show_card_title}
              onChange={(v) => patch('show_card_title', v)}
              label="عنوان کارت"
            />
            <Toggle
              checked={settings.show_card_excerpt}
              onChange={(v) => patch('show_card_excerpt', v)}
              label="خلاصه کارت"
            />
            <Toggle
              checked={settings.show_card_date}
              onChange={(v) => patch('show_card_date', v)}
              label="تاریخ کارت"
            />
            <Toggle
              checked={settings.show_card_source}
              onChange={(v) => patch('show_card_source', v)}
              label="منبع کارت"
            />
            <Toggle
              checked={settings.show_read_more}
              onChange={(v) => patch('show_read_more', v)}
              label="ادامه مطلب"
            />
            <Toggle
              checked={settings.show_likes}
              onChange={(v) => patch('show_likes', v)}
              label="لایک"
            />
            <Toggle
              checked={settings.show_share}
              onChange={(v) => patch('show_share', v)}
              label="اشتراک‌گذاری"
            />
            <Toggle
              checked={settings.sticky}
              onChange={(v) => patch('sticky', v)}
              label="چسبان هنگام اسکرول"
            />
            <Toggle
              checked={settings.fallback_latest}
              onChange={(v) => patch('fallback_latest', v)}
              label="اگر مرتبط نبود، تازه‌ترین‌ها"
            />
          </div>
        ) : null}

        {tab === 'texts' ? (
          <div className={styles.bnStack}>
            <TextField
              label="عنوان فارسی"
              value={settings.title_fa}
              onChange={(v) => patch('title_fa', v)}
            />
            <TextField
              label="عنوان انگلیسی"
              value={settings.title_en}
              onChange={(v) => patch('title_en', v)}
              ltr
            />
            <TextField
              label="پیام خالی فارسی"
              value={settings.empty_fa}
              onChange={(v) => patch('empty_fa', v)}
            />
            <TextField
              label="پیام خالی انگلیسی"
              value={settings.empty_en}
              onChange={(v) => patch('empty_en', v)}
              ltr
            />
            <TextField
              label="متن دکمه فارسی"
              value={settings.back_fa}
              onChange={(v) => patch('back_fa', v)}
            />
            <TextField
              label="متن دکمه انگلیسی"
              value={settings.back_en}
              onChange={(v) => patch('back_en', v)}
              ltr
            />
            <TextField
              label="لینک دکمه"
              value={settings.back_href}
              onChange={(v) => patch('back_href', v)}
              ltr
            />
          </div>
        ) : null}

        {tab === 'layout' ? (
          <div className={styles.bnStack}>
            <p className={styles.wsMiniLabel}>منبع مطالب</p>
            <div className={styles.wsSeg} style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
              {NEWS_RELATED_SOURCES.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`${styles.wsSegBtn} ${
                    settings.source === o.id ? styles.wsSegBtnActive : ''
                  }`}
                  onClick={() => patch('source', o.id)}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <label className={styles.wsPxField}>
              <span>تعداد مطالب</span>
              <input
                className={styles.wsInput}
                type="number"
                min={1}
                max={12}
                value={settings.limit}
                onChange={(e) => patch('limit', Number(e.target.value))}
              />
            </label>
            <p className={styles.wsMiniLabel}>چیدمان لیست</p>
            <div className={styles.wsSeg} style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              {NEWS_RELATED_LAYOUTS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`${styles.wsSegBtn} ${
                    settings.layout === o.id ? styles.wsSegBtnActive : ''
                  }`}
                  onClick={() => patch('layout', o.id)}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <p className={styles.wsMiniLabel}>سبک کارت</p>
            <div className={styles.wsSeg} style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              {NEWS_RELATED_CARD_STYLES.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`${styles.wsSegBtn} ${
                    settings.card_style === o.id ? styles.wsSegBtnActive : ''
                  }`}
                  onClick={() => patch('card_style', o.id)}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <label className={styles.wsPxField}>
              <span>مارجین از بالا</span>
              <input
                className={styles.wsInput}
                type="number"
                min={0}
                max={160}
                value={settings.margin_top}
                onChange={(e) => patch('margin_top', Number(e.target.value))}
              />
            </label>
            <label className={styles.wsPxField}>
              <span>فاصله کارت‌ها</span>
              <input
                className={styles.wsInput}
                type="number"
                min={4}
                max={28}
                value={settings.gap}
                onChange={(e) => patch('gap', Number(e.target.value))}
              />
            </label>
            <label className={styles.wsPxField}>
              <span>شعاع گوشه</span>
              <input
                className={styles.wsInput}
                type="number"
                min={0}
                max={32}
                value={settings.card_radius}
                onChange={(e) => patch('card_radius', Number(e.target.value))}
              />
            </label>
            <label className={styles.wsPxField}>
              <span>فاصله چسبان از بالا</span>
              <input
                className={styles.wsInput}
                type="number"
                min={0}
                max={80}
                value={settings.sticky_top}
                onChange={(e) => patch('sticky_top', Number(e.target.value))}
              />
            </label>
          </div>
        ) : null}

        {tab === 'colors' ? (
          <div className={styles.bnStack}>
            {NEWS_RELATED_FONT_FIELDS.map((field) => (
              <div key={field.key}>
                <p className={styles.wsMiniLabel}>{field.label}</p>
                <div
                  className={styles.wsSeg}
                  style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}
                >
                  {NEWS_RELATED_FONTS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={`${styles.wsSegBtn} ${
                        settings[field.key] === o.id ? styles.wsSegBtnActive : ''
                      }`}
                      onClick={() => patch(field.key, o.id)}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <p className={styles.wsHint}>حالت انگلیسی همیشه Arial است.</p>
            <label className={styles.wsPxField}>
              <span>اندازه عنوان بخش</span>
              <input
                className={styles.wsInput}
                type="number"
                min={12}
                max={28}
                value={settings.title_font_size}
                onChange={(e) => patch('title_font_size', Number(e.target.value))}
              />
            </label>
            <label className={styles.wsPxField}>
              <span>اندازه عنوان کارت</span>
              <input
                className={styles.wsInput}
                type="number"
                min={11}
                max={22}
                value={settings.card_title_font_size}
                onChange={(e) => patch('card_title_font_size', Number(e.target.value))}
              />
            </label>
            <label className={styles.wsPxField}>
              <span>اندازه متن کارت</span>
              <input
                className={styles.wsInput}
                type="number"
                min={10}
                max={18}
                value={settings.body_font_size}
                onChange={(e) => patch('body_font_size', Number(e.target.value))}
              />
            </label>
            <ColorRow
              label="متن"
              value={settings.ink_color}
              onChange={(v) => patch('ink_color', v)}
            />
            <ColorRow
              label="متن فرعی"
              value={settings.muted_color}
              onChange={(v) => patch('muted_color', v)}
            />
            <ColorRow
              label="رنگ دکمه"
              value={settings.accent_color}
              onChange={(v) => patch('accent_color', v)}
            />
            <ColorRow
              label="حاشیه"
              value={
                /^#[0-9a-fA-F]{6}$/.test(settings.border_color)
                  ? settings.border_color
                  : '#e8e0d6'
              }
              onChange={(v) => patch('border_color', v)}
            />
          </div>
        ) : null}
      </div>
    </div>
  )
}
