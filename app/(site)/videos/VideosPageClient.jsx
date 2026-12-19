'use client'

import React, { Suspense, useCallback, useEffect, useState } from 'react'
import VideoArchiveListPage from '@/components/Story/VideoArchiveListPage'
import PageBuilderRenderer from '@/components/layout/PageBuilderRenderer'
import { DEFAULT_NEWS_LIST_LAYOUT } from '@/config/homeLayout'
import { resolveNewsListLayoutWithChrome } from '@/config/siteChrome'
import { fetchSiteSettings } from '@/services/siteSettings'
import newsStyles from '@/components/News/News.module.css'

function VideosLoading() {
  return (
    <div className={newsStyles.pageLoading}>
      <div className={newsStyles.pageSpinner} />
      <p>در حال بارگذاری آرشیو ویدیو...</p>
    </div>
  )
}

/**
 * صفحه /videos — همان چیدمان هدر /news به‌همراه سوییچ هدر/منو
 */
export default function VideosPageClient() {
  const [layout, setLayout] = useState(DEFAULT_NEWS_LIST_LAYOUT)

  const reload = useCallback(async () => {
    const s = await fetchSiteSettings({ force: true })
    return resolveNewsListLayoutWithChrome(s)
  }, [])

  useEffect(() => {
    let cancelled = false
    const apply = () => {
      reload()
        .then((next) => {
          if (!cancelled) setLayout(next)
        })
        .catch(() => {
          if (!cancelled) setLayout(DEFAULT_NEWS_LIST_LAYOUT)
        })
    }
    apply()
    window.addEventListener('news-list-layout-changed', apply)
    window.addEventListener('module-page-layout-changed:news', apply)
    window.addEventListener('module-page-layout-changed:chrome_header', apply)
    window.addEventListener('module-page-layout-changed:chrome_menu', apply)
    window.addEventListener('module-page-layout-changed:chrome_footer', apply)
    return () => {
      cancelled = true
      window.removeEventListener('news-list-layout-changed', apply)
      window.removeEventListener('module-page-layout-changed:news', apply)
      window.removeEventListener(
        'module-page-layout-changed:chrome_header',
        apply,
      )
      window.removeEventListener('module-page-layout-changed:chrome_menu', apply)
      window.removeEventListener(
        'module-page-layout-changed:chrome_footer',
        apply,
      )
    }
  }, [reload])

  return (
    <PageBuilderRenderer
      layout={layout}
      articleSlot={
        <Suspense fallback={<VideosLoading />}>
          <VideoArchiveListPage />
        </Suspense>
      }
    />
  )
}
