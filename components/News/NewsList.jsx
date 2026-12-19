// components/News/NewsList.jsx
// لیست اخبار با فیلتر کناری، جستجو، ویژه/فوری، چند حالت نمایش و صفحه‌بندی سبک

'use client'

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Search,
  Newspaper,
  Star,
  Zap,
  Clock,
  Tags,
  X,
  RotateCcw,
  SlidersHorizontal,
  Check,
  Loader2,
  AlertTriangle,
  PenLine,
} from 'lucide-react'
import newsService from '@/services/newsService'
import MagazineNewsCard from './MagazineNewsCard'
import NewsSkeleton from './NewsSkeleton'
import Pagination from './Pagination'
import NewsContributeDialog from './NewsContributeDialog'
import ViewToggle from '@/components/AllBoxItem/components/ViewToggle/ViewToggle'
import { useAuth } from '@/contexts/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import {
  formatNewsCount,
  isNewsEn,
  pickNewsText,
} from '@/utils/newsI18n'
import {
  magazineCardCssVars,
  newsPageFontCssVars,
  resolveNewsPageContentSettings,
} from '@/config/newsWidgetSettings'
import styles from './News.module.css'

const LIMIT = 12
const VIEW_STORAGE_KEY = 'sellniroo_news_view_mode'
const MOBILE_MQ = '(max-width: 768px)'

const NEWS_SORT_OPTIONS = [
  { id: '-publish_date', fa: 'جدیدترین', en: 'Newest' },
  { id: 'publish_date', fa: 'قدیمی‌ترین', en: 'Oldest' },
  { id: '-view_count', fa: 'پربازدید', en: 'Most viewed' },
  { id: '-like_count', fa: 'محبوب‌ترین', en: 'Most liked' },
]

const SPECIAL_TABS = [
  { id: 'all', fa: 'همه', en: 'All', icon: Newspaper },
  { id: 'featured', fa: 'ویژه‌ها', en: 'Featured', icon: Star },
  { id: 'breaking', fa: 'فوری', en: 'Breaking', icon: Zap },
  { id: 'newest', fa: 'تازه‌ها', en: 'Latest', icon: Clock },
]

const VIEW_CARD = {
  'grid-3': { variant: 'classic', cols: 3 },
  'grid-2': { variant: 'framed', cols: 2 },
  'image-left': { variant: 'split', cols: 2 },
  list: { variant: 'editorial', cols: 1 },
}

function readViewMode(fallback = 'grid-2') {
  if (typeof window === 'undefined') return fallback
  try {
    const v = localStorage.getItem(VIEW_STORAGE_KEY)
    if (v && VIEW_CARD[v]) return v
  } catch {
    /* ignore */
  }
  return fallback
}

function readIsMobile() {
  if (typeof window === 'undefined') return false
  return window.matchMedia(MOBILE_MQ).matches
}

function buildQuery({
  page,
  search,
  category,
  special,
  ordering,
}) {
  const params = new URLSearchParams()
  if (page > 1) params.set('page', String(page))
  if (search) params.set('search', search)
  if (category && category !== 'all') params.set('category', category)
  if (special && special !== 'all') params.set('filter', special)
  if (ordering && ordering !== '-publish_date') {
    params.set('ordering', ordering)
  }
  const q = params.toString()
  return q ? `/news?${q}` : '/news'
}

function flattenCats(nodes, language, depth = 0, out = []) {
  ;(nodes || []).forEach((n) => {
    if (!n?.slug) return
    out.push({
      ...n,
      displayName: `${depth ? `${'— '.repeat(depth)}` : ''}${pickNewsText(
        n.name,
        n.name_en,
        language,
        n.name || n.slug
      )}`,
    })
    if (Array.isArray(n.children) && n.children.length) {
      flattenCats(n.children, language, depth + 1, out)
    }
  })
  return out
}

const NewsList = ({ settings: rawSettings, hideDesktopSidebar = false } = {}) => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user } = useAuth()
  const { language, dir } = useLanguage()
  const isEn = isNewsEn(language)

  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [totalPages, setTotalPages] = useState(0)
  const [totalCount, setTotalCount] = useState(0)

  const [categoriesRaw, setCategoriesRaw] = useState([])
  const [loadingCategories, setLoadingCategories] = useState(true)

  const [searchInput, setSearchInput] = useState('')
  const [viewMode, setViewMode] = useState('grid-2')
  const [isMobile, setIsMobile] = useState(false)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [contributeOpen, setContributeOpen] = useState(false)
  const pageSettings = resolveNewsPageContentSettings(
    rawSettings,
    isMobile ? 'mobile' : 'desktop'
  )
  const perPage = pageSettings.per_page || LIMIT

  const [refreshing, setRefreshing] = useState(false)
  const [refreshStatus, setRefreshStatus] = useState('idle')
  const [refreshMessage, setRefreshMessage] = useState('')

  const isAdmin = user?.is_staff === true || user?.is_superuser === true

  const t = useMemo(
    () =>
      isEn
        ? {
            filters: pageSettings.filters_label_en,
            clear: 'Clear',
            searchPh: pageSettings.search_placeholder_en,
            search: 'Search',
            clearSearch: 'Clear search',
            special: pageSettings.special_label_en,
            categories: pageSettings.categories_label_en,
            allCats: 'All categories',
            sort: pageSettings.sort_label_en,
            refresh: 'Refresh content',
            refreshing: 'Updating…',
            refreshed: 'Updated',
            scrapeErr: 'Scrape failed',
            refreshErr: 'Update failed',
            magazine: pageSettings.title_en,
            newsWord: 'stories',
            filter: 'Filter',
            writeTitle: pageSettings.contribute_title_en,
            writeBody: pageSettings.contribute_body_en,
            send: pageSettings.contribute_btn_en,
            searchChip: 'Search',
            loadError: 'Failed to load content',
            networkError: 'Could not reach the server',
            retry: 'Try again',
            emptyTitle: 'No stories found',
            emptyHint: 'Change filters or try another search',
            clearFilters: 'Clear filters',
            pageOf: (cur, total) => `Page ${cur} of ${total}`,
            perPage: ` ${perPage} stories per page`,
            close: 'Close',
            showResults: (n) => `Show ${n} results`,
            readMore: pageSettings.read_more_text_en,
          }
        : {
            filters: pageSettings.filters_label,
            clear: 'پاک کردن',
            searchPh: pageSettings.search_placeholder,
            search: 'جستجو',
            clearSearch: 'پاک کردن جستجو',
            special: pageSettings.special_label,
            categories: pageSettings.categories_label,
            allCats: 'همه دسته‌ها',
            sort: pageSettings.sort_label,
            refresh: 'بروزرسانی محتوا',
            refreshing: 'در حال بروزرسانی…',
            refreshed: 'بروزرسانی انجام شد',
            scrapeErr: 'خطا در اسکرپینگ',
            refreshErr: 'خطا در بروزرسانی',
            magazine: pageSettings.title,
            newsWord: 'خبر',
            filter: 'فیلتر',
            writeTitle: pageSettings.contribute_title,
            writeBody: pageSettings.contribute_body,
            send: pageSettings.contribute_btn,
            searchChip: 'جستجو',
            loadError: 'خطا در دریافت محتوا',
            networkError: 'خطا در ارتباط با سرور',
            retry: 'تلاش مجدد',
            emptyTitle: 'هیچ خبری یافت نشد',
            emptyHint: 'فیلترها را تغییر دهید یا عبارت دیگری جستجو کنید',
            clearFilters: 'پاک کردن فیلترها',
            pageOf: (cur, total) => `صفحه ${cur} از ${total}`,
            perPage: `هر صفحه ${perPage} خبر`,
            close: 'بستن',
            showResults: (n) => `مشاهده ${n} نتیجه`,
            readMore: pageSettings.read_more_text,
          },
    [isEn, pageSettings, perPage]
  )

  const currentPage = Math.max(
    1,
    parseInt(searchParams?.get('page') || '1', 10) || 1
  )
  const searchTerm = searchParams?.get('search') || ''
  const selectedCategory =
    searchParams?.get('category') || pageSettings.category_slug || 'all'
  const special =
    searchParams?.get('filter') ||
    (searchParams?.get('featured') === '1' ? 'featured' : 'all')
  const ordering = searchParams?.get('ordering') || '-publish_date'

  const categories = useMemo(
    () => flattenCats(categoriesRaw, language),
    [categoriesRaw, language]
  )

  useEffect(() => {
    setSearchInput(searchTerm)
  }, [searchTerm])

  useEffect(() => {
    const sync = () => setIsMobile(readIsMobile())
    sync()
    const mq = window.matchMedia(MOBILE_MQ)
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (!pageSettings.show_view_toggle) {
      setViewMode(pageSettings.view_mode || 'grid-2')
      return
    }
    setViewMode(readViewMode(pageSettings.view_mode || 'grid-2'))
  }, [pageSettings.show_view_toggle, pageSettings.view_mode])

  const pushFilters = useCallback(
    (patch) => {
      const next = {
        page: patch.page ?? 1,
        search: patch.search !== undefined ? patch.search : searchTerm,
        category:
          patch.category !== undefined ? patch.category : selectedCategory,
        special: patch.special !== undefined ? patch.special : special,
        ordering: patch.ordering !== undefined ? patch.ordering : ordering,
      }
      router.push(buildQuery(next), { scroll: false })
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    },
    [router, searchTerm, selectedCategory, special, ordering]
  )

  const fetchCategories = useCallback(async () => {
    try {
      setLoadingCategories(true)
      const result = await newsService.getCategories()
      if (result.success) setCategoriesRaw(result.data || [])
    } catch (err) {
      console.error('Error fetching categories:', err)
    } finally {
      setLoadingCategories(false)
    }
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const fetchNews = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      let fromDate = undefined
      if (special === 'newest') {
        const d = new Date()
        d.setDate(d.getDate() - 7)
        fromDate = d.toISOString().slice(0, 10)
      }

      const result = await newsService.getNews({
        page: currentPage,
        limit: perPage,
        search: searchTerm,
        category: selectedCategory,
        is_featured: special === 'featured',
        is_breaking: special === 'breaking',
        ordering: ordering || '-publish_date',
        from_date: fromDate,
      })

      if (result.success) {
        setNews(result.data || [])
        setTotalCount(result.total || 0)
        setTotalPages(result.totalPages || 0)
      } else {
        setError(result.error || t.loadError)
        setNews([])
        setTotalPages(0)
        setTotalCount(0)
      }
    } catch (err) {
      console.error('Fetch error:', err)
      setError(t.networkError)
      setNews([])
      setTotalPages(0)
    } finally {
      setLoading(false)
    }
  }, [
    currentPage,
    searchTerm,
    selectedCategory,
    special,
    ordering,
    t.loadError,
    t.networkError,
    perPage,
  ])

  useEffect(() => {
    fetchNews()
  }, [fetchNews])

  const activeFilterCount = useMemo(() => {
    let n = 0
    if (searchTerm) n += 1
    if (selectedCategory !== 'all') n += 1
    if (special !== 'all') n += 1
    if (ordering !== '-publish_date' && special !== 'newest') n += 1
    return n
  }, [searchTerm, selectedCategory, special, ordering])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    pushFilters({ search: searchInput.trim(), page: 1 })
    setMobileFiltersOpen(false)
  }

  const handleClearAll = () => {
    setSearchInput('')
    router.push('/news', { scroll: false })
    setMobileFiltersOpen(false)
  }

  const handleViewChange = (mode) => {
    setViewMode(mode)
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, mode)
    } catch {
      /* ignore */
    }
  }

  const handleRefresh = useCallback(async () => {
    if (refreshing || refreshStatus === 'running') return
    setRefreshStatus('running')
    setRefreshing(true)
    setRefreshMessage(t.refreshing)
    try {
      const scrapeResult = await newsService.triggerScrape()
      if (!scrapeResult.success) {
        setRefreshStatus('error')
        setRefreshMessage(scrapeResult.error || t.scrapeErr)
        return
      }
      await new Promise((r) => setTimeout(r, 2000))
      const refreshResult = await newsService.refreshNews()
      if (refreshResult.success) {
        await fetchCategories()
        await fetchNews()
        setRefreshStatus('success')
        setRefreshMessage(t.refreshed)
        setTimeout(() => {
          setRefreshStatus('idle')
          setRefreshMessage('')
        }, 3000)
      } else {
        setRefreshStatus('error')
        setRefreshMessage(refreshResult.error || t.refreshErr)
      }
    } catch {
      setRefreshStatus('error')
      setRefreshMessage(t.refreshErr)
    } finally {
      setRefreshing(false)
    }
  }, [refreshing, refreshStatus, fetchCategories, fetchNews, t])

  const viewMeta = VIEW_CARD[viewMode] || VIEW_CARD['grid-2']
  const gridCols =
    viewMode === 'list'
      ? 1
      : viewMode === 'image-left'
        ? Math.min(2, pageSettings.columns || 2)
        : pageSettings.columns || viewMeta.cols
  const gridClass =
    gridCols >= 4
      ? styles.newsGridCols4
      : gridCols === 3
        ? styles.newsGridCols3
        : gridCols === 2
          ? styles.newsGridCols2
          : styles.newsGridCols1
  const cardVariant =
    pageSettings.card_style && pageSettings.card_style !== 'auto'
      ? pageSettings.card_style
      : viewMeta.variant

  const cardOptions = {
    show_card_image: pageSettings.show_card_image,
    show_card_title: pageSettings.show_card_title,
    show_card_excerpt: pageSettings.show_card_excerpt,
    show_card_date: pageSettings.show_card_date,
    show_card_source: pageSettings.show_card_source,
    show_read_more: pageSettings.show_read_more,
    show_likes: pageSettings.show_likes,
    show_share: pageSettings.show_share,
    read_more_text: t.readMore,
  }
  const cardCssVars = {
    ...magazineCardCssVars(pageSettings),
    ...newsPageFontCssVars(pageSettings, isEn),
  }
  const showSidebar =
    pageSettings.show_sidebar &&
    (pageSettings.show_search ||
      pageSettings.show_special ||
      pageSettings.show_categories ||
      pageSettings.show_sort)
  const showDesktopAside = showSidebar && !hideDesktopSidebar
  const deviceVisible = isMobile
    ? pageSettings.show_on_mobile
    : pageSettings.show_on_desktop

  const selectedCatLabel =
    categories.find((c) => c.slug === selectedCategory)?.displayName ||
    selectedCategory

  const filtersPanel = (
    <aside className={styles.nlFilters}>
      <div className={styles.nlFiltersHead}>
        <span className={styles.nlFiltersTitle}>
          <SlidersHorizontal size={16} />
          {t.filters}
        </span>
        {activeFilterCount > 0 ? (
          <button
            type="button"
            className={styles.nlClearBtn}
            onClick={handleClearAll}
          >
            <RotateCcw size={13} />
            {t.clear}
            <em>{formatNewsCount(activeFilterCount, language)}</em>
          </button>
        ) : null}
      </div>

      {pageSettings.show_search ? (
      <form onSubmit={handleSearchSubmit} className={styles.nlSearchForm}>
        <Search size={16} className={styles.nlSearchIcon} aria-hidden />
        <input
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder={t.searchPh}
          className={styles.nlSearchInput}
          dir={isEn ? 'ltr' : 'rtl'}
        />
        {searchInput ? (
          <button
            type="button"
            className={styles.nlSearchClear}
            aria-label={t.clearSearch}
            onClick={() => {
              setSearchInput('')
              if (searchTerm) pushFilters({ search: '', page: 1 })
            }}
          >
            <X size={14} />
          </button>
        ) : null}
        <button type="submit" className={styles.nlSearchSubmit}>
          {t.search}
        </button>
      </form>
      ) : null}

      {pageSettings.show_special ? (
      <div className={styles.nlFilterBlock}>
        <p className={styles.nlFilterLabel}>
          <Star size={14} />
          {t.special}
        </p>
        <div className={styles.nlSpecialGrid}>
          {SPECIAL_TABS.map(({ id, fa, en, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`${styles.nlSpecialBtn} ${
                special === id ? styles.nlSpecialBtnOn : ''
              }`}
              onClick={() => pushFilters({ special: id, page: 1 })}
            >
              <Icon size={15} />
              {isEn ? en : fa}
            </button>
          ))}
        </div>
      </div>
      ) : null}

      {pageSettings.show_categories ? (
      <div className={styles.nlFilterBlock}>
        <p className={styles.nlFilterLabel}>
          <Tags size={14} />
          {t.categories}
        </p>
        <div className={styles.nlCatList}>
          <button
            type="button"
            className={`${styles.nlCatBtn} ${
              selectedCategory === 'all' ? styles.nlCatBtnOn : ''
            }`}
            onClick={() => pushFilters({ category: 'all', page: 1 })}
          >
            {t.allCats}
          </button>
          {loadingCategories
            ? [...Array(4)].map((_, i) => (
                <span key={i} className={styles.nlCatSkeleton} />
              ))
            : categories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  className={`${styles.nlCatBtn} ${
                    selectedCategory === cat.slug ? styles.nlCatBtnOn : ''
                  }`}
                  onClick={() =>
                    pushFilters({ category: cat.slug, page: 1 })
                  }
                >
                  {cat.displayName}
                </button>
              ))}
        </div>
      </div>
      ) : null}

      {pageSettings.show_sort ? (
      <div className={styles.nlFilterBlock}>
        <p className={styles.nlFilterLabel}>
          <Clock size={14} />
          {t.sort}
        </p>
        <div className={styles.nlSortList}>
          {NEWS_SORT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`${styles.nlSortBtn} ${
                ordering === opt.id ? styles.nlSortBtnOn : ''
              }`}
              onClick={() =>
                pushFilters({ ordering: opt.id, page: 1 })
              }
            >
              {isEn ? opt.en : opt.fa}
            </button>
          ))}
        </div>
      </div>
      ) : null}

      {isAdmin ? (
        <button
          type="button"
          className={styles.nlAdminRefresh}
          onClick={handleRefresh}
          disabled={refreshing}
        >
          {refreshing ? (
            <Loader2 size={15} className={styles.nlSpin} />
          ) : refreshStatus === 'success' ? (
            <Check size={15} />
          ) : (
            <RotateCcw size={15} />
          )}
          {refreshMessage || t.refresh}
        </button>
      ) : null}
    </aside>
  )

  if (!deviceVisible) return null

  return (
    <div
      className={styles.nlShell}
      dir={dir}
      lang={isEn ? 'en' : 'fa'}
      style={cardCssVars}
    >
      <div
        className={`${styles.nlLayout} ${
          showDesktopAside ? '' : styles.nlLayoutSolo
        }`}
      >
        {showDesktopAside ? (
          <div className={styles.nlAsideDesktop}>{filtersPanel}</div>
        ) : null}

        <main className={styles.nlMain}>
          <header className={styles.nlToolbar}>
            <div className={styles.nlToolbarStart}>
              {pageSettings.show_title ? (
              <h1 className={styles.nlTitle}>
                <Newspaper size={22} aria-hidden />
                {t.magazine}
              </h1>
              ) : null}
              {pageSettings.show_count ? (
              <span className={styles.nlCount}>
                {loading
                  ? '…'
                  : `${formatNewsCount(totalCount, language)} ${t.newsWord}`}
              </span>
              ) : null}
            </div>

            <div className={styles.nlToolbarEnd}>
              {showSidebar ? (
              <button
                type="button"
                className={styles.nlMobileFilterBtn}
                onClick={() => setMobileFiltersOpen(true)}
              >
                <SlidersHorizontal size={16} />
                {t.filter}
                {activeFilterCount > 0 ? (
                  <em>{formatNewsCount(activeFilterCount, language)}</em>
                ) : null}
              </button>
              ) : null}
              {pageSettings.show_view_toggle ? (
              <ViewToggle
                viewMode={viewMode}
                onViewChange={handleViewChange}
              />
              ) : null}
            </div>
          </header>

          {pageSettings.show_contribute ? (
          <section className={styles.nlContributeBanner}>
            <div className={styles.nlContributeBannerText}>
              <strong>{t.writeTitle}</strong>
              <p>{t.writeBody}</p>
            </div>
            <button
              type="button"
              className={styles.nlContributeBannerBtn}
              onClick={() => setContributeOpen(true)}
            >
              <PenLine size={16} />
              {t.send}
            </button>
          </section>
          ) : null}

          {activeFilterCount > 0 ? (
            <div className={styles.nlChips}>
              {searchTerm ? (
                <button
                  type="button"
                  className={styles.nlChip}
                  onClick={() => pushFilters({ search: '', page: 1 })}
                >
                  {t.searchChip}: {searchTerm}
                  <X size={12} />
                </button>
              ) : null}
              {selectedCategory !== 'all' ? (
                <button
                  type="button"
                  className={styles.nlChip}
                  onClick={() =>
                    pushFilters({ category: 'all', page: 1 })
                  }
                >
                  {selectedCatLabel}
                  <X size={12} />
                </button>
              ) : null}
              {special !== 'all' ? (
                <button
                  type="button"
                  className={styles.nlChip}
                  onClick={() =>
                    pushFilters({ special: 'all', page: 1 })
                  }
                >
                  {(() => {
                    const tab = SPECIAL_TABS.find((x) => x.id === special)
                    return tab ? (isEn ? tab.en : tab.fa) : special
                  })()}
                  <X size={12} />
                </button>
              ) : null}
            </div>
          ) : null}

          {pageSettings.show_quick_tabs ? (
          <div className={styles.nlQuickTabs} role="tablist">
            {SPECIAL_TABS.map(({ id, fa, en, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={special === id}
                className={`${styles.nlQuickTab} ${
                  special === id ? styles.nlQuickTabOn : ''
                }`}
                onClick={() => pushFilters({ special: id, page: 1 })}
              >
                <Icon size={14} />
                {isEn ? en : fa}
              </button>
            ))}
          </div>
          ) : null}

          {error && !loading ? (
            <div className={styles.errorState}>
              <AlertTriangle className={styles.errorIcon} size={36} />
              <h3>{t.loadError}</h3>
              <p>{error}</p>
              <button
                type="button"
                className={styles.errorBtn}
                onClick={fetchNews}
              >
                {t.retry}
              </button>
            </div>
          ) : null}

          {!error && loading ? <NewsSkeleton count={perPage} /> : null}

          {!error && !loading && news.length === 0 ? (
            <div className={styles.emptyState}>
              <Newspaper className={styles.emptyIcon} size={48} />
              <h3>{t.emptyTitle}</h3>
              <p>{t.emptyHint}</p>
              {activeFilterCount > 0 ? (
                <button
                  type="button"
                  className={styles.emptyBtn}
                  onClick={handleClearAll}
                >
                  {t.clearFilters}
                </button>
              ) : null}
            </div>
          ) : null}

          {!error && !loading && news.length > 0 ? (
            <>
              <div
                className={`${styles.newsGrid} ${gridClass} ${
                  viewMode === 'list' ? styles.nlViewList : ''
                } ${
                  viewMode === 'image-left' ? styles.nlViewSplit : ''
                }`}
              >
                {news.map((item, index) => (
                  <MagazineNewsCard
                    key={item.slug || item.id || index}
                    news={item}
                    index={index}
                    variant={cardVariant}
                    options={cardOptions}
                  />
                ))}
              </div>

              {pageSettings.show_pagination && totalPages > 1 ? (
                <div className={styles.nlPaginationWrap}>
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={(page) =>
                      pushFilters({ page })
                    }
                    variant={pageSettings.pagination_style || 'pills'}
                    language={language}
                  />
                  <p className={styles.nlPageHint}>
                    {t.pageOf(
                      formatNewsCount(currentPage, language),
                      formatNewsCount(totalPages, language)
                    )}
                    <span aria-hidden> · </span>
                    {t.perPage}
                  </p>
                </div>
              ) : null}
            </>
          ) : null}
        </main>
      </div>

      <NewsContributeDialog
        open={contributeOpen}
        onClose={() => setContributeOpen(false)}
        categories={categories}
      />

      {showSidebar && mobileFiltersOpen ? (
        <div className={styles.nlSheet} role="dialog" aria-modal="true">
          <button
            type="button"
            className={styles.nlSheetBackdrop}
            aria-label={t.close}
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className={styles.nlSheetPanel}>
            <div className={styles.nlSheetHead}>
              <strong>{t.filters}</strong>
              <button
                type="button"
                className={styles.nlSheetClose}
                onClick={() => setMobileFiltersOpen(false)}
                aria-label={t.close}
              >
                <X size={18} />
              </button>
            </div>
            <div className={styles.nlSheetBody}>{filtersPanel}</div>
            <div className={styles.nlSheetFoot}>
              <button
                type="button"
                className={styles.nlSheetApply}
                onClick={() => setMobileFiltersOpen(false)}
              >
                {t.showResults(formatNewsCount(totalCount, language))}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default NewsList
