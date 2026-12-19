'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { isSiteModuleActive } from '@/services/siteModules'

const CHANGED_EVENT = 'site-modules-changed'

/**
 * اگر ماژول (با درنظر گرفتن والد) فعال باشد children را نشان می‌دهد.
 * اگر unlessKey داده شود، وقتی آن ماژول فعال باشد children مخفی می‌شود
 * (مثلاً هدر کاریابی وقتی header_by_menu_top روشن است).
 * notFoundWhenInactive: پیام غیرفعال (نه notFound() کلاینت — در App Router می‌تواند ۵۰۰ بدهد).
 */
export default function ModuleGate({
  moduleKey,
  unlessKey = null,
  children,
  fallback = null,
  notFoundWhenInactive = false,
}) {
  const [active, setActive] = useState(null)

  const load = useCallback(async () => {
    try {
      const v = await isSiteModuleActive(moduleKey, { force: true })
      let blocked = false
      if (unlessKey) {
        blocked = await isSiteModuleActive(unlessKey, { force: true })
      }
      setActive(!!v && !blocked)
    } catch {
      // fail-open: گیر کردن روی لودینگ / notFound-۵۰۰ بدتر از نمایش صفحه است
      setActive(true)
    }
  }, [moduleKey, unlessKey])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const v = await isSiteModuleActive(moduleKey, { force: true })
        let blocked = false
        if (unlessKey) {
          blocked = await isSiteModuleActive(unlessKey, { force: true })
        }
        if (!cancelled) setActive(!!v && !blocked)
      } catch {
        if (!cancelled) setActive(true)
      }
    })()

    // اگر API آویزان شد، بعد از چند ثانیه صفحه را باز کن
    const watchdog = window.setTimeout(() => {
      if (!cancelled) {
        setActive((prev) => (prev === null ? true : prev))
      }
    }, 4000)

    const onChanged = () => {
      load()
    }
    const onStorage = (e) => {
      if (e.key === 'site-modules-bust') load()
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') load()
    }
    window.addEventListener(CHANGED_EVENT, onChanged)
    window.addEventListener('storage', onStorage)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelled = true
      window.clearTimeout(watchdog)
      window.removeEventListener(CHANGED_EVENT, onChanged)
      window.removeEventListener('storage', onStorage)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [load, moduleKey, unlessKey])

  if (active === null) {
    return (
      fallback || (
        <div dir="rtl" style={{ padding: '2.5rem 1.25rem', textAlign: 'center' }}>
          در حال بارگذاری…
        </div>
      )
    )
  }
  if (!active) {
    if (notFoundWhenInactive) {
      return (
        fallback || (
          <div
            dir="rtl"
            style={{
              padding: '2.5rem 1.25rem',
              textAlign: 'center',
              color: '#5b4636',
            }}
          >
            این بخش در سایت فعال نیست.
          </div>
        )
      )
    }
    return fallback
  }
  return children
}

export { CHANGED_EVENT as SITE_MODULES_CHANGED_EVENT }
