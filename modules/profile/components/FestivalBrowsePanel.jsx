'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import Config from '@/config/config'
import { useAuth } from '@/contexts/AuthContext'
import FestivalMatrixView from '@/modules/festival/FestivalMatrixView'
import RegisterUserFestival from '@/modules/festival/RegisterUserFestival'
import styles from '../styles/FestivalProfilePanel.module.css'

export default function FestivalBrowsePanel() {
  const { isAuthenticated } = useAuth()
  const [festivals, setFestivals] = useState([])
  const [selected, setSelected] = useState(null)
  const [matrix, setMatrix] = useState([])
  const [room, setRoom] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const res = await axios.get(Config.endpoints.festival.list())
        const list = Array.isArray(res.data) ? res.data : res.data?.data || []
        if (cancelled) return
        setFestivals(list)
        setSelected(list[0] || null)
      } catch (e) {
        if (!cancelled) setError(e.response?.data?.message || e.message || 'خطا')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!selected?.id) {
      setMatrix([])
      return undefined
    }
    let cancelled = false
    ;(async () => {
      try {
        const res = await axios.get(Config.endpoints.festival.matrix(selected.id))
        if (!cancelled) setMatrix(res.data?.matrix || [])
      } catch (e) {
        if (!cancelled) setError(e.response?.data?.message || e.message || 'خطا در ماتریس')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [selected?.id])

  return (
    <div className={styles.wrap}>
      <div className={styles.browseHero}>
        <h3>نقشه غرفه‌ها</h3>
        <p>غرفه آزاد را انتخاب کنید و رزرو را با فیش واریزی ثبت کنید.</p>
        <Link href="/festival" className={styles.btn}>
          باز کردن صفحه عمومی
        </Link>
      </div>

      {error ? <div className={styles.err}>{error}</div> : null}
      {loading ? <div className={styles.loading}>در حال بارگذاری…</div> : null}

      {festivals.length > 1 ? (
        <div className={styles.festTabs}>
          {festivals.map((f) => (
            <button
              key={f.id}
              type="button"
              className={selected?.id === f.id ? styles.festTabOn : styles.festTab}
              onClick={() => setSelected(f)}
            >
              {f.name}
            </button>
          ))}
        </div>
      ) : null}

      {!loading && !festivals.length ? (
        <div className={styles.empty}>هنوز نمایشگاهی تعریف نشده است.</div>
      ) : null}

      {selected && matrix?.length ? (
        <FestivalMatrixView
          matrix={matrix}
          width={selected.number_width}
          height={selected.number_height}
          onRoomSelect={(r) => {
            if (!isAuthenticated) {
              alert('برای رزرو وارد شوید.')
              return
            }
            setRoom(r)
          }}
        />
      ) : null}

      {room ? (
        <RegisterUserFestival
          selectedRoom={room}
          festivalId={selected?.id}
          onRegistrationComplete={() => {
            setRoom(null)
            if (selected?.id) {
              axios.get(Config.endpoints.festival.matrix(selected.id)).then((res) => {
                setMatrix(res.data?.matrix || [])
              })
            }
          }}
          onClose={() => setRoom(null)}
        />
      ) : null}
    </div>
  )
}
