'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { fetchSiteModules } from '@/services/siteModules'
import { SITE_MODULE_KEYS } from '@/config/siteModules'
import FestivalManagePanel from '@/modules/festival/FestivalManagePanel'

export default function FestivalManagePage() {
  const router = useRouter()
  const { isAuthenticated, loading } = useAuth()
  const [allowed, setAllowed] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    if (loading) return
    if (!isAuthenticated) {
      router.replace('/login')
      return
    }
    ;(async () => {
      try {
        const mods = await fetchSiteModules()
        const on = !!mods?.map?.[SITE_MODULE_KEYS.FESTIVAL]
        setAllowed(on)
        if (!on) setErr('ماژول رزرو غرفه نمایشگاهی خاموش است. از تنظیمات ماژول‌ها روشن کنید.')
      } catch {
        setAllowed(true)
      }
    })()
  }, [isAuthenticated, loading, router])

  if (loading || !isAuthenticated) return null

  if (!allowed) {
    return (
      <div style={{ padding: '1.5rem', maxWidth: 720, margin: '0 auto' }}>
        <div
          role="alert"
          style={{
            background: '#fef2f2',
            color: '#991b1b',
            padding: '0.85rem 1rem',
            borderRadius: 12,
          }}
        >
          {err}
        </div>
      </div>
    )
  }

  return (
    <div style={{ padding: '1.25rem', maxWidth: 1100, margin: '0 auto' }}>
      <FestivalManagePanel requireSuperuser={false} />
    </div>
  )
}
