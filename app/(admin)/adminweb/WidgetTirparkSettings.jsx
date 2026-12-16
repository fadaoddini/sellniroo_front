'use client'

import React from 'react'
import Link from 'next/link'
import { ExternalLink } from 'lucide-react'
import {
  normalizeTirparkCtaSettings,
  normalizeTirparkQueueSettings,
  normalizeTirparkStatsSettings,
} from '@/config/tirparkWidgetSettings'

function Field({ label, children }) {
  return (
    <label style={{ display: 'grid', gap: 4, marginBottom: 10 }}>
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

export default function WidgetTirparkSettings({ type, settings: raw, onChange }) {
  const isStats = type === 'tirpark_stats'
  const isQueue = type === 'tirpark_queue'
  const cfg = isStats
    ? normalizeTirparkStatsSettings(raw)
    : isQueue
      ? normalizeTirparkQueueSettings(raw)
      : normalizeTirparkCtaSettings(raw)

  const patch = (key, value) => onChange({ [key]: value })

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 12 }}>
        <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: 800 }}>ویجت تیرپارک</p>
        <Link
          href="/tirpark-manage"
          target="_blank"
          style={{
            fontSize: '0.75rem',
            fontWeight: 700,
            display: 'inline-flex',
            gap: 4,
            alignItems: 'center',
          }}
        >
          مدیریت <ExternalLink size={12} />
        </Link>
      </div>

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

      {isStats ? (
        <>
          <Field label="نمایش تعداد صف">
            <input
              type="checkbox"
              checked={!!cfg.show_queue}
              onChange={(e) => patch('show_queue', e.target.checked)}
            />
          </Field>
          <Field label="نمایش ورودی امروز">
            <input
              type="checkbox"
              checked={!!cfg.show_today}
              onChange={(e) => patch('show_today', e.target.checked)}
            />
          </Field>
          <Field label="نمایش خروجی امروز">
            <input
              type="checkbox"
              checked={!!cfg.show_exits}
              onChange={(e) => patch('show_exits', e.target.checked)}
            />
          </Field>
          <Field label="نمایش دیرکرد">
            <input
              type="checkbox"
              checked={!!cfg.show_overdue}
              onChange={(e) => patch('show_overdue', e.target.checked)}
            />
          </Field>
          <Field label="متن لینک مدیریت">
            <input
              style={inputStyle()}
              value={cfg.link_label || ''}
              onChange={(e) => patch('link_label', e.target.value)}
            />
          </Field>
          <Field label="لینک مدیریت">
            <input
              style={inputStyle()}
              value={cfg.link_href || ''}
              onChange={(e) => patch('link_href', e.target.value)}
            />
          </Field>
        </>
      ) : null}

      {isQueue ? (
        <>
          <Field label="تعداد ردیف">
            <input
              style={inputStyle()}
              type="number"
              min={5}
              max={50}
              value={cfg.per_page}
              onChange={(e) => patch('per_page', Number(e.target.value) || 15)}
            />
          </Field>
          <Field label="ستون راننده">
            <input
              type="checkbox"
              checked={!!cfg.show_driver}
              onChange={(e) => patch('show_driver', e.target.checked)}
            />
          </Field>
          <Field label="ستون نوع بار">
            <input
              type="checkbox"
              checked={!!cfg.show_load}
              onChange={(e) => patch('show_load', e.target.checked)}
            />
          </Field>
          <Field label="ستون رویه گمرکی">
            <input
              type="checkbox"
              checked={!!cfg.show_procedure}
              onChange={(e) => patch('show_procedure', e.target.checked)}
            />
          </Field>
          <Field label="ستون مدت انتظار">
            <input
              type="checkbox"
              checked={!!cfg.show_wait}
              onChange={(e) => patch('show_wait', e.target.checked)}
            />
          </Field>
          <Field label="لینک مدیریت">
            <input
              type="checkbox"
              checked={!!cfg.show_manage_link}
              onChange={(e) => patch('show_manage_link', e.target.checked)}
            />
          </Field>
        </>
      ) : null}

      {!isStats && !isQueue ? (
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
            <input type="color" value={cfg.bg || '#b45309'} onChange={(e) => patch('bg', e.target.value)} />
          </Field>
        </>
      ) : null}
    </div>
  )
}
