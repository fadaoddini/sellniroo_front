'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import newsService from '@/services/newsService'
import MagazineNewsCard from '@/components/News/MagazineNewsCard'
import { useLanguage } from '@/contexts/LanguageContext'
import { getNewsSlug } from '@/utils/newsSlug'
import {
  newsRelatedWidgetCssVars,
  normalizeNewsRelatedWidgetSettings,
} from '@/config/newsRelatedWidgetSettings'
import styles from './NewsRelatedMagazineWidget.module.css'

function useIsMobile() {
  const [mobile, setMobile] = useState(false)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const mq = window.matchMedia('(max-width: 768px)')
    const apply = () => setMobile(!!mq.matches)
    apply()
    mq.addEventListener?.('change', apply)
    return () => mq.removeEventListener?.('change', apply)
  }, [])
  return mobile
}

async function fetchRelatedItems(settings, articleContext) {
  const limit = settings.limit
  const currentId = articleContext?.id
  const currentSlug = articleContext?.slug
  const cat = articleContext?.categorySlug || ''

  const queryFor = (source) => {
    const opts = { page: 1, limit: Math.min(24, limit + 4) }
    if (source === 'same_category' && cat) opts.category = cat
    if (source === 'featured') opts.is_featured = true
    return opts
  }

  const pick = (rows) =>
    (rows || [])
      .filter((item) => {
        if (currentId && item.id === currentId) return false
        const slug = getNewsSlug(item)
        if (currentSlug && slug && slug === currentSlug) return false
        return true
      })
      .slice(0, limit)

  const primary = await newsService.getNews(queryFor(settings.source))
  let items = primary.success ? pick(primary.data) : []
  if (
    !items.length &&
    settings.fallback_latest &&
    settings.source !== 'latest'
  ) {
    const fallback = await newsService.getNews(queryFor('latest'))
    items = fallback.success ? pick(fallback.data) : []
  }
  return items
}

export default function NewsRelatedMagazineWidget({
  settings: rawSettings,
  articleContext = null,
}) {
  const { language, dir } = useLanguage()
  const isEn = String(language || '').toLowerCase().startsWith('en')
  const settings = useMemo(
    () => normalizeNewsRelatedWidgetSettings(rawSettings),
    [rawSettings],
  )
  const isMobile = useIsMobile()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetchRelatedItems(settings, articleContext)
      .then((rows) => {
        if (!cancelled) setItems(rows)
      })
      .catch(() => {
        if (!cancelled) setItems([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [
    settings,
    articleContext?.id,
    articleContext?.slug,
    articleContext?.categorySlug,
  ])

  if (!settings.enabled) return null
  if (isMobile && !settings.show_on_mobile) return null
  if (!isMobile && !settings.show_on_desktop) return null

  const title = isEn ? settings.title_en : settings.title_fa
  const empty = isEn ? settings.empty_en : settings.empty_fa
  const back = isEn ? settings.back_en : settings.back_fa
  const themeStyle = newsRelatedWidgetCssVars(settings, isEn)

  return (
    <aside
      className={`${styles.wrap} ${settings.sticky ? styles.wrapSticky : ''} ${
        settings.layout === 'stack' ? styles.listStack : ''
      }`}
      dir={dir}
      lang={isEn ? 'en' : 'fa'}
      style={themeStyle}
      data-news-related="1"
    >
      <div className={styles.card}>
        {settings.show_title ? <h2 className={styles.title}>{title}</h2> : null}
        {loading ? (
          <p className={styles.empty}>{isEn ? 'Loading…' : 'در حال بارگذاری…'}</p>
        ) : items.length ? (
          <div className={styles.list}>
            {items.map((item, index) => (
              <MagazineNewsCard
                key={item.slug || item.id || index}
                news={item}
                index={index}
                variant={settings.card_style}
                options={{
                  show_card_image: settings.show_card_image,
                  show_card_title: settings.show_card_title,
                  show_card_excerpt: settings.show_card_excerpt,
                  show_card_date: settings.show_card_date,
                  show_card_source: settings.show_card_source,
                  show_read_more: settings.show_read_more,
                  show_likes: settings.show_likes,
                  show_share: settings.show_share,
                }}
              />
            ))}
          </div>
        ) : settings.show_empty ? (
          <p className={styles.empty}>{empty}</p>
        ) : null}
      </div>
      {settings.show_back_link && articleContext ? (
        <Link href={settings.back_href || '/news'} className={styles.back}>
          {back}
        </Link>
      ) : null}
    </aside>
  )
}
