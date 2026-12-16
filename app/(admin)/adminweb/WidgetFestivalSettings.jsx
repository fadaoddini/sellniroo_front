'use client'

import React from 'react'
import Link from 'next/link'
import { ExternalLink } from 'lucide-react'
import {
  isFestivalWidgetType,
  normalizeFestivalCtaSettings,
  normalizeFestivalMatrixSettings,
  normalizeFestivalServicesSettings,
  normalizeFestivalSponsorsSettings,
} from '@/config/festivalWidgetSettings'
import styles from './AdminWeb.module.css'

function Field({ label, children }) {
  return (
    <label className={styles.wsField || undefined} style={{ display: 'grid', gap: 4, marginBottom: 10 }}>
      <span style={{ fontSize: '0.78rem', fontWeight: 700, opacity: 0.75 }}>{label}</span>
      {children}
    </label>
  )
}

function inputStyle() {
  return {
    padding: '0.45rem 0.55rem',
    borderRadius: 8,
    border: '1px solid #e2e8f0',
    fontSize: '0.85rem',
  }
}

function CommonVisibility({ cfg, patch }) {
  return (
    <>
      <Field label="نمایش در دسکتاپ">
        <input
          type="checkbox"
          checked={!!cfg.show_on_desktop}
          onChange={(e) => patch('show_on_desktop', e.target.checked)}
        />
      </Field>
      <Field label="نمایش در موبایل">
        <input
          type="checkbox"
          checked={!!cfg.show_on_mobile}
          onChange={(e) => patch('show_on_mobile', e.target.checked)}
        />
      </Field>
      <Field label="تمام‌عرض سکشن">
        <input
          type="checkbox"
          checked={!!cfg.section_full}
          onChange={(e) => patch('section_full', e.target.checked)}
        />
      </Field>
      <Field label="عنوان">
        <input style={inputStyle()} value={cfg.title || ''} onChange={(e) => patch('title', e.target.value)} />
      </Field>
      <Field label="زیرعنوان">
        <input
          style={inputStyle()}
          value={cfg.subtitle || ''}
          onChange={(e) => patch('subtitle', e.target.value)}
        />
      </Field>
    </>
  )
}

export default function WidgetFestivalSettings({ type, settings: raw, onChange }) {
  const patch = (key, value) => onChange({ [key]: value })

  let cfg
  let panelTitle = 'ویجت نمایشگاه'
  if (type === 'festival_matrix') {
    // پنل کامل در WidgetFestivalMatrixSettings
    cfg = normalizeFestivalMatrixSettings(raw)
    panelTitle = 'ویجت ماتریس غرفه‌ها'
  } else if (type === 'festival_sponsors') {
    cfg = normalizeFestivalSponsorsSettings(raw)
    panelTitle = 'ویجت حامیان'
  } else if (type === 'festival_services') {
    cfg = normalizeFestivalServicesSettings(raw)
    panelTitle = 'ویجت خدمات‌دهندگان'
  } else {
    cfg = normalizeFestivalCtaSettings(raw)
    panelTitle = 'ویجت فراخوان رزرو'
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 12 }}>
        <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: 800 }}>{panelTitle}</p>
        <Link
          href="/festival-manage"
          target="_blank"
          style={{ fontSize: '0.75rem', fontWeight: 700, display: 'inline-flex', gap: 4, alignItems: 'center' }}
        >
          مدیریت <ExternalLink size={12} />
        </Link>
      </div>

      <CommonVisibility cfg={cfg} patch={patch} />

      {type === 'festival_matrix' ? (
        <>
          <Field label="حداکثر تعداد کارت (۰ = همه)">
            <input
              style={inputStyle()}
              type="number"
              min={0}
              value={cfg.limit ?? 6}
              onChange={(e) =>
                patch('limit', e.target.value === '' ? 6 : Number(e.target.value))
              }
            />
          </Field>
          <Field label="اولویت نمایش یک نمایشگاه (اختیاری — شناسه)">
            <input
              style={inputStyle()}
              type="number"
              value={cfg.festival_id ?? ''}
              onChange={(e) =>
                patch('festival_id', e.target.value === '' ? null : Number(e.target.value))
              }
            />
          </Field>
        </>
      ) : null}

      {type === 'festival_sponsors' ? (
        <>
          <Field label="چیدمان">
            <select
              style={inputStyle()}
              value={cfg.layout}
              onChange={(e) => patch('layout', e.target.value)}
            >
              <option value="logo_strip">نوار لوگو</option>
              <option value="cards">کارت معرفی</option>
            </select>
          </Field>
          <Field label="حداکثر تعداد (۰ = همه)">
            <input
              style={inputStyle()}
              type="number"
              min={0}
              value={cfg.limit ?? 12}
              onChange={(e) =>
                patch('limit', e.target.value === '' ? 12 : Number(e.target.value))
              }
            />
          </Field>
          <Field label="نمایش متن تبلیغی">
            <input
              type="checkbox"
              checked={!!cfg.show_promo}
              onChange={(e) => patch('show_promo', e.target.checked)}
            />
          </Field>
          <Field label="نمایش اطلاعات تماس (در حالت کارت)">
            <input
              type="checkbox"
              checked={!!cfg.show_contact}
              onChange={(e) => patch('show_contact', e.target.checked)}
            />
          </Field>
        </>
      ) : null}

      {type === 'festival_services' ? (
        <>
          <Field label="چیدمان">
            <select
              style={inputStyle()}
              value={cfg.layout}
              onChange={(e) => patch('layout', e.target.value)}
            >
              <option value="grouped">گروه‌بندی بر اساس دسته</option>
              <option value="grid">شبکه یکپارچه</option>
            </select>
          </Field>
          <Field label="فقط یک دسته (شناسه — خالی = همه)">
            <input
              style={inputStyle()}
              type="number"
              value={cfg.category_id ?? ''}
              onChange={(e) =>
                patch('category_id', e.target.value === '' ? null : Number(e.target.value))
              }
            />
          </Field>
          <Field label="حداکثر تعداد (۰ = همه)">
            <input
              style={inputStyle()}
              type="number"
              min={0}
              value={cfg.limit ?? 0}
              onChange={(e) =>
                patch('limit', e.target.value === '' ? 0 : Number(e.target.value))
              }
            />
          </Field>
          <Field label="نمایش اطلاعات تماس">
            <input
              type="checkbox"
              checked={!!cfg.show_contact}
              onChange={(e) => patch('show_contact', e.target.checked)}
            />
          </Field>
        </>
      ) : null}

      {type === 'festival_cta' ? (
        <>
          <Field label="متن دکمه اصلی">
            <input
              style={inputStyle()}
              value={cfg.primary_label || ''}
              onChange={(e) => patch('primary_label', e.target.value)}
            />
          </Field>
          <Field label="لینک دکمه اصلی">
            <input
              style={inputStyle()}
              value={cfg.primary_href || ''}
              onChange={(e) => patch('primary_href', e.target.value)}
            />
          </Field>
          <Field label="نمایش دکمه فرعی">
            <input
              type="checkbox"
              checked={!!cfg.show_secondary}
              onChange={(e) => patch('show_secondary', e.target.checked)}
            />
          </Field>
          <Field label="متن دکمه فرعی">
            <input
              style={inputStyle()}
              value={cfg.secondary_label || ''}
              onChange={(e) => patch('secondary_label', e.target.value)}
            />
          </Field>
          <Field label="لینک دکمه فرعی">
            <input
              style={inputStyle()}
              value={cfg.secondary_href || ''}
              onChange={(e) => patch('secondary_href', e.target.value)}
            />
          </Field>
          <Field label="رنگ پس‌زمینه">
            <input
              type="color"
              value={cfg.bg || '#2c481e'}
              onChange={(e) => patch('bg', e.target.value)}
            />
          </Field>
        </>
      ) : null}

      {!isFestivalWidgetType(type) ? (
        <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>این نوع ویجت تنظیمات ندارد.</p>
      ) : null}
    </div>
  )
}
