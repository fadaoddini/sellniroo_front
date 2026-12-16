'use client'

import React, { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { CheckCircle2, RefreshCw, XCircle } from 'lucide-react'
import Config from '@/config/config'
import { useAuth } from '@/contexts/AuthContext'
import { canFestivalManage } from '@/components/Festival/festivalRoleNav'
import styles from '../styles/FestivalProfilePanel.module.css'

const STATUS_LABEL = {
  0: 'در انتظار',
  1: 'تایید شده',
  2: 'قطعی',
  3: 'لغو',
}

/**
 * پنل تایید رزروها برای برگزارکننده / سوپریوزر
 * از ماتریس غرفه‌های رزروشده (status=1) اطلاعات می‌گیرد
 */
export default function FestivalApprovalsPanel() {
  const { user, getAuthHeaders } = useAuth()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async () => {
    if (!canFestivalManage(user)) return
    setLoading(true)
    setError('')
    try {
      const festRes = await axios.get(Config.endpoints.festival.list(), {
        headers: getAuthHeaders(),
      })
      const festivals = Array.isArray(festRes.data)
        ? festRes.data
        : festRes.data?.data || []

      const pending = []
      for (const f of festivals) {
        // eslint-disable-next-line no-await-in-loop
        const mRes = await axios.get(Config.endpoints.festival.matrix(f.id), {
          headers: getAuthHeaders(),
        })
        const matrix = mRes.data?.matrix || []
        for (const row of matrix) {
          for (const cell of row || []) {
            if (!cell || cell.empty) continue
            if (cell.status === 1 || cell.status === 2) {
              try {
                // eslint-disable-next-line no-await-in-loop
                const info = await axios.get(
                  Config.endpoints.festival.reservationInfo(cell.id),
                  { headers: getAuthHeaders() },
                )
                pending.push({
                  ...info.data,
                  room_name: cell.name,
                  festival_name: f.name,
                  festival_id: f.id,
                  room_id: cell.id,
                })
              } catch {
                /* بدون رزرو فعال */
              }
            }
          }
        }
      }
      setRows(pending)
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'خواندن رزروها ناموفق بود')
    } finally {
      setLoading(false)
    }
  }, [getAuthHeaders, user])

  useEffect(() => {
    load()
  }, [load])

  const updateStatus = async (reservationId, status) => {
    setBusyId(reservationId)
    try {
      await axios.put(
        Config.endpoints.festival.reservationStatus(reservationId),
        { status },
        { headers: getAuthHeaders() },
      )
      await load()
    } catch (e) {
      alert(e.response?.data?.message || e.message || 'به‌روزرسانی ناموفق بود')
    } finally {
      setBusyId(null)
    }
  }

  if (!canFestivalManage(user)) {
    return (
      <div className={styles.empty}>
        فقط برگزارکننده یا مدیر کل می‌تواند رزروها را تایید کند.
      </div>
    )
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        <div>
          <h3>تایید رزرو غرفه‌ها</h3>
          <p>فیش واریزی را بررسی و وضعیت را به‌روز کنید</p>
        </div>
        <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={load}>
          <RefreshCw size={14} />
          بروزرسانی
        </button>
      </div>

      {error ? <div className={styles.err}>{error}</div> : null}
      {loading ? <div className={styles.loading}>در حال بارگذاری…</div> : null}

      {!loading && !rows.length ? (
        <div className={styles.empty}>رزرو در انتظار یا فعالی یافت نشد.</div>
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
              <article key={r.id || `${r.room_id}-${r.festival_id}`} className={styles.card}>
                <div className={styles.cardTop}>
                  <strong>
                    {r.room_name || 'غرفه'} — {r.festival_name || 'نمایشگاه'}
                  </strong>
                  <span className={`${styles.badge} ${badgeClass}`}>
                    {r.status_display || STATUS_LABEL[st] || '—'}
                  </span>
                </div>
                <div className={styles.meta}>
                  {r.company_name ? <span>شرکت: {r.company_name}</span> : null}
                  {(r.first_name || r.last_name) ? (
                    <span>
                      متقاضی: {[r.first_name, r.last_name].filter(Boolean).join(' ')}
                    </span>
                  ) : null}
                  {r.phone ? <span dir="ltr">موبایل: {r.phone}</span> : null}
                  {r.national_code ? <span>کد ملی: {r.national_code}</span> : null}
                </div>
                {r.receipt_image ? (
                  <div style={{ marginTop: 4 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        String(r.receipt_image).startsWith('http')
                          ? r.receipt_image
                          : `${Config.baseUrl}${r.receipt_image}`
                      }
                      alt="فیش"
                      style={{
                        maxWidth: 220,
                        borderRadius: 10,
                        border: '1px solid rgba(44,72,30,0.14)',
                        cursor: 'pointer',
                      }}
                      onClick={() =>
                        window.open(
                          String(r.receipt_image).startsWith('http')
                            ? r.receipt_image
                            : `${Config.baseUrl}${r.receipt_image}`,
                          '_blank',
                        )
                      }
                    />
                  </div>
                ) : null}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                  <button
                    type="button"
                    className={styles.btn}
                    disabled={busyId === r.id || st === 2}
                    onClick={() => updateStatus(r.id, 2)}
                  >
                    <CheckCircle2 size={14} />
                    تایید قطعی
                  </button>
                  <button
                    type="button"
                    className={`${styles.btn} ${styles.btnGhost}`}
                    disabled={busyId === r.id || st === 1}
                    onClick={() => updateStatus(r.id, 1)}
                  >
                    نگه‌داشتن رزرو
                  </button>
                  <button
                    type="button"
                    className={`${styles.btn} ${styles.btnGhost}`}
                    disabled={busyId === r.id}
                    onClick={() => updateStatus(r.id, 3)}
                    style={{ color: '#991b1b' }}
                  >
                    <XCircle size={14} />
                    رد / لغو
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
