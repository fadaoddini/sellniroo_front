'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  CheckCircle2,
  Clock3,
  Loader2,
  Plus,
  RefreshCw,
  Store,
  Trash2,
  X,
  XCircle,
} from 'lucide-react'
import marketplaceService from '@/services/marketplaceService'
import TomanInput from '@/components/marketplace/TomanInput'
import { formatToman } from '@/utils/marketplaceMoney'
import styles from '../styles/MarketplaceProfilePanel.module.css'

const STATUS_LABEL = {
  draft: 'پیش‌نویس',
  pending: 'در انتظار تایید',
  approved: 'فعال',
  rejected: 'رد شده',
  expired: 'منقضی',
  closed: 'بسته',
}

const emptyForm = {
  title: '',
  brand: '',
  usage_year: '',
  description: '',
  suggested_price: 0,
  allow_offers: true,
  active_days: 30,
}

export default function MarketplaceProfilePanel({ variant = 'standalone' }) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [items, setItems] = useState([])
  const [busyId, setBusyId] = useState(null)
  const [msg, setMsg] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [files, setFiles] = useState([])
  const [offersFor, setOffersFor] = useState(null)
  const [offers, setOffers] = useState([])
  const [offersLoading, setOffersLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const res = await marketplaceService.getMyListings()
    setLoading(false)
    if (!res.success) {
      setError(res.error || 'خطا در بارگذاری')
      setItems([])
      return
    }
    setItems(res.data || [])
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm })
    setFiles([])
    setShowForm(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      title: item.title || '',
      brand: item.brand || '',
      usage_year: item.usage_year ?? '',
      description: item.description || '',
      suggested_price: Number(item.suggested_price) || 0,
      allow_offers: item.allow_offers !== false,
      active_days: item.active_days || 30,
    })
    setFiles([])
    setShowForm(true)
  }

  const save = async (e) => {
    e.preventDefault()
    setMsg(null)
    if (!String(form.title || '').trim()) {
      setError('نام محصول الزامی است')
      return
    }
    if (!Number(form.suggested_price)) {
      setError('قیمت پیشنهادی را وارد کنید')
      return
    }
    const payload = {
      title: form.title,
      brand: form.brand,
      usage_year: form.usage_year === '' ? null : Number(form.usage_year),
      description: form.description,
      suggested_price: Number(form.suggested_price) || 0,
      allow_offers: !!form.allow_offers,
      active_days: Number(form.active_days) || 30,
    }
    setBusyId(editing?.id || 'new')
    const res = editing
      ? await marketplaceService.updateListing(editing.id, payload)
      : await marketplaceService.createListing(payload)
    if (!res.success) {
      setBusyId(null)
      setError(res.error || 'خطا در ذخیره')
      return
    }
    const listingId = res.data?.id || editing?.id
    if (listingId && files.length) {
      await marketplaceService.uploadImages(listingId, files)
    }
    setBusyId(null)
    setShowForm(false)
    setMsg(
      editing
        ? 'آگهی به‌روزرسانی شد (در صورت تایید قبلی، دوباره منتظر تایید می‌ماند)'
        : 'آگهی ثبت شد و منتظر تایید مدیر است',
    )
    load()
  }

  const closeListing = async (id) => {
    if (!window.confirm('آگهی بسته شود؟')) return
    setBusyId(id)
    const del = await marketplaceService.closeListing(id)
    setBusyId(null)
    if (!del.success) setError(del.error)
    else {
      setMsg('آگهی بسته شد')
      load()
    }
  }

  const openOffers = async (item) => {
    setOffersFor(item)
    setOffersLoading(true)
    const res = await marketplaceService.getOffers(item.id, { sort: 'highest' })
    setOffersLoading(false)
    if (res.success) setOffers(res.data || [])
    else {
      setOffers([])
      setError(res.error)
    }
  }

  if (loading) {
    return (
      <div className={styles.wrap} role="status">
        <Loader2 className={styles.spinner} size={26} />
        <p>در حال بارگذاری آگهی‌های شما…</p>
      </div>
    )
  }

  return (
    <div
      className={`${styles.panel} ${
        variant === 'standalone' ? styles.panelStandalone : ''
      }`}
    >
      <div className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.eyebrow}>بازارچه دست دوم</p>
          <h2 className={styles.title}>
            <Store size={18} strokeWidth={2.1} />
            آگهی‌های من
          </h2>
          <p className={styles.sub}>
            ثبت محصول، پیگیری تایید مدیر و مشاهده پیشنهادهای قیمت
          </p>
        </div>
        <div className={styles.headActions}>
          <button type="button" className={styles.btnGhost} onClick={load}>
            <RefreshCw size={13} />
            بروزرسانی
          </button>
          <button type="button" className={styles.btnPrimary} onClick={openCreate}>
            <Plus size={14} />
            آگهی جدید
          </button>
        </div>
      </div>

      {msg ? <p className={styles.ok}>{msg}</p> : null}
      {error ? <p className={styles.error}>{error}</p> : null}

      {items.length === 0 ? (
        <div className={styles.empty}>
          هنوز آگهی ثبت نکرده‌اید.
          <button type="button" className={styles.btnPrimary} onClick={openCreate}>
            <Plus size={14} /> اولین آگهی
          </button>
        </div>
      ) : (
        <div className={styles.list}>
          {items.map((item) => (
            <article key={item.id} className={styles.card}>
              <div className={styles.cover}>
                {item.cover_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.cover_url} alt="" />
                ) : (
                  <Store size={22} />
                )}
              </div>
              <div className={styles.body}>
                <div className={styles.row}>
                  <h3>{item.title}</h3>
                  <span className={styles.badge}>
                    {STATUS_LABEL[item.status] || item.status}
                  </span>
                </div>
                <p className={styles.meta}>
                  {[item.brand, item.usage_year ? `سال ${item.usage_year}` : '']
                    .filter(Boolean)
                    .join(' · ') || '—'}
                </p>
                <p className={styles.price}>{formatToman(item.suggested_price)}</p>
                {item.status === 'rejected' && item.rejection_reason ? (
                  <p className={styles.reject}>
                    <XCircle size={13} /> {item.rejection_reason}
                  </p>
                ) : null}
                {item.status === 'pending' ? (
                  <p className={styles.wait}>
                    <Clock3 size={13} /> منتظر تایید مدیر
                  </p>
                ) : null}
                {item.allow_offers ? (
                  <p className={styles.meta}>
                    {item.offers_count
                      ? `${item.offers_count} پیشنهاد`
                      : 'آماده دریافت پیشنهاد'}
                    {item.highest_offer
                      ? ` · بالاترین ${formatToman(item.highest_offer)}`
                      : ''}
                  </p>
                ) : null}
                <div className={styles.actions}>
                  {item.allow_offers ? (
                    <button
                      type="button"
                      className={styles.btnGhost}
                      onClick={() => openOffers(item)}
                    >
                      پیشنهادها
                    </button>
                  ) : null}
                  {item.status !== 'closed' && item.status !== 'expired' ? (
                    <button
                      type="button"
                      className={styles.btnGhost}
                      onClick={() => openEdit(item)}
                    >
                      ویرایش
                    </button>
                  ) : null}
                  {item.status !== 'closed' ? (
                    <button
                      type="button"
                      className={styles.btnGhost}
                      disabled={busyId === item.id}
                      onClick={() => closeListing(item.id)}
                    >
                      <Trash2 size={13} /> بستن
                    </button>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {showForm ? (
        <div className={styles.modalBackdrop}>
          <form className={styles.modal} onSubmit={save}>
            <header className={styles.modalHead}>
              <h3>{editing ? 'ویرایش آگهی' : 'ثبت آگهی جدید'}</h3>
              <button type="button" onClick={() => setShowForm(false)}>
                <X size={16} />
              </button>
            </header>
            <div className={styles.formGrid}>
              <label>
                نام محصول
                <input
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  required
                />
              </label>
              <label>
                برند
                <input
                  value={form.brand}
                  onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
                />
              </label>
              <label>
                سال کارکرد
                <input
                  type="number"
                  value={form.usage_year}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, usage_year: e.target.value }))
                  }
                />
              </label>
              <TomanInput
                id="profile-listing-price"
                label="قیمت پیشنهادی"
                value={form.suggested_price}
                onChange={(n) =>
                  setForm((f) => ({ ...f, suggested_price: n }))
                }
                required
              />
              <label>
                مدت فعال بودن (روز)
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={form.active_days}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, active_days: e.target.value }))
                  }
                />
              </label>
              <label className={styles.full}>
                توضیحات
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                />
              </label>
              <label className={styles.full}>
                تصاویر
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setFiles(Array.from(e.target.files || []))}
                />
              </label>
              <label className={styles.check}>
                <input
                  type="checkbox"
                  checked={!!form.allow_offers}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, allow_offers: e.target.checked }))
                  }
                />
                دیگران بتوانند پیشنهاد قیمت بدهند
              </label>
            </div>
            <footer className={styles.modalFoot}>
              <button
                type="button"
                className={styles.btnGhost}
                onClick={() => setShowForm(false)}
              >
                انصراف
              </button>
              <button
                type="submit"
                className={styles.btnPrimary}
                disabled={!!busyId}
              >
                <CheckCircle2 size={14} />
                ارسال
              </button>
            </footer>
          </form>
        </div>
      ) : null}

      {offersFor ? (
        <div className={styles.modalBackdrop}>
          <div className={styles.modal}>
            <header className={styles.modalHead}>
              <h3>پیشنهادها — {offersFor.title}</h3>
              <button type="button" onClick={() => setOffersFor(null)}>
                <X size={16} />
              </button>
            </header>
            {offersLoading ? (
              <p className={styles.meta}>در حال بارگذاری…</p>
            ) : offers.length === 0 ? (
              <p className={styles.meta}>هنوز پیشنهادی نیست</p>
            ) : (
              <ul className={styles.offerList}>
                {offers.map((o) => (
                  <li key={o.id}>
                    <strong>{formatToman(o.amount)}</strong>
                    <span>{o.bidder_name || 'کاربر'}</span>
                    <em>{o.message || '—'}</em>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
