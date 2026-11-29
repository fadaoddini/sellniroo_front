// components/widgets/SecondhandMarketWidget.jsx
// استاندارد شل/ریسایکلر/کارت = ویجت «جدیدترین محصولات» (ShopWidgetShell)
'use client'

import React, { memo, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ChevronLeft,
  ChevronRight,
  HandCoins,
  PackageOpen,
  Store,
  TrendingUp,
} from 'lucide-react'
import marketplaceService from '@/services/marketplaceService'
import ListingOfferDialog from '@/components/marketplace/ListingOfferDialog'
import { formatTomanGrouped } from '@/utils/marketplaceMoney'
import {
  DEFAULT_SECONDHAND_MARKET_SETTINGS,
  normalizeSecondhandMarketSettings,
  secondhandMarketCssVars,
} from '@/config/secondhandMarketWidgetSettings'
import styles from './shop/ShopWidgetShell.module.css'
import mStyles from './SecondhandMarketWidget.module.css'

function listingToCard(item) {
  const cover =
    item.cover_url ||
    item.images?.[0]?.url ||
    item.images?.[0]?.image ||
    ''
  const bits = []
  if (item.brand) bits.push(item.brand)
  if (item.usage_year) bits.push(`سال ${item.usage_year}`)
  return {
    ...item,
    id: item.id,
    title: item.title,
    lid: bits.join(' · ') || item.description?.slice(0, 48) || '',
    price: item.suggested_price,
    cover,
    allow_offers: item.allow_offers,
    offers_count: item.offers_count || 0,
    highest_offer: item.highest_offer,
  }
}

function patchListingOffer(item, patch) {
  if (!item || String(item.id) !== String(patch.listingId)) return item
  return {
    ...item,
    highest_offer: patch.highest_offer,
    offers_count: patch.offers_count,
    _offerFlash: Date.now(),
  }
}

function shellClass(settings) {
  return [
    styles.shell,
    settings.show_on_mobile === false ? styles.hideOnMobile : '',
    settings.show_on_desktop === false ? styles.hideOnDesktop : '',
  ]
    .filter(Boolean)
    .join(' ')
}

function WidgetHead({ settings }) {
  if (settings.show_title === false || !settings.title_text) return null
  return (
    <div className={`${styles.head} ${styles.headAlignBetween}`}>
      <h3 className={styles.title}>{settings.title_text}</h3>
      <div className={styles.headActions}>
        {settings.show_more_link !== false && settings.more_href ? (
          <Link href={settings.more_href || '/bazar2'} className={styles.more}>
            {settings.more_label || 'همه'}
          </Link>
        ) : null}
      </div>
    </div>
  )
}

function MarketCard({ item, settings, onOpen }) {
  const overflowHalf = settings.image_overflow === 'half_top'
  const shape = settings.image_shape || 'rounded'
  const flashKey = item._offerFlash || 0
  const canOffer = item.allow_offers !== false
  const offerCount = Number(item.offers_count) || 0

  const hover =
    settings.hover_effect === 'scale'
      ? styles.hoverScale
      : settings.hover_effect === 'lift'
        ? styles.hoverLift
        : settings.hover_effect === 'glow'
          ? styles.hoverGlow
          : settings.hover_effect === 'border'
            ? styles.hoverBorder
            : settings.hover_effect === 'none'
              ? styles.hoverNone
              : styles.hoverFill

  const cardStyle =
    settings.card_style === 'elevated'
      ? styles.cardElevated
      : settings.card_style === 'outline'
        ? styles.cardOutline
        : settings.card_style === 'minimal'
          ? styles.cardMinimal
          : ''

  const imgClass = [
    shape === 'circle'
      ? styles.imgCircle
      : shape === 'square'
        ? styles.imgSquare
        : styles.imgRect,
    overflowHalf ? styles.imgOverflowHalfTop : '',
  ]
    .filter(Boolean)
    .join(' ')

  const open = (e) => {
    e?.preventDefault?.()
    e?.stopPropagation?.()
    onOpen?.(item)
  }

  return (
    <div
      role="button"
      tabIndex={0}
      className={`${styles.card} ${cardStyle} ${hover} ${styles.cardPlaceTop} ${
        overflowHalf ? styles.cardOverflowHalf : ''
      }`.trim()}
      data-img-shape={shape}
      data-hover={settings.hover_effect || 'fill'}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          open(e)
        }
      }}
      aria-label={`${item.title || 'آگهی'} — پیشنهاد`}
      style={{ cursor: 'pointer' }}
    >
      <div className={`${styles.imgWrap} ${imgClass}`}>
        <div className={styles.imgLink}>
          {item.cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.cover} alt={item.title || ''} />
          ) : (
            <span className={styles.imgPlaceholder}>
              <Store size={shape === 'circle' ? 28 : 24} />
            </span>
          )}
        </div>
        {settings.show_offers !== false && canOffer && offerCount > 0 ? (
          <span className={mStyles.offerBadge}>
            <HandCoins size={11} strokeWidth={2.3} />
            {offerCount.toLocaleString('fa-IR')}
          </span>
        ) : null}
      </div>

      <div className={styles.cardBody}>
        <h4 className={styles.cardTitle}>{item.title}</h4>
        {settings.show_lid !== false && item.lid ? (
          <p className={styles.lid}>{item.lid}</p>
        ) : null}

        {settings.show_price !== false ? (
          <div className={styles.bodyPrice}>
            <div className={styles.priceStack}>
              <span className={styles.priceRow}>
                <span className={styles.priceNew}>
                  {formatTomanGrouped(item.price)}
                  <em className={styles.priceUnit}>تومان</em>
                </span>
              </span>
            </div>
          </div>
        ) : null}

        {canOffer ? (
          <div className={mStyles.offerFooter}>
            {settings.show_offers !== false ? (
              <div
                key={flashKey}
                className={`${mStyles.offerRow} ${
                  item.highest_offer ? mStyles.offerRowSplit : mStyles.offerRowSolo
                } ${flashKey ? mStyles.pulse : ''}`}
              >
                {offerCount > 0 ? (
                  <span className={mStyles.chip}>
                    <HandCoins size={11} strokeWidth={2.3} />
                    <strong>{offerCount.toLocaleString('fa-IR')}</strong>
                    <em>پیشنهاد</em>
                  </span>
                ) : (
                  <span className={`${mStyles.chip} ${mStyles.chipHint}`}>
                    <HandCoins size={11} strokeWidth={2.3} />
                    <em>پیشنهاد بدهید</em>
                  </span>
                )}
                {item.highest_offer ? (
                  <span className={`${mStyles.chip} ${mStyles.chipTop}`}>
                    <TrendingUp size={11} strokeWidth={2.3} />
                    <strong>{formatTomanGrouped(item.highest_offer)}</strong>
                  </span>
                ) : null}
              </div>
            ) : null}
            <button type="button" className={mStyles.offerBtn} onClick={open}>
              <HandCoins size={14} strokeWidth={2.2} />
              ثبت پیشنهاد
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function RecyclerStrip({ items, settings, onOpen }) {
  const ref = useRef(null)
  const showSb = !!settings.recycler_show_scrollbar
  const showArrows = settings.recycler_show_arrows !== false
  let place = settings.recycler_arrow_place || 'outside'
  if (place === 'sides') place = 'overlay'
  const overflowHalf = settings.image_overflow === 'half_top'

  const scrollByDir = (sign) => {
    const el = ref.current
    if (!el) return
    const step =
      (Number(settings.recycler_card_width) || 168) +
      (Number(settings.gap) || 20)
    const rtl = getComputedStyle(el).direction === 'rtl'
    const delta = (rtl ? -sign : sign) * step
    el.scrollBy({ left: delta, behavior: 'smooth' })
  }

  const arrowStyle =
    settings.recycler_arrow_style === 'square'
      ? styles.recyclerArrowSquare
      : settings.recycler_arrow_style === 'pill'
        ? styles.recyclerArrowPill
        : settings.recycler_arrow_style === 'ghost'
          ? styles.recyclerArrowGhost
          : styles.recyclerArrowCircle
  const arrowPlace =
    place === 'outside' ? styles.recyclerArrowOutside : styles.recyclerArrowOverlay
  const arrowBase = `${styles.recyclerArrow} ${arrowStyle} ${arrowPlace}`

  const track = (
    <div
      ref={ref}
      className={`${styles.recycler} ${
        showSb ? styles.recyclerScrollVisible : styles.recyclerNoScroll
      } ${overflowHalf ? styles.recyclerOverflowPad : ''}`}
    >
      {items.map((item) => (
        <div
          key={item.id}
          className={`${styles.recyclerItem} ${
            overflowHalf ? styles.recyclerItemOverflow : ''
          }`}
        >
          <MarketCard item={item} settings={settings} onOpen={onOpen} />
        </div>
      ))}
    </div>
  )

  if (showArrows && place === 'outside') {
    return (
      <div
        className={`${styles.recyclerWrap} ${styles.recyclerWrapOutside} ${
          overflowHalf ? styles.recyclerWrapOverflow : ''
        }`}
      >
        <button
          type="button"
          className={`${arrowBase} ${styles.recyclerArrowPrev}`}
          aria-label="قبلی"
          onClick={() => scrollByDir(-1)}
        >
          <ChevronRight size={18} />
        </button>
        <div
          className={`${styles.recyclerTrack} ${
            overflowHalf ? styles.recyclerTrackOverflow : ''
          }`}
        >
          {track}
        </div>
        <button
          type="button"
          className={`${arrowBase} ${styles.recyclerArrowNext}`}
          aria-label="بعدی"
          onClick={() => scrollByDir(1)}
        >
          <ChevronLeft size={18} />
        </button>
      </div>
    )
  }

  return (
    <div
      className={`${styles.recyclerWrap} ${
        overflowHalf ? styles.recyclerWrapOverflow : ''
      }`}
    >
      {showArrows && place === 'overlay' ? (
        <>
          <button
            type="button"
            className={`${arrowBase} ${styles.recyclerArrowPrev}`}
            aria-label="قبلی"
            onClick={() => scrollByDir(-1)}
          >
            <ChevronRight size={18} />
          </button>
          <button
            type="button"
            className={`${arrowBase} ${styles.recyclerArrowNext}`}
            aria-label="بعدی"
            onClick={() => scrollByDir(1)}
          >
            <ChevronLeft size={18} />
          </button>
        </>
      ) : null}
      {track}
    </div>
  )
}

const SecondhandMarketWidget = memo(function SecondhandMarketWidget({
  settings: rawSettings,
}) {
  const settings = normalizeSecondhandMarketSettings(
    rawSettings || DEFAULT_SECONDHAND_MARKET_SETTINGS,
  )
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    marketplaceService
      .getPublicListings({
        sort: settings.sort,
        limit: settings.limit,
      })
      .then((res) => {
        if (cancelled) return
        if (!res.success) {
          setError(res.error || 'خطا در دریافت آگهی‌ها')
          setItems([])
          return
        }
        setItems((Array.isArray(res.data) ? res.data : []).map(listingToCard))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [settings.sort, settings.limit])

  useEffect(() => {
    if (typeof window === 'undefined' || !items.length) return
    const params = new URLSearchParams(window.location.search)
    const offerId = params.get('offer')
    if (!offerId) return
    const found = items.find((x) => String(x.id) === String(offerId))
    if (!found) return
    setSelected(found)
    params.delete('offer')
    const q = params.toString()
    const nextUrl = `${window.location.pathname}${q ? `?${q}` : ''}${
      window.location.hash || ''
    }`
    window.history.replaceState({}, '', nextUrl)
  }, [items])

  const applyOfferPatch = (meta) => {
    if (!meta?.listingId) return
    setItems((prev) => prev.map((item) => patchListingOffer(item, meta)))
    setSelected((prev) => (prev ? patchListingOffer(prev, meta) : prev))
  }

  const surfaceMode = settings.surface_mode || 'transparent'
  const surfaceSpan = settings.surface_span || 'full'
  const surfaceOn =
    surfaceMode === 'color' && !!(settings.surface_bg || '').trim()
  const surfaceClass = surfaceOn
    ? surfaceSpan === 'container'
      ? styles.shellSurfaceContained
      : styles.shellSurfaceFull
    : ''

  const vars = secondhandMarketCssVars(settings)
  const isGrid = settings.display_mode === 'grid'
  const overflowHalf = settings.image_overflow === 'half_top'

  return (
    <div
      className={`${shellClass(settings)} ${surfaceClass} ${mStyles.root}`.trim()}
      style={vars}
      data-shop-widget="secondhand_market"
      data-section-full={settings.section_full ? '1' : '0'}
      data-surface-mode={surfaceMode}
      data-surface-span={surfaceSpan}
      aria-label={settings.title_text || 'بازارچه دست دوم'}
    >
      <div className={styles.inner}>
        <WidgetHead settings={settings} />

        {loading ? (
          <div className={styles.empty}>در حال بارگذاری…</div>
        ) : error ? (
          <div className={styles.empty}>{error}</div>
        ) : items.length === 0 ? (
          <div className={`${styles.empty} ${mStyles.emptyExtra}`}>
            <PackageOpen size={22} strokeWidth={1.8} />
            <span>هنوز آگهی تاییدشده‌ای وجود ندارد</span>
          </div>
        ) : isGrid ? (
          <div
            className={`${styles.grid} ${styles.gridKeep} ${
              overflowHalf ? mStyles.gridFloatPad : ''
            }`}
          >
            {items.map((item) => (
              <div key={item.id} className={styles.gridItem}>
                <MarketCard
                  item={item}
                  settings={settings}
                  onOpen={setSelected}
                />
              </div>
            ))}
          </div>
        ) : (
          <RecyclerStrip
            items={items}
            settings={settings}
            onOpen={setSelected}
          />
        )}
      </div>

      <ListingOfferDialog
        listing={selected}
        onClose={() => setSelected(null)}
        onSubmitted={(_offer, meta) => applyOfferPatch(meta)}
      />
    </div>
  )
})

export default SecondhandMarketWidget
