'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import Config from '@/config/config'
import { useAuth } from '@/contexts/AuthContext'
import { fetchSiteModules } from '@/services/siteModules'
import { SITE_MODULE_KEYS } from '@/config/siteModules'
import styles from './tirpark.module.css'

export default function TirparkManagePage() {
  const router = useRouter()
  const { getAuthHeaders, isAuthenticated, loading } = useAuth()
  const [allowed, setAllowed] = useState(false)
  const [parkingList, setParkingList] = useState([])
  const [listLoading, setListLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [stats, setStats] = useState({
    total_in_queue: 0,
    today_entries: 0,
    overdue_count: 0,
  })
  const [syncHistory, setSyncHistory] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    if (loading) return
    if (!isAuthenticated) {
      router.replace('/login')
      return
    }
    ;(async () => {
      try {
        const mods = await fetchSiteModules()
        const on = !!mods?.map?.[SITE_MODULE_KEYS.TIRPARK]
        setAllowed(on)
        if (!on) setError('ماژول تیرپارک خاموش است. از تنظیمات ماژول‌ها روشن کنید.')
      } catch {
        setAllowed(true)
      }
    })()
  }, [isAuthenticated, loading, router])

  const fetchParkingList = async () => {
    try {
      setListLoading(true)
      const response = await axios.get(Config.endpoints.tirpark.list({ status: 'in', per_page: 50 }), {
        headers: getAuthHeaders(),
      })
      setParkingList(response.data.data || response.data || [])
    } catch (err) {
      console.error(err)
      setError('خطا در دریافت اطلاعات صف')
    } finally {
      setListLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await axios.get(Config.endpoints.tirpark.stats(), {
        headers: getAuthHeaders(),
      })
      setStats(response.data || {})
    } catch (err) {
      console.error(err)
    }
  }

  const fetchSyncHistory = async () => {
    try {
      const response = await axios.get(Config.endpoints.tirpark.history(), {
        headers: getAuthHeaders(),
      })
      setSyncHistory(response.data || [])
    } catch (err) {
      console.error(err)
    }
  }

  const handleSync = async () => {
    if (!window.confirm('آیا مطمئن هستید؟ این عملیات ممکن است چند دقیقه طول بکشد.')) return
    setSyncing(true)
    setError(null)
    try {
      const response = await axios.post(
        Config.endpoints.tirpark.sync(),
        { max_pages: null },
        { headers: getAuthHeaders() },
      )
      const result = response.data
      if (result.status === 'success') {
        alert(
          `همگام‌سازی موفق\nجدید: ${result.data?.records_created || 0}\nبروزرسانی: ${result.data?.records_updated || 0}`,
        )
        await Promise.all([fetchParkingList(), fetchStats(), fetchSyncHistory()])
      } else {
        setError(result.message || 'همگام‌سازی ناموفق بود')
      }
    } catch (err) {
      console.error(err)
      setError(err.response?.data?.message || 'خطا در همگام‌سازی')
    } finally {
      setSyncing(false)
    }
  }

  useEffect(() => {
    if (!isAuthenticated || !allowed) return
    fetchParkingList()
    fetchStats()
    fetchSyncHistory()
  }, [isAuthenticated, allowed])

  const formatDuration = (hours) => {
    if (hours == null) return '—'
    if (hours < 1) return `${Math.round(hours * 60)} دقیقه`
    if (hours < 24) return `${Number(hours).toFixed(1)} ساعت`
    const days = Math.floor(hours / 24)
    const remainingHours = hours % 24
    return `${days} روز ${Math.round(remainingHours)} ساعت`
  }

  if (loading || !isAuthenticated) return null

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>مدیریت صف پارکینگ تیرپارک</h1>
        <Link href="/tirpark" style={{ fontWeight: 800, fontSize: '0.85rem' }}>
          صفحه عمومی
        </Link>
      </div>

      {!allowed ? (
        <div className={styles.errorMessage}>{error}</div>
      ) : (
        <>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statValue}>{stats.total_in_queue || 0}</div>
              <div className={styles.statLabel}>کامیون در صف</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statValue}>{stats.today_entries || 0}</div>
              <div className={styles.statLabel}>ورودی امروز</div>
            </div>
            <div className={`${styles.statCard} ${styles.warning}`}>
              <div className={styles.statValue}>{stats.overdue_count || 0}</div>
              <div className={styles.statLabel}>دیرکرد &gt; 24h</div>
            </div>
          </div>

          <div className={styles.syncSection}>
            <button type="button" onClick={handleSync} disabled={syncing} className={styles.syncButton}>
              {syncing ? 'در حال همگام‌سازی…' : 'شروع همگام‌سازی'}
            </button>
            {error ? <div className={styles.errorMessage}>{error}</div> : null}
          </div>

          <div className={styles.tableContainer}>
            <div className={styles.tableHeader}>
              <h3>لیست کامیون‌های در انتظار</h3>
              <span className={styles.recordCount}>تعداد: {parkingList.length}</span>
            </div>
            {listLoading ? (
              <div className={styles.loading}>در حال بارگذاری…</div>
            ) : (
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>شماره رسید</th>
                      <th>نام راننده</th>
                      <th>نوع بار</th>
                      <th>رویه گمرکی</th>
                      <th>تاریخ ورود</th>
                      <th>مدت انتظار</th>
                      <th>وضعیت</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parkingList.length === 0 ? (
                      <tr>
                        <td colSpan={7} className={styles.emptyRow}>
                          اطلاعاتی برای نمایش وجود ندارد
                        </td>
                      </tr>
                    ) : (
                      parkingList.map((item) => (
                        <tr key={item.id} className={item.is_overdue ? styles.overdueRow : ''}>
                          <td>{item.receipt_number}</td>
                          <td>{item.driver?.full_name || 'نامشخص'}</td>
                          <td>{item.load_title}</td>
                          <td>
                            <span className={styles.procedureBadge}>
                              {item.customs_procedure?.title || '—'}
                            </span>
                          </td>
                          <td>{item.entry_jdate}</td>
                          <td>{formatDuration(item.waiting_hours)}</td>
                          <td>
                            {item.is_overdue ? (
                              <span className={styles.overdueBadge}>دیرکرد</span>
                            ) : (
                              <span className={styles.waitingBadge}>در انتظار</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {syncHistory.length > 0 ? (
            <div className={styles.historyContainer}>
              <div className={styles.tableHeader}>
                <h3>تاریخچه همگام‌سازی‌ها</h3>
              </div>
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>تاریخ</th>
                      <th>رکوردها</th>
                      <th>جدید</th>
                      <th>بروزرسانی</th>
                      <th>مدت زمان</th>
                      <th>وضعیت</th>
                    </tr>
                  </thead>
                  <tbody>
                    {syncHistory.slice(0, 10).map((item) => (
                      <tr key={item.id}>
                        <td>{new Date(item.sync_date).toLocaleDateString('fa-IR')}</td>
                        <td>{item.records_fetched}</td>
                        <td>{item.records_created}</td>
                        <td>{item.records_updated}</td>
                        <td>{item.duration_display}</td>
                        <td>
                          <span className={`${styles.syncStatusBadge} ${styles[item.status] || ''}`}>
                            {item.status_display || item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}
