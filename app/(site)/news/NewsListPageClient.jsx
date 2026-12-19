'use client'

import React, { useCallback, useEffect, useState } from 'react'
import NewsList from '@/components/News/NewsList'
import PageBuilderRenderer from '@/components/layout/PageBuilderRenderer'
import { useModulePageShell } from '@/components/layout/ModulePageShell'
import { DEFAULT_NEWS_LIST_LAYOUT } from '@/config/homeLayout'
import {
  newsLayoutHasMultipleColumns,
  resolveNewsPublicListLayout,
  resolveNewsPublicListLayoutWithChrome,
} from '@/config/siteChrome'
import { findNewsPageContentSettings } from '@/config/newsWidgetSettings'
import { fetchSiteSettings } from '@/services/siteSettings'

/**
 * صفحه /news — چیدمان از adminsettings?tab=pages (module_page_layouts.news)
 * اگر آن خالی باشد از news_list_layout قدیمی می‌آید.
 * تنظیمات مجله از ویجت news_list_content / news_page می‌آید.
 * وقتی داخل ModulePageShell باشد، فقط محتوای لیست را می‌دهد تا کروم از چیدمان ماژول بیاید.
 */
export default function NewsListPageClient() {
  const inModuleShell = useModulePageShell()
  const [layout, setLayout] = useState(DEFAULT_NEWS_LIST_LAYOUT)
  const [pageSettings, setPageSettings] = useState({})
  const [builderOwnsColumns, setBuilderOwnsColumns] = useState(false)

  const reload = useCallback(async () => {
    const s = await fetchSiteSettings({ force: true })
    const contentLayout = resolveNewsPublicListLayout(s)
    return {
      layout: resolveNewsPublicListLayoutWithChrome(s),
      pageSettings: findNewsPageContentSettings(s),
      builderOwnsColumns: newsLayoutHasMultipleColumns(contentLayout),
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const apply = () => {
      reload()
        .then((next) => {
          if (cancelled) return
          if (!inModuleShell) setLayout(next.layout)
          setPageSettings(next.pageSettings || {})
          setBuilderOwnsColumns(!!next.builderOwnsColumns)
        })
        .catch(() => {
          if (cancelled) return
          if (!inModuleShell) setLayout(DEFAULT_NEWS_LIST_LAYOUT)
          setPageSettings({})
          setBuilderOwnsColumns(false)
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
  }, [inModuleShell, reload])

  const list = (
    <NewsList
      settings={pageSettings}
      hideDesktopSidebar={builderOwnsColumns}
    />
  )

  if (inModuleShell) {
    return list
  }

  return <PageBuilderRenderer layout={layout} articleSlot={list} />
}
