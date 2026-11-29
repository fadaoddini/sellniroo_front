'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Check,
  LayoutDashboard,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Store,
  Trash2,
  X,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import ModuleGate from '@/components/modules/ModuleGate'
import { SITE_MODULE_KEYS } from '@/config/siteModules'
import marketplaceService from '@/services/marketplaceService'
import TomanInput from '@/components/marketplace/TomanInput'
import { formatToman, formatTomanGrouped } from '@/utils/marketplaceMoney'
import styles from './MarketplaceManage.module.css'

const COLUMNS = [
  {
    id: 'pending',
    title: 'در انتظار تایید',
    className: styles.colPending,
    match: (s) => s === 'pending' || s === 'draft',
  },
  {
    id: 'approved',
    title: 'تایید / فعال',
    className: styles.colApproved,
    match: (s) => s === 'approved',
  },
  {
    id: 'rejected',
    title: 'رد شده',
    className: styles.colRejected,
    match: (s) => s === 'rejected',
  },
  {
    id: 'archive',
    title: 'آرشیو',
    className: styles.colArchive,
    match: (s) => s === 'expired' || s === 'closed',
  },
]

const emptyForm = {
  title: '',
  brand: '',
  usage_year: '',
  description: '',
  suggested_price: 0,
  allow_offers: true,
  active_days: 30,
  status: 'approved',
}

function fa(n) {
  return Number(n || 0).toLocaleString('fa-IR')
}

function ListingCard({
  item,
  dragging,
  onDragStart,
  onOpen,
  onOffers,
  onDelete,
}) {
  return (
    <article
      className={`${styles.card} ${dragging ? styles.cardDragging : ''}`}
      draggable
      onDragStart={(e) => onDragStart(e, item.id)}
      onClick={() => onOpen(item)}
    >
      <div className={styles.cardTop}>
        <div className={styles.thumb}>
          {item.cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.cover_url} alt="" />
          ) : (
            <Store size={16} />
          )}
        </div>
        <div className={styles.cardBody}>
          <h3 className={styles.cardTitle}>{item.title}</h3>
          <p className={styles.cardMeta}>
            {[item.brand, item.usage_year ? `سال ${item.usage_year}` : '']
              .filter(Boolean)
              .join(' · ') || '—'}
            {item.seller_name ? ` · ${item.seller_name}` : ''}
          </p>
          <div className={styles.cardPrice}>
            {formatToman(item.suggested_price)}
          </div>
          <div className={styles.cardFoot}>
            {item.allow_offers ? (
              <span className={`${styles.pill} ${styles.pillOffers}`}>
                {item.offers_count
                  ? `${fa(item.offers_count)} پیشنهاد`
                  : 'پیشنهاد باز'}
              </span>
            ) : (
              <span className={styles.pill}>بدون پیشنهاد</span>
            )}
            {item.highest_offer ? (
              <span className={styles.pill}>
                بالاترین {formatTomanGrouped(item.highest_offer)}
              </span>
            ) : null}
          </div>
        </div>
      </div>
      <div
        className={styles.cardActions}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {item.allow_offers ? (
          <button
            type="button"
            className={styles.iconBtn}
            title="پیشنهادها"
            onClick={() => onOffers(item)}
          >
            <Check size={13} />
          </button>
        ) : null}
        <button
          type="button"
          className={styles.iconBtn}
          title="ویرایش"
          onClick={() => onOpen(item)}
        >
          <Pencil size={13} />
        </button>
        <button
          type="button"
          className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
          title="حذف"
          onClick={() => onDelete(item.id)}
        >
          <Trash2 size={13} />
        </button>
      </div>
    </article>
  )
}

function MarketplaceManageInner() {
  const router = useRouter()
  const { isAuthenticated, loading, user, canManageEmployees } = useAuth()
  const canManage = user?.is_superuser || user?.is_staff || canManageEmployees

  const [items, setItems] = useState([])
  const [q, setQ] = useState('')
  const [loadingData, setLoadingData] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [toast, setToast] = useState(null)
  const [draggedId, setDraggedId] = useState(null)
  const [overCol, setOverCol] = useState(null)

  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [offersFor, setOffersFor] = useState(null)
  const [offers, setOffers] = useState([])
  const [offersLoading, setOffersLoading] = useState(false)

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace('/login?next=/marketplace-manage')
    }
  }, [loading, isAuthenticated, router])

  const showToast = (text, isErr = false) => {
    setToast({ text, isErr })
    window.setTimeout(() => setToast(null), 2800)
  }

  const load = useCallback(async () => {
    setLoadingData(true)
    const res = await marketplaceService.adminListings({})
    if (res.success) setItems(res.data || [])
    else showToast(res.error || 'خطا در بارگذاری', true)
    setLoadingData(false)
  }, [])

  useEffect(() => {
    if (isAuthenticated && canManage) load()
    else if (isAuthenticated) setLoadingData(false)
  }, [isAuthenticated, canManage, load])

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return items
    return items.filter((it) => {
      const hay = [
        it.title,
        it.brand,
        it.seller_name,
        it.description,
        String(it.usage_year || ''),
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(term)
    })
  }, [items, q])

  const stats = useMemo(() => {
    const by = (fn) => items.filter((i) => fn(i.status)).length
    return {
      total: items.length,
      pending: by((s) => s === 'pending' || s === 'draft'),
      approved: by((s) => s === 'approved'),
      rejected: by((s) => s === 'rejected'),
      archive: by((s) => s === 'expired' || s === 'closed'),
    }
  }, [items])

  const columnItems = (col) =>
    filtered.filter((it) => col.match(it.status))

  const moveToColumn = async (listingId, colId) => {
    const item = items.find((i) => i.id === listingId)
    if (!item) return
    const currentCol = COLUMNS.find((c) => c.match(item.status))?.id
    if (currentCol === colId) return

    setBusyId(listingId)
    let res
    if (colId === 'approved') {
      res = await marketplaceService.adminApprove(listingId)
    } else if (colId === 'rejected') {
      res = await marketplaceService.adminReject(listingId, 'رد از بورد مدیریت')
    } else if (colId === 'pending') {
      res = await marketplaceService.adminUpdate(listingId, {
        status: 'pending',
      })
    } else if (colId === 'archive') {
      res = await marketplaceService.adminUpdate(listingId, {
        status: item.status === 'approved' ? 'expired' : 'closed',
      })
    }
    setBusyId(null)
    if (!res?.success) {
      showToast(res?.error || 'جابجایی ناموفق بود', true)
      return
    }
    showToast('وضعیت به‌روز شد')
    load()
  }

  const onDragStart = (e, id) => {
    setDraggedId(id)
    e.dataTransfer.effectAllowed = 'move'
  }

  const onDrop = async (e, colId) => {
    e.preventDefault()
    setOverCol(null)
    if (!draggedId) return
    const id = draggedId
    setDraggedId(null)
    await moveToColumn(id, colId)
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm })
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
      status: item.status || 'pending',
    })
    setShowForm(true)
  }

  const saveForm = async (e) => {
    e.preventDefault()
    if (!String(form.title || '').trim()) {
      showToast('نام محصول الزامی است', true)
      return
    }
    if (!Number(form.suggested_price)) {
      showToast('قیمت پیشنهادی را وارد کنید', true)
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
      status: form.status,
    }
    setBusyId(editing?.id || 'new')
    const res = editing
      ? await marketplaceService.adminUpdate(editing.id, payload)
      : await marketplaceService.adminCreate(payload)
    setBusyId(null)
    if (!res.success) {
      showToast(res.error || 'خطا در ذخیره', true)
      return
    }
    setShowForm(false)
    showToast(editing ? 'آگهی ویرایش شد' : 'آگهی ساخته شد')
    load()
  }

  const remove = async (id) => {
    if (!window.confirm('آگهی برای همیشه حذف شود؟')) return
    setBusyId(id)
    const res = await marketplaceService.adminDelete(id)
    setBusyId(null)
    if (!res.success) showToast(res.error || 'خطا در حذف', true)
    else {
      showToast('آگهی حذف شد')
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
      showToast(res.error || 'خطا', true)
    }
  }

  if (loading || !isAuthenticated) {
    return (
      <div className={styles.page}>
        <div className={styles.loadingBox}>
          <Loader2 className={styles.spin} size={22} />
          <p>در حال بررسی دسترسی…</p>
        </div>
      </div>
    )
  }

  if (!canManage) {
    return (
      <div className={styles.page}>
        <div className={styles.denied}>
          <p>دسترسی مدیریت ندارید</p>
          <Link href="/dashboard" className={styles.btnGhost}>
            بازگشت به داشبورد
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <span className={styles.brandIcon}>
            <Store size={17} />
          </span>
          <div>
            <h1>میزکار بازارچه دست دوم</h1>
            <p>کشیدن کارت بین ستون‌ها = تغییر وضعیت</p>
          </div>
        </div>
        <div className={styles.headerActions}>
          <Link href="/dashboard" className={styles.btnGhost}>
            <LayoutDashboard size={14} />
            داشبورد
          </Link>
          <button
            type="button"
            className={styles.btnGhost}
            onClick={load}
            disabled={loadingData}
          >
            <RefreshCw
              size={14}
              className={loadingData ? styles.spin : undefined}
            />
            بروزرسانی
          </button>
          <button type="button" className={styles.btnPrimary} onClick={openCreate}>
            <Plus size={14} />
            آگهی جدید
          </button>
        </div>
      </header>

      <div className={styles.stats}>
        <span className={styles.stat}>
          کل <strong>{fa(stats.total)}</strong>
        </span>
        <span className={styles.stat}>
          انتظار <strong>{fa(stats.pending)}</strong>
        </span>
        <span className={styles.stat}>
          فعال <strong>{fa(stats.approved)}</strong>
        </span>
        <span className={styles.stat}>
          رد <strong>{fa(stats.rejected)}</strong>
        </span>
        <span className={styles.stat}>
          آرشیو <strong>{fa(stats.archive)}</strong>
        </span>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Search size={14} />
          <input
            type="search"
            placeholder="جستجو نام، برند، فروشنده…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      <p className={styles.hint}>
        کارت را بکشید روی ستون مقصد — مثلاً از «در انتظار» به «تایید / فعال»
      </p>

      {loadingData ? (
        <div className={styles.loadingBox}>
          <Loader2 className={styles.spin} size={22} />
          <p>در حال بارگذاری بورد…</p>
        </div>
      ) : (
        <div className={styles.board}>
          {COLUMNS.map((col) => {
            const list = columnItems(col)
            return (
              <section
                key={col.id}
                className={`${styles.column} ${col.className}`}
              >
                <div className={styles.columnHead}>
                  <h2 className={styles.columnTitle}>
                    <span className={styles.columnDot} aria-hidden />
                    {col.title}
                  </h2>
                  <span className={styles.columnCount}>{fa(list.length)}</span>
                </div>
                <div
                  className={`${styles.columnBody} ${
                    overCol === col.id ? styles.columnBodyDragging : ''
                  }`}
                  onDragOver={(e) => {
                    e.preventDefault()
                    setOverCol(col.id)
                  }}
                  onDragLeave={() => setOverCol(null)}
                  onDrop={(e) => onDrop(e, col.id)}
                >
                  {list.map((item) => (
                    <ListingCard
                      key={item.id}
                      item={item}
                      dragging={draggedId === item.id || busyId === item.id}
                      onDragStart={onDragStart}
                      onOpen={openEdit}
                      onOffers={openOffers}
                      onDelete={remove}
                    />
                  ))}
                  {list.length === 0 ? (
                    <div className={styles.emptyCol}>کارتی در این ستون نیست</div>
                  ) : null}
                </div>
              </section>
            )
          })}
        </div>
      )}

      {toast ? (
        <div
          className={`${styles.toast} ${toast.isErr ? styles.toastErr : ''}`}
          role="status"
        >
          {toast.text}
          <button type="button" onClick={() => setToast(null)}>
            <X size={14} />
          </button>
        </div>
      ) : null}

      {showForm ? (
        <div className={styles.modalBackdrop}>
          <form className={styles.modal} onSubmit={saveForm}>
            <header className={styles.modalHead}>
              <h3>{editing ? 'ویرایش آگهی' : 'آگهی جدید'}</h3>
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
                id="admin-listing-price"
                label="قیمت پیشنهادی"
                value={form.suggested_price}
                onChange={(n) =>
                  setForm((f) => ({ ...f, suggested_price: n }))
                }
                required
              />
              <label>
                مدت فعال (روز)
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
              <label>
                وضعیت
                <select
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                >
                  <option value="pending">در انتظار</option>
                  <option value="approved">تایید شده</option>
                  <option value="rejected">رد شده</option>
                  <option value="expired">منقضی</option>
                  <option value="closed">بسته</option>
                </select>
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
              <label className={styles.check}>
                <input
                  type="checkbox"
                  checked={!!form.allow_offers}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, allow_offers: e.target.checked }))
                  }
                />
                امکان پیشنهاد قیمت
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
                ذخیره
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
              <p className={styles.hint}>در حال بارگذاری…</p>
            ) : offers.length === 0 ? (
              <p className={styles.hint}>پیشنهادی ثبت نشده</p>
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

export default function MarketplaceManagePage() {
  return (
    <ModuleGate
      moduleKey={SITE_MODULE_KEYS.SECONDHAND_MARKET}
      notFoundWhenInactive
    >
      <MarketplaceManageInner />
    </ModuleGate>
  )
}
