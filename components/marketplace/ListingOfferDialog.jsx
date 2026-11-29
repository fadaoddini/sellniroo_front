'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  BadgeCheck,
  HandCoins,
  Loader2,
  Lock,
  MessageSquare,
  Store,
  Tag,
  TrendingUp,
  X,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import marketplaceService from '@/services/marketplaceService'
import { formatToman } from '@/utils/marketplaceMoney'
import TomanInput from './TomanInput'
import styles from './ListingOfferDialog.module.css'

export default function ListingOfferDialog({ listing, onClose, onSubmitted }) {
  const { isAuthenticated, loading: authLoading } = useAuth()
  const pathname = usePathname()
  const [amount, setAmount] = useState(0)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [liveHighest, setLiveHighest] = useState(0)
  const [liveCount, setLiveCount] = useState(0)
  const [isTopBid, setIsTopBid] = useState(false)

  useEffect(() => {
    if (!listing) return
    const base = Number(listing.suggested_price) || 0
    setAmount(base > 0 ? Math.round(base * 0.95) : 0)
    setMessage('')
    setError('')
    setOk('')
    setIsTopBid(false)
    setLiveHighest(Number(listing.highest_offer) || 0)
    setLiveCount(Number(listing.offers_count) || 0)
  }, [listing])

  // همگام با آپدیت بیرونی (کارت ویجت)
  useEffect(() => {
    if (!listing) return
    setLiveHighest(Number(listing.highest_offer) || 0)
    setLiveCount(Number(listing.offers_count) || 0)
  }, [listing?.highest_offer, listing?.offers_count, listing])

  if (!listing) return null

  const cover =
    listing.cover_url ||
    listing.cover ||
    listing.images?.[0]?.url ||
    listing.images?.[0]?.image ||
    ''
  const canOffer = listing.allow_offers !== false
  const loginNext = `${pathname || '/'}?offer=${listing.id}`
  const metaBits = [
    listing.brand,
    listing.usage_year ? `سال ${listing.usage_year}` : '',
  ]
    .filter(Boolean)
    .join(' · ')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setOk('')
    if (!isAuthenticated) {
      setError('برای ثبت پیشنهاد وارد حساب شوید')
      return
    }
    if (!canOffer) {
      setError('این آگهی پیشنهاد قیمت نمی‌پذیرد')
      return
    }
    if (!amount || amount < 1) {
      setError('مبلغ پیشنهاد را وارد کنید')
      return
    }
    setBusy(true)
    const res = await marketplaceService.submitOffer(listing.id, {
      amount,
      message: message.trim(),
    })
    setBusy(false)
    if (!res.success) {
      setError(res.error || 'ثبت پیشنهاد ناموفق بود')
      return
    }

    const offerAmount = Number(res.data?.amount ?? amount) || 0
    const created = res.message === 'پیشنهاد ثبت شد'
    const nextHighest = Math.max(liveHighest, offerAmount)
    const nextCount = created ? liveCount + 1 : liveCount
    setLiveHighest(nextHighest)
    setLiveCount(nextCount)
    setIsTopBid(offerAmount >= nextHighest && offerAmount > 0)
    setOk(res.message || 'پیشنهاد شما ثبت شد')

    onSubmitted?.(res.data, {
      listingId: listing.id,
      amount: offerAmount,
      created,
      highest_offer: nextHighest,
      offers_count: nextCount,
      message: res.message,
    })
  }

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.()
      }}
    >
      <div className={styles.sheet}>
        <header className={styles.head}>
          <div className={styles.headTitle}>
            <HandCoins size={18} strokeWidth={2.15} />
            <h3>ثبت پیشنهاد قیمت</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="بستن">
            <X size={16} strokeWidth={2.2} />
          </button>
        </header>

        <div className={styles.hero}>
          <div className={styles.cover}>
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover} alt="" />
            ) : (
              <Store size={22} strokeWidth={1.8} />
            )}
          </div>
          <div className={styles.meta}>
            <h4>{listing.title}</h4>
            {metaBits ? <p>{metaBits}</p> : null}
            <div className={styles.askRow}>
              <Tag size={13} strokeWidth={2.2} />
              <strong>{formatToman(listing.suggested_price)}</strong>
            </div>
          </div>
        </div>

        {listing.description ? (
          <p className={styles.desc}>{listing.description}</p>
        ) : null}

        <div className={styles.stats}>
          <div className={styles.stat}>
            <TrendingUp size={14} strokeWidth={2.2} />
            <div>
              <span>بالاترین پیشنهاد</span>
              <strong>
                {liveHighest ? formatToman(liveHighest) : 'هنوز نیست'}
              </strong>
            </div>
          </div>
          <div className={styles.stat}>
            <HandCoins size={14} strokeWidth={2.2} />
            <div>
              <span>تعداد پیشنهاد</span>
              <strong>
                {liveCount
                  ? `${liveCount.toLocaleString('fa-IR')} نفر`
                  : '۰'}
              </strong>
            </div>
          </div>
        </div>

        {isTopBid ? (
          <p className={styles.topBid}>
            <BadgeCheck size={14} strokeWidth={2.2} />
            پیشنهاد شما الان بالاترین است
          </p>
        ) : null}

        {!canOffer ? (
          <p className={styles.note}>
            <Lock size={14} /> فروشنده پیشنهاد قیمت نگذاشته است.
          </p>
        ) : authLoading ? (
          <div className={styles.center}>
            <Loader2 className={styles.spin} size={18} />
          </div>
        ) : !isAuthenticated ? (
          <div className={styles.loginBox}>
            <p>
              <Lock size={14} /> برای ثبت پیشنهاد وارد شوید
            </p>
            <Link
              href={`/login?next=${encodeURIComponent(loginNext)}`}
              className={styles.loginBtn}
            >
              ورود / ثبت‌نام
            </Link>
          </div>
        ) : (
          <form className={styles.form} onSubmit={submit}>
            <TomanInput
              id={`offer-amount-${listing.id}`}
              label="مبلغ پیشنهاد شما"
              value={amount}
              onChange={setAmount}
              required
            />
            <label className={styles.msg}>
              <span className={styles.msgLabel}>
                <MessageSquare size={12} strokeWidth={2.2} />
                پیام (اختیاری)
              </span>
              <input
                type="text"
                maxLength={400}
                value={message}
                placeholder="مثلاً آماده‌ام حضوری ببینم"
                onChange={(e) => setMessage(e.target.value)}
              />
            </label>
            {error ? <p className={styles.err}>{error}</p> : null}
            {ok ? (
              <p className={styles.ok}>
                <BadgeCheck size={14} /> {ok}
              </p>
            ) : null}
            <button type="submit" className={styles.submit} disabled={busy}>
              {busy ? (
                <>
                  <Loader2 className={styles.spin} size={15} /> ارسال…
                </>
              ) : (
                <>
                  <HandCoins size={15} strokeWidth={2.2} />
                  ثبت پیشنهاد
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
