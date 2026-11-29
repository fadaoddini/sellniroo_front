'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowUpDown,
  HandCoins,
  LayoutGrid,
  Loader2,
  Plus,
  Search,
  SlidersHorizontal,
  Square,
  Store,
  Tag,
  TrendingUp,
  X,
} from 'lucide-react'
import marketplaceService from '@/services/marketplaceService'
import ListingOfferDialog from '@/components/marketplace/ListingOfferDialog'
import PriceRangeSlider from '@/components/marketplace/PriceRangeSlider'
import { formatToman, formatTomanGrouped } from '@/utils/marketplaceMoney'
import styles from './Bazar2ListingContent.module.css'

const PAGE_SIZE = 24

const SORT_OPTIONS = [
  { id: 'newest', label: 'جدیدترین' },
  { id: 'price_asc', label: 'ارزان‌ترین' },
  { id: 'price_desc', label: 'گران‌ترین' },
  { id: 'offers', label: 'بیشترین پیشنهاد' },
  { id: 'ending', label: 'نزدیک به انقضا' },
]

const OFFER_FILTERS = [
  { id: 'all', label: 'همه آگهی‌ها' },
  { id: 'open', label: 'قابل پیشنهاد' },
  { id: 'has', label: 'دارای پیشنهاد' },
  { id: 'closed', label: 'بدون پیشنهاد قیمت' },
]

function coverOf(item) {
  return (
    item.cover_url ||
    item.images?.[0]?.url ||
    item.images?.[0]?.image ||
    ''
  )
}

function patchListingOffer(item, patch) {
  if (!item || String(item.id) !== String(patch.listingId)) return item
  return {
    ...item,
    highest_offer: patch.highest_offer,
    offers_count: patch.offers_count,
  }
}

function ListingCard({ item, cols, onOpen }) {
  const cover = coverOf(item)
  const meta = [item.brand, item.usage_year ? `سال ${item.usage_year}` : '']
    .filter(Boolean)
    .join(' · ')

  return (
    <article
      className={`${styles.card} ${cols === 3 ? styles.cardRow : styles.cardCol}`}
      role="button"
      tabIndex={0}
      onClick={() => onOpen(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen(item)
        }
      }}
    >
      <div className={styles.thumb}>
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" />
        ) : (
          <Store size={26} strokeWidth={1.7} />
        )}
      </div>
      <div className={styles.body}>
        <h3>{item.title}</h3>
        {meta ? <p className={styles.meta}>{meta}</p> : null}
        <div className={styles.price}>
          <Tag size={13} strokeWidth={2.2} />
          <strong>{formatToman(item.suggested_price)}</strong>
        </div>
        {item.allow_offers ? (
          <div className={styles.chips}>
            <span className={styles.chip}>
              <HandCoins size={11} strokeWidth={2.3} />
              {item.offers_count
                ? `${Number(item.offers_count).toLocaleString('fa-IR')} پیشنهاد`
                : 'پیشنهاد بدهید'}
            </span>
            {item.highest_offer ? (
              <span className={`${styles.chip} ${styles.chipTop}`}>
                <TrendingUp size={11} strokeWidth={2.3} />
                {formatTomanGrouped(item.highest_offer)}
              </span>
            ) : null}
          </div>
        ) : (
          <span className={`${styles.chip} ${styles.chipMuted}`}>بدون پیشنهاد</span>
        )}
      </div>
    </article>
  )
}

export default function Bazar2ListingContent({ initial = {} }) {
  const router = useRouter()
  const [q, setQ] = useState(initial.q || '')
  const [qDraft, setQDraft] = useState(initial.q || '')
  const [brand, setBrand] = useState(initial.brand || '')
  const [sort, setSort] = useState(
    SORT_OPTIONS.some((o) => o.id === initial.sort) ? initial.sort : 'newest',
  )
  const [offers, setOffers] = useState(
    OFFER_FILTERS.some((o) => o.id === initial.offers)
      ? initial.offers
      : 'all',
  )
  const [priceMin, setPriceMin] = useState(Number(initial.price_min) || 0)
  const [priceMax, setPriceMax] = useState(Number(initial.price_max) || 0)
  const [yearMin, setYearMin] = useState(initial.year_min || '')
  const [yearMax, setYearMax] = useState(initial.year_max || '')
  const [cols, setCols] = useState(Number(initial.cols) === 3 ? 3 : 4)

  const [items, setItems] = useState([])
  const [brands, setBrands] = useState([])
  const [boundMin, setBoundMin] = useState(0)
  const [boundMax, setBoundMax] = useState(0)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [sortOpen, setSortOpen] = useState(false)
  const [selected, setSelected] = useState(null)

  const loadMoreRef = useRef(null)
  const loadingMoreLock = useRef(false)

  const activeSort =
    SORT_OPTIONS.find((o) => o.id === sort) || SORT_OPTIONS[0]
  const hasMore = total > 0 ? items.length < total : false

  const syncUrl = useCallback(
    (next) => {
      const params = new URLSearchParams()
      if (next.q) params.set('q', next.q)
      if (next.brand) params.set('brand', next.brand)
      if (next.sort && next.sort !== 'newest') params.set('sort', next.sort)
      if (next.offers && next.offers !== 'all') params.set('offers', next.offers)
      if (next.priceMin) params.set('price_min', String(next.priceMin))
      if (next.priceMax) params.set('price_max', String(next.priceMax))
      if (next.yearMin) params.set('year_min', String(next.yearMin))
      if (next.yearMax) params.set('year_max', String(next.yearMax))
      if (next.cols === 3) params.set('cols', '3')
      const qs = params.toString()
      router.replace(qs ? `/bazar2?${qs}` : '/bazar2', { scroll: false })
    },
    [router],
  )

  const applyFilters = (patch = {}) => {
    const next = {
      q,
      brand,
      sort,
      offers,
      priceMin,
      priceMax,
      yearMin,
      yearMax,
      cols,
      ...patch,
    }
    if (patch.q != null) {
      setQ(patch.q)
      setQDraft(patch.q)
    }
    if (patch.brand != null) setBrand(patch.brand)
    if (patch.sort != null) setSort(patch.sort)
    if (patch.offers != null) setOffers(patch.offers)
    if (patch.priceMin != null) setPriceMin(patch.priceMin)
    if (patch.priceMax != null) setPriceMax(patch.priceMax)
    if (patch.yearMin != null) setYearMin(patch.yearMin)
    if (patch.yearMax != null) setYearMax(patch.yearMax)
    if (patch.cols != null) setCols(patch.cols)

    const resets =
      patch.q != null ||
      patch.brand != null ||
      patch.sort != null ||
      patch.offers != null ||
      patch.priceMin != null ||
      patch.priceMax != null ||
      patch.yearMin != null ||
      patch.yearMax != null
    if (resets) {
      setPage(1)
      setItems([])
      setTotal(0)
    }
    syncUrl(next)
    setFiltersOpen(false)
  }

  const clearFilters = () => {
    applyFilters({
      q: '',
      brand: '',
      sort: 'newest',
      offers: 'all',
      priceMin: 0,
      priceMax: 0,
      yearMin: '',
      yearMax: '',
    })
  }

  useEffect(() => {
    let cancelled = false
    const isFirst = page <= 1
    ;(async () => {
      if (isFirst) {
        setLoading(true)
        setError('')
      } else {
        setLoadingMore(true)
      }
      const params = {
        page,
        page_size: PAGE_SIZE,
        sort,
      }
      if (q) params.q = q
      if (brand) params.brand = brand
      if (offers && offers !== 'all') params.offers = offers
      if (priceMin) params.price_min = priceMin
      if (priceMax) params.price_max = priceMax
      if (yearMin) params.year_min = yearMin
      if (yearMax) params.year_max = yearMax

      const res = await marketplaceService.getPublicListings(params)
      if (cancelled) return
      if (!res.success) {
        if (isFirst) {
          setItems([])
          setTotal(0)
        }
        setError(res.error || 'خطا در بارگذاری')
        setLoading(false)
        setLoadingMore(false)
        loadingMoreLock.current = false
        return
      }
      const rows = Array.isArray(res.data) ? res.data : []
      const metaTotal = Number(res.meta?.total)
      setTotal(Number.isFinite(metaTotal) ? metaTotal : rows.length)
      if (Array.isArray(res.meta?.brands)) setBrands(res.meta.brands)
      const metaLo = Number(res.meta?.price_min)
      const metaHi = Number(res.meta?.price_max)
      if (Number.isFinite(metaLo) && Number.isFinite(metaHi) && metaHi > 0) {
        setBoundMin(metaLo)
        setBoundMax(metaHi)
      }
      setItems((prev) => {
        if (isFirst) return rows
        const seen = new Set(prev.map((x) => x.id))
        const merged = [...prev]
        rows.forEach((row) => {
          if (row?.id == null || seen.has(row.id)) return
          seen.add(row.id)
          merged.push(row)
        })
        return merged
      })
      setLoading(false)
      setLoadingMore(false)
      loadingMoreLock.current = false
    })()
    return () => {
      cancelled = true
    }
  }, [
    page,
    q,
    brand,
    sort,
    offers,
    priceMin,
    priceMax,
    yearMin,
    yearMax,
  ])

  const requestNextPage = () => {
    if (loading || loadingMore || loadingMoreLock.current) return
    if (!hasMore) return
    loadingMoreLock.current = true
    setPage((p) => p + 1)
  }

  useEffect(() => {
    const node = loadMoreRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) requestNextPage()
      },
      { root: null, rootMargin: '280px 0px', threshold: 0 },
    )
    io.observe(node)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMore, loading, loadingMore, items.length, total])

  useEffect(() => {
    if (!sortOpen || typeof document === 'undefined') return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [sortOpen])

  const activeFilterCount = useMemo(() => {
    let n = 0
    if (q) n += 1
    if (brand) n += 1
    if (offers !== 'all') n += 1
    if (priceMin) n += 1
    if (priceMax) n += 1
    if (yearMin) n += 1
    if (yearMax) n += 1
    return n
  }, [q, brand, offers, priceMin, priceMax, yearMin, yearMax])

  const filterPanel = (
    <aside className={styles.aside} aria-label="فیلتر بازارچه">
      <div className={styles.asideHead}>
        <strong>
          <SlidersHorizontal size={14} /> فیلترها
        </strong>
        <button
          type="button"
          className={styles.iconBtn}
          onClick={() => setFiltersOpen(false)}
          aria-label="بستن"
        >
          <X size={16} />
        </button>
      </div>

      <form
        className={styles.search}
        onSubmit={(e) => {
          e.preventDefault()
          applyFilters({ q: qDraft.trim() })
        }}
      >
        <Search size={15} />
        <input
          value={qDraft}
          onChange={(e) => setQDraft(e.target.value)}
          placeholder="جستجو نام، برند…"
        />
        <button type="submit">برو</button>
      </form>

      <div className={styles.block}>
        <p className={styles.label}>نوع پیشنهاد</p>
        <div className={styles.chipCol}>
          {OFFER_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`${styles.filterChip} ${
                offers === f.id ? styles.filterChipOn : ''
              }`}
              onClick={() => applyFilters({ offers: f.id })}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.block}>
        <p className={styles.label}>برند</p>
        <div className={styles.chipCol}>
          <button
            type="button"
            className={`${styles.filterChip} ${
              !brand ? styles.filterChipOn : ''
            }`}
            onClick={() => applyFilters({ brand: '' })}
          >
            همه برندها
          </button>
          {brands.map((b) => (
            <button
              key={b}
              type="button"
              className={`${styles.filterChip} ${
                brand === b ? styles.filterChipOn : ''
              }`}
              onClick={() => applyFilters({ brand: b })}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.block}>
        <p className={styles.label}>بازه قیمت (تومان)</p>
        <PriceRangeSlider
          boundMin={boundMin}
          boundMax={boundMax}
          valueMin={priceMin}
          valueMax={priceMax}
          onChange={({ min, max }) => {
            setPriceMin(min)
            setPriceMax(max)
          }}
          onCommit={({ min, max }) => {
            applyFilters({ priceMin: min, priceMax: max })
          }}
        />
      </div>

      <div className={styles.block}>
        <p className={styles.label}>سال ساخت / کارکرد</p>
        <div className={styles.yearRow}>
          <input
            type="number"
            inputMode="numeric"
            placeholder="از سال"
            value={yearMin}
            onChange={(e) => setYearMin(e.target.value)}
          />
          <input
            type="number"
            inputMode="numeric"
            placeholder="تا سال"
            value={yearMax}
            onChange={(e) => setYearMax(e.target.value)}
          />
        </div>
        <button
          type="button"
          className={styles.applyPrice}
          onClick={() => applyFilters({ yearMin, yearMax })}
        >
          اعمال سال
        </button>
      </div>

      {activeFilterCount > 0 ? (
        <button type="button" className={styles.clearBtn} onClick={clearFilters}>
          پاک کردن فیلترها
        </button>
      ) : null}
    </aside>
  )

  return (
    <div className={styles.shell}>
      <div className={styles.hero}>
        <div>
          <p className={styles.eyebrow}>بازارچه دست دوم</p>
          <h1>
            <Store size={20} strokeWidth={2.1} />
            آگهی‌های تاییدشده
          </h1>
          <p className={styles.sub}>
            جستجو، فیلتر و پیشنهاد قیمت روی کالاهای دست دوم
          </p>
        </div>
        <Link href="/profile?tab=marketplace" className={styles.cta}>
          <Plus size={15} />
          ثبت آگهی
        </Link>
      </div>

      <div className={styles.layout}>
        <div
          className={`${styles.asideWrap} ${
            filtersOpen ? styles.asideWrapOpen : ''
          }`}
        >
          {filterPanel}
        </div>

        <div className={styles.main}>
          <div className={styles.toolbar}>
            <button
              type="button"
              className={styles.filterBtn}
              onClick={() => setFiltersOpen(true)}
            >
              <SlidersHorizontal size={15} />
              فیلترها
              {activeFilterCount ? (
                <em>{activeFilterCount.toLocaleString('fa-IR')}</em>
              ) : null}
            </button>

            <div className={styles.metaCount}>
              {loading
                ? 'در حال بارگذاری…'
                : total > 0
                  ? `${items.length.toLocaleString('fa-IR')} از ${total.toLocaleString('fa-IR')} آگهی`
                  : '۰ آگهی'}
            </div>

            <button
              type="button"
              className={styles.sortBtn}
              onClick={() => setSortOpen(true)}
            >
              <ArrowUpDown size={15} />
              <span>
                <em>مرتب‌سازی</em>
                <strong>{activeSort.label}</strong>
              </span>
            </button>

            <div className={styles.cols} role="group" aria-label="تعداد ستون">
              <button
                type="button"
                className={cols === 3 ? styles.colOn : ''}
                onClick={() => applyFilters({ cols: 3 })}
                aria-pressed={cols === 3}
              >
                <Square size={13} /> ۳
              </button>
              <button
                type="button"
                className={cols === 4 ? styles.colOn : ''}
                onClick={() => applyFilters({ cols: 4 })}
                aria-pressed={cols === 4}
              >
                <LayoutGrid size={14} /> ۴
              </button>
            </div>
          </div>

          {error ? <p className={styles.banner}>{error}</p> : null}

          {loading && items.length === 0 ? (
            <div className={styles.empty}>
              <Loader2 className={styles.spin} size={22} />
              در حال بارگذاری آگهی‌ها…
            </div>
          ) : items.length === 0 ? (
            <div className={styles.empty}>آگهی‌ای با این فیلتر پیدا نشد</div>
          ) : (
            <>
              <div
                className={cols === 3 ? styles.grid3 : styles.grid4}
              >
                {items.map((item) => (
                  <ListingCard
                    key={item.id}
                    item={item}
                    cols={cols}
                    onOpen={setSelected}
                  />
                ))}
              </div>
              {hasMore ? (
                <div className={styles.pager} ref={loadMoreRef}>
                  <button
                    type="button"
                    onClick={requestNextPage}
                    disabled={loadingMore}
                  >
                    {loadingMore ? (
                      <>
                        <Loader2 className={styles.spin} size={15} /> بیشتر…
                      </>
                    ) : (
                      'نمایش آگهی‌های بیشتر'
                    )}
                  </button>
                </div>
              ) : (
                <p className={styles.pagerDone}>همه آگهی‌های این فهرست نمایش داده شد</p>
              )}
            </>
          )}
        </div>
      </div>

      {filtersOpen ? (
        <button
          type="button"
          className={styles.scrim}
          aria-label="بستن فیلتر"
          onClick={() => setFiltersOpen(false)}
        />
      ) : null}

      {sortOpen ? (
        <div className={styles.sortRoot}>
          <button
            type="button"
            className={styles.scrim}
            aria-label="بستن مرتب‌سازی"
            onClick={() => setSortOpen(false)}
          />
          <div className={styles.sortSheet} role="dialog" aria-modal="true">
            <div className={styles.sortHandle} />
            <header>
              <h3>مرتب‌سازی</h3>
              <button type="button" onClick={() => setSortOpen(false)}>
                <X size={16} />
              </button>
            </header>
            <div className={styles.sortList}>
              {SORT_OPTIONS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={sort === o.id ? styles.sortOn : ''}
                  onClick={() => {
                    applyFilters({ sort: o.id })
                    setSortOpen(false)
                  }}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <ListingOfferDialog
        listing={selected}
        onClose={() => setSelected(null)}
        onSubmitted={(_offer, meta) => {
          if (!meta?.listingId) return
          setItems((prev) => prev.map((item) => patchListingOffer(item, meta)))
          setSelected((prev) => (prev ? patchListingOffer(prev, meta) : prev))
        }}
      />
    </div>
  )
}
