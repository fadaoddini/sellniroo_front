'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { Truck } from 'lucide-react'
import Config from '@/config/config'
import {
  normalizeTirparkCtaSettings,
  normalizeTirparkQueueSettings,
  normalizeTirparkStatsSettings,
} from '@/config/tirparkWidgetSettings'
import styles from './TirparkWidgets.module.css'

function useIsMobile(breakpoint = 768) {
  const [mobile, setMobile] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`)
    const apply = () => setMobile(!!mq.matches)
    apply()
    mq.addEventListener?.('change', apply)
    return () => mq.removeEventListener?.('change', apply)
  }, [breakpoint])
  return mobile
}

function formatDuration(hours) {
  if (hours == null || Number.isNaN(Number(hours))) return '—'
  const h = Number(hours)
  if (h < 1) return `${Math.round(h * 60)} دقیقه`
  if (h < 24) return `${h.toFixed(1)} ساعت`
  const days = Math.floor(h / 24)
  const rem = h % 24
  return `${days} روز ${Math.round(rem)} ساعت`
}

export function TirparkCtaWidget({ settings: rawSettings = {} }) {
  const isMobile = useIsMobile()
  const cfg = useMemo(() => normalizeTirparkCtaSettings(rawSettings), [rawSettings])

  if ((isMobile && !cfg.show_on_mobile) || (!isMobile && !cfg.show_on_desktop)) {
    return null
  }

  const cssVars = {
    '--tp-bg': cfg.bg,
    '--tp-text': cfg.text_color,
    '--tp-muted': cfg.muted_color,
    '--tp-btn-bg': cfg.btn_bg,
    '--tp-btn-text': cfg.btn_text,
  }

  return (
    <section
      className={[styles.shell, cfg.section_full ? styles.shellFull : ''].filter(Boolean).join(' ')}
      style={cssVars}
      dir="rtl"
    >
      <div className={styles.ctaBand}>
        <div className={styles.ctaText}>
          <h2>
            <Truck size={18} style={{ display: 'inline', marginLeft: 8, verticalAlign: -3 }} />
            {cfg.title}
          </h2>
          {cfg.subtitle ? <p>{cfg.subtitle}</p> : null}
        </div>
        <div className={styles.ctaActions}>
          <Link href={cfg.primary_href || '/tirpark'} className={styles.ctaBtnPrimary}>
            {cfg.primary_label}
          </Link>
          {cfg.show_secondary ? (
            <Link href={cfg.secondary_href || '/tirpark-manage'} className={styles.ctaBtnSecondary}>
              {cfg.secondary_label}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export function TirparkStatsWidget({ settings: rawSettings = {} }) {
  const isMobile = useIsMobile()
  const cfg = useMemo(() => normalizeTirparkStatsSettings(rawSettings), [rawSettings])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        const res = await axios.get(Config.endpoints.tirpark.stats())
        if (!cancelled) setStats(res.data || {})
      } catch (e) {
        if (!cancelled) setError(e.response?.data?.message || e.message || 'خطا در دریافت آمار')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  if ((isMobile && !cfg.show_on_mobile) || (!isMobile && !cfg.show_on_desktop)) {
    return null
  }

  const cards = []
  if (cfg.show_queue) {
    cards.push({
      key: 'queue',
      value: stats?.total_in_queue ?? '—',
      label: 'کامیون در صف',
      warn: false,
    })
  }
  if (cfg.show_today) {
    cards.push({
      key: 'today',
      value: stats?.today_entries ?? '—',
      label: 'ورودی امروز',
      warn: false,
    })
  }
  if (cfg.show_exits) {
    cards.push({
      key: 'exits',
      value: stats?.today_exits ?? '—',
      label: 'خروجی امروز',
      warn: false,
    })
  }
  if (cfg.show_overdue) {
    cards.push({
      key: 'overdue',
      value: stats?.overdue_count ?? '—',
      label: 'دیرکرد > ۲۴ساعت',
      warn: true,
    })
  }

  return (
    <section
      className={[styles.shell, cfg.section_full ? styles.shellFull : ''].filter(Boolean).join(' ')}
      dir="rtl"
    >
      <div className={styles.head}>
        <div>
          <h2>{cfg.title}</h2>
          {cfg.subtitle ? <p>{cfg.subtitle}</p> : null}
        </div>
        {cfg.link_href ? (
          <Link href={cfg.link_href} className={styles.headLink}>
            {cfg.link_label || 'پنل مدیریت'}
          </Link>
        ) : null}
      </div>

      {error ? <div className={styles.err}>{error}</div> : null}
      {loading ? <div className={styles.msg}>در حال بارگذاری آمار…</div> : null}

      {!loading ? (
        <div className={styles.statsGrid}>
          {cards.map((c) => (
            <div
              key={c.key}
              className={[styles.statCard, c.warn ? styles.statCardWarn : ''].filter(Boolean).join(' ')}
            >
              <div className={styles.statValue}>{c.value}</div>
              <div className={styles.statLabel}>{c.label}</div>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  )
}

export function TirparkQueueWidget({ settings: rawSettings = {} }) {
  const isMobile = useIsMobile()
  const cfg = useMemo(() => normalizeTirparkQueueSettings(rawSettings), [rawSettings])
  const [rows, setRows] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        const res = await axios.get(
          Config.endpoints.tirpark.list({ status: 'in', per_page: cfg.per_page }),
        )
        if (cancelled) return
        setRows(res.data?.data || [])
        setTotal(res.data?.total ?? (res.data?.data || []).length)
      } catch (e) {
        if (!cancelled) setError(e.response?.data?.message || e.message || 'خطا در دریافت صف')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [cfg.per_page])

  if ((isMobile && !cfg.show_on_mobile) || (!isMobile && !cfg.show_on_desktop)) {
    return null
  }

  return (
    <section
      className={[styles.shell, cfg.section_full ? styles.shellFull : ''].filter(Boolean).join(' ')}
      dir="rtl"
    >
      <div className={styles.head}>
        <div>
          <h2>{cfg.title}</h2>
          {cfg.subtitle ? <p>{cfg.subtitle}</p> : null}
          {!loading && !error ? (
            <p style={{ marginTop: 4 }}>تعداد: {total}</p>
          ) : null}
        </div>
        {cfg.show_manage_link ? (
          <Link href={cfg.manage_href || '/tirpark-manage'} className={styles.headLink}>
            مدیریت و همگام‌سازی
          </Link>
        ) : null}
      </div>

      {error ? <div className={styles.err}>{error}</div> : null}
      {loading ? <div className={styles.msg}>در حال بارگذاری صف…</div> : null}

      {!loading && !error ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>شماره رسید</th>
                {cfg.show_driver ? <th>راننده</th> : null}
                {cfg.show_load ? <th>نوع بار</th> : null}
                {cfg.show_procedure ? <th>رویه گمرکی</th> : null}
                <th>تاریخ ورود</th>
                {cfg.show_wait ? <th>مدت انتظار</th> : null}
                <th>وضعیت</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '1.25rem', opacity: 0.7 }}>
                    کامیونی در صف نیست
                  </td>
                </tr>
              ) : (
                rows.map((item) => (
                  <tr key={item.id} className={item.is_overdue ? styles.overdueRow : ''}>
                    <td>{item.receipt_number}</td>
                    {cfg.show_driver ? <td>{item.driver?.full_name || '—'}</td> : null}
                    {cfg.show_load ? <td>{item.load_title || '—'}</td> : null}
                    {cfg.show_procedure ? (
                      <td>{item.customs_procedure?.title || '—'}</td>
                    ) : null}
                    <td>{item.entry_jdate || '—'}</td>
                    {cfg.show_wait ? <td>{formatDuration(item.waiting_hours)}</td> : null}
                    <td>
                      {item.is_overdue ? (
                        <span className={`${styles.badge} ${styles.badgeOverdue}`}>دیرکرد</span>
                      ) : (
                        <span className={`${styles.badge} ${styles.badgeWait}`}>در انتظار</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  )
}

/** محتوای کامل صفحه /tirpark */
export function TirparkPageContent() {
  return (
    <>
      <TirparkStatsWidget settings={{ section_full: true }} />
      <TirparkQueueWidget settings={{ section_full: true, per_page: 20 }} />
      <TirparkCtaWidget
        settings={{
          section_full: true,
          title: 'همگام‌سازی و مدیریت',
          subtitle: 'برای شروع همگام‌سازی از API تیرپارک وارد پنل مدیریت شوید',
          primary_label: 'پنل مدیریت تیرپارک',
          primary_href: '/tirpark-manage',
          show_secondary: false,
        }}
      />
    </>
  )
}
