'use client'

import React, { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { LayoutGrid, RefreshCw } from 'lucide-react'
import Config from '@/config/config'
import { useAuth } from '@/contexts/AuthContext'
import styles from '../styles/FestivalProfilePanel.module.css'

const STATUS_LABEL = {
  0: 'در انتظار تایید',
  1: 'تایید شده',
  2: 'قطعی / فروخته',
  3: 'لغو شده',
}

export default function FestivalReservationsPanel() {
  const { getAuthHeaders } = useAuth()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await axios.get(Config.endpoints.festival.myReservations(), {
        headers: getAuthHeaders(),
      })
      setRows(Array.isArray(res.data) ? res.data : res.data?.data || [])
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'خواندن رزروها ناموفق بود')
    } finally {
      setLoading(false)
    }
  }, [getAuthHeaders])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        <div>
          <h3>رزروهای من</h3>
          <p>وضعیت غرفه‌هایی که رزرو کرده‌اید</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={load}>
            <RefreshCw size={14} />
            بروزرسانی
          </button>
          <Link href="/festival" className={styles.btn}>
            <LayoutGrid size={14} />
            رزرو غرفه جدید
          </Link>
        </div>
      </div>

      {error ? <div className={styles.err}>{error}</div> : null}
      {loading ? <div className={styles.loading}>در حال بارگذاری…</div> : null}

      {!loading && !error && !rows.length ? (
        <div className={styles.empty}>
          هنوز رزروی ندارید.
          <div style={{ marginTop: 12 }}>
            <Link href="/festival" className={styles.btn}>
              رفتن به صفحه غرفه‌ها
            </Link>
          </div>
        </div>
      ) : null}

      {!loading && rows.length ? (
        <div className={styles.list}>
          {rows.map((r) => {
            const st = Number(r.status)
            const badgeClass =
              st === 0
                ? styles.badge0
                : st === 1
                  ? styles.badge1
                  : st === 2
                    ? styles.badge2
                    : styles.badge3
            return (
              <article key={r.id} className={styles.card}>
                <div className={styles.cardTop}>
                  <strong>
                    {r.room_name || r.room?.name || `غرفه #${r.room || r.room_id || '—'}`}
                  </strong>
                  <span className={`${styles.badge} ${badgeClass}`}>
                    {r.status_display || STATUS_LABEL[st] || '—'}
                  </span>
                </div>
                <div className={styles.meta}>
                  {r.festival_name ? <span>نمایشگاه: {r.festival_name}</span> : null}
                  {r.company_name ? <span>شرکت: {r.company_name}</span> : null}
                  {r.phone ? <span dir="ltr">موبایل: {r.phone}</span> : null}
                  {r.created_at ? (
                    <span>
                      ثبت:{' '}
                      {new Date(r.created_at).toLocaleDateString('fa-IR', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  ) : null}
                </div>
              </article>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
