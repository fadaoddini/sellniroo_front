'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import axios from 'axios'
import {
  Building2,
  Check,
  FolderPlus,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Tags,
  Trash2,
  Wrench,
  X,
} from 'lucide-react'
import Config from '@/config/config'
import styles from './FestivalManagePanel.module.css'

const EMPTY_PROVIDER = {
  category: '',
  company_name: '',
  description: '',
  phone: '',
  email: '',
  website: '',
  address: '',
  contact_info: '',
  sort_order: 0,
  is_active: true,
}

function formatApiError(ex, fallback) {
  const data = ex?.response?.data
  if (!data) return ex?.message || fallback
  if (typeof data === 'string') return data
  if (data.detail) return data.detail
  if (data.message) return data.message
  if (typeof data === 'object') {
    const parts = Object.entries(data).flatMap(([k, v]) => {
      if (Array.isArray(v)) return v.map((x) => `${k}: ${x}`)
      if (typeof v === 'string') return [`${k}: ${v}`]
      return []
    })
    if (parts.length) return parts.join(' — ')
  }
  return fallback
}

function CategoryDialog({
  open,
  mode = 'create',
  initial,
  busy,
  error,
  themeStyle,
  onClose,
  onSubmit,
}) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    if (!open) return
    setName(initial?.name || '')
    setDescription(initial?.description || '')
  }, [open, initial])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, busy, onClose])

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div
      className={styles.dialogBackdrop}
      style={themeStyle}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose()
      }}
    >
      <div className={styles.dialog} role="dialog" aria-modal="true">
        <header className={styles.dialogHead}>
          <div className={styles.dialogTitle}>
            <span className={styles.dialogIcon}>
              <Tags size={16} />
            </span>
            <div>
              <h3>{mode === 'edit' ? 'ویرایش دسته' : 'دسته جدید'}</h3>
              <p>مثلاً طراحی سازه یا اجاره تجهیزات</p>
            </div>
          </div>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onClose}
            disabled={busy}
            aria-label="بستن"
          >
            <X size={16} />
          </button>
        </header>
        <form
          className={styles.dialogBody}
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit({ name: name.trim(), description: description.trim() })
          }}
        >
          <label className={styles.field}>
            <span>نام دسته *</span>
            <input
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={busy}
              placeholder="طراحی و اجرای سازه نمایشگاهی"
            />
          </label>
          <label className={styles.field}>
            <span>توضیح</span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={busy}
            />
          </label>
          {error ? (
            <div className={styles.dialogError} role="alert">
              {error}
            </div>
          ) : null}
          <footer className={styles.dialogFoot}>
            <button type="button" className={styles.btnGhost} onClick={onClose} disabled={busy}>
              انصراف
            </button>
            <button type="submit" className={styles.btnPrimary} disabled={busy}>
              {busy ? (
                <>
                  <Loader2 size={14} className={styles.spin} />
                  ذخیره…
                </>
              ) : (
                <>
                  <Check size={14} />
                  {mode === 'edit' ? 'ذخیره' : 'افزودن دسته'}
                </>
              )}
            </button>
          </footer>
        </form>
      </div>
    </div>,
    document.body,
  )
}

function ProviderDialog({
  open,
  mode = 'create',
  initial = EMPTY_PROVIDER,
  categories = [],
  busy,
  error,
  themeStyle,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(EMPTY_PROVIDER)
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState(null)

  useEffect(() => {
    if (!open) return
    setForm({
      category: initial.category || categories[0]?.id || '',
      company_name: initial.company_name || '',
      description: initial.description || '',
      phone: initial.phone || '',
      email: initial.email || '',
      website: initial.website || '',
      address: initial.address || '',
      contact_info: initial.contact_info || '',
      sort_order: Number(initial.sort_order) || 0,
      is_active: initial.is_active !== false,
      logo_url: initial.logo_url || null,
    })
    setLogoFile(null)
    setLogoPreview(null)
  }, [open, initial, categories])

  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview)
    }
  }, [logoPreview])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, busy, onClose])

  if (!open || typeof document === 'undefined') return null

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const activeCats = categories.filter((c) => c.is_active !== false)

  return createPortal(
    <div
      className={styles.dialogBackdrop}
      style={themeStyle}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose()
      }}
    >
      <div className={`${styles.dialog} ${styles.dialogWide}`} role="dialog" aria-modal="true">
        <header className={styles.dialogHead}>
          <div className={styles.dialogTitle}>
            <span className={styles.dialogIcon}>
              <Wrench size={16} />
            </span>
            <div>
              <h3>{mode === 'edit' ? 'ویرایش خدمات‌دهنده' : 'خدمات‌دهنده جدید'}</h3>
              <p>شرکت را به یک دسته خدمات وصل کنید</p>
            </div>
          </div>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onClose}
            disabled={busy}
            aria-label="بستن"
          >
            <X size={16} />
          </button>
        </header>
        <form
          className={styles.dialogBody}
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit({ ...form, logoFile })
          }}
        >
          <label className={styles.field}>
            <span>دسته خدمات *</span>
            <select
              required
              value={form.category || ''}
              onChange={(e) => setField('category', Number(e.target.value) || '')}
              disabled={busy || !activeCats.length}
            >
              {!activeCats.length ? <option value="">ابتدا دسته بسازید</option> : null}
              {activeCats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <div className={styles.sponsorEditLayout}>
            <label className={styles.logoDropBig}>
              {(logoPreview || form.logo_url) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoPreview || form.logo_url} alt="" />
              ) : (
                <span className={styles.logoDropEmpty}>
                  <ImagePlus size={20} />
                  لوگو
                </span>
              )}
              <input
                type="file"
                accept="image/*"
                disabled={busy}
                onChange={(e) => {
                  const file = e.target.files?.[0] || null
                  if (logoPreview) URL.revokeObjectURL(logoPreview)
                  setLogoFile(file)
                  setLogoPreview(file ? URL.createObjectURL(file) : null)
                }}
              />
            </label>
            <div className={styles.sponsorEditFields}>
              <label className={styles.field}>
                <span>نام شرکت *</span>
                <input
                  required
                  value={form.company_name}
                  onChange={(e) => setField('company_name', e.target.value)}
                  disabled={busy}
                />
              </label>
              <label className={styles.field}>
                <span>توضیح خدمات</span>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                  disabled={busy}
                  placeholder="خلاصه خدمات قابل ارائه"
                />
              </label>
            </div>
          </div>

          <div className={styles.fieldRow2}>
            <label className={styles.field}>
              <span>تلفن</span>
              <input
                value={form.phone}
                onChange={(e) => setField('phone', e.target.value)}
                disabled={busy}
                dir="ltr"
              />
            </label>
            <label className={styles.field}>
              <span>ایمیل</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                disabled={busy}
                dir="ltr"
              />
            </label>
          </div>
          <div className={styles.fieldRow2}>
            <label className={styles.field}>
              <span>وب‌سایت</span>
              <input
                value={form.website}
                onChange={(e) => setField('website', e.target.value)}
                disabled={busy}
                dir="ltr"
                placeholder="https://"
              />
            </label>
            <label className={styles.field}>
              <span>آدرس</span>
              <input
                value={form.address}
                onChange={(e) => setField('address', e.target.value)}
                disabled={busy}
              />
            </label>
          </div>
          <label className={styles.field}>
            <span>سایر اطلاعات تماس</span>
            <input
              value={form.contact_info}
              onChange={(e) => setField('contact_info', e.target.value)}
              disabled={busy}
            />
          </label>
          <label className={styles.checkRow}>
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setField('is_active', e.target.checked)}
              disabled={busy}
            />
            <span>فعال</span>
          </label>

          {error ? (
            <div className={styles.dialogError} role="alert">
              {error}
            </div>
          ) : null}

          <footer className={styles.dialogFoot}>
            <button type="button" className={styles.btnGhost} onClick={onClose} disabled={busy}>
              انصراف
            </button>
            <button
              type="submit"
              className={styles.btnPrimary}
              disabled={busy || !activeCats.length}
            >
              {busy ? (
                <>
                  <Loader2 size={14} className={styles.spin} />
                  ذخیره…
                </>
              ) : (
                <>
                  <Check size={14} />
                  {mode === 'edit' ? 'ذخیره' : 'افزودن شرکت'}
                </>
              )}
            </button>
          </footer>
        </form>
      </div>
    </div>,
    document.body,
  )
}

/**
 * تب مدیریت شرکت‌های خدمات‌دهنده با دسته‌بندی
 */
export default function FestivalServiceProvidersPanel({
  canMutate = false,
  getAuthHeaders,
  themeStyle,
  onMessage,
  onError,
}) {
  const [categories, setCategories] = useState([])
  const [providers, setProviders] = useState([])
  const [filterCat, setFilterCat] = useState('all')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const [catOpen, setCatOpen] = useState(false)
  const [catMode, setCatMode] = useState('create')
  const [catInitial, setCatInitial] = useState(null)
  const [catError, setCatError] = useState('')

  const [provOpen, setProvOpen] = useState(false)
  const [provMode, setProvMode] = useState('create')
  const [provInitial, setProvInitial] = useState(EMPTY_PROVIDER)
  const [provEditingId, setProvEditingId] = useState(null)
  const [provError, setProvError] = useState('')

  const [deleteCat, setDeleteCat] = useState(null)
  const [deleteProv, setDeleteProv] = useState(null)
  const [deleteError, setDeleteError] = useState('')

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const headers = getAuthHeaders()
      const [catRes, provRes] = await Promise.all([
        axios.get(Config.endpoints.festival.serviceCategories(), { headers }),
        axios.get(Config.endpoints.festival.serviceProviders(), { headers }),
      ])
      setCategories(Array.isArray(catRes.data) ? catRes.data : [])
      setProviders(Array.isArray(provRes.data) ? provRes.data : [])
    } catch (e) {
      onError?.(formatApiError(e, 'خواندن خدمات‌دهندگان ناموفق بود'))
    } finally {
      setLoading(false)
    }
  }, [getAuthHeaders, onError])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  const filtered = useMemo(() => {
    if (filterCat === 'all') return providers
    return providers.filter((p) => String(p.category) === String(filterCat))
  }, [providers, filterCat])

  const grouped = useMemo(() => {
    const map = new Map()
    categories.forEach((c) => {
      map.set(c.id, { category: c, items: [] })
    })
    filtered.forEach((p) => {
      const bucket = map.get(p.category)
      if (bucket) bucket.items.push(p)
      else {
        map.set(p.category, {
          category: {
            id: p.category,
            name: p.category_name || 'بدون دسته',
          },
          items: [p],
        })
      }
    })
    return [...map.values()].filter((g) => g.items.length || filterCat === 'all')
  }, [categories, filtered, filterCat])

  const submitCategory = async ({ name, description }) => {
    if (!canMutate || !name) return
    setBusy(true)
    setCatError('')
    try {
      const headers = getAuthHeaders()
      const payload = { name, description, is_active: true }
      if (catMode === 'edit' && catInitial?.id) {
        await axios.put(
          Config.endpoints.festival.serviceCategory(catInitial.id),
          payload,
          { headers },
        )
        onMessage?.('دسته به‌روزرسانی شد')
      } else {
        await axios.post(Config.endpoints.festival.serviceCategories(), payload, {
          headers,
        })
        onMessage?.('دسته افزوده شد')
      }
      setCatOpen(false)
      await loadAll()
    } catch (e) {
      setCatError(formatApiError(e, 'ذخیره دسته ناموفق بود'))
    } finally {
      setBusy(false)
    }
  }

  const submitProvider = async (data) => {
    if (!canMutate) return
    setBusy(true)
    setProvError('')
    try {
      const fd = new FormData()
      fd.append('category', String(data.category))
      fd.append('company_name', (data.company_name || '').trim())
      fd.append('description', data.description || '')
      fd.append('phone', data.phone || '')
      fd.append('email', data.email || '')
      if (data.website) fd.append('website', data.website)
      fd.append('address', data.address || '')
      fd.append('contact_info', data.contact_info || '')
      fd.append('sort_order', String(Number(data.sort_order) || 0))
      fd.append('is_active', data.is_active ? 'true' : 'false')
      if (data.logoFile) fd.append('logo', data.logoFile)

      const headers = {
        ...getAuthHeaders(),
        'Content-Type': 'multipart/form-data',
      }
      if (provMode === 'edit' && provEditingId) {
        await axios.put(
          Config.endpoints.festival.serviceProvider(provEditingId),
          fd,
          { headers },
        )
        onMessage?.('خدمات‌دهنده به‌روزرسانی شد')
      } else {
        await axios.post(Config.endpoints.festival.serviceProviders(), fd, {
          headers,
        })
        onMessage?.('خدمات‌دهنده افزوده شد')
      }
      setProvOpen(false)
      await loadAll()
    } catch (e) {
      setProvError(formatApiError(e, 'ذخیره خدمات‌دهنده ناموفق بود'))
    } finally {
      setBusy(false)
    }
  }

  const confirmDeleteCat = async () => {
    if (!deleteCat?.id || !canMutate) return
    setBusy(true)
    setDeleteError('')
    try {
      await axios.delete(Config.endpoints.festival.serviceCategory(deleteCat.id), {
        headers: getAuthHeaders(),
      })
      onMessage?.(`دسته «${deleteCat.name}» حذف شد`)
      setDeleteCat(null)
      if (String(filterCat) === String(deleteCat.id)) setFilterCat('all')
      await loadAll()
    } catch (e) {
      setDeleteError(formatApiError(e, 'حذف دسته ناموفق بود'))
    } finally {
      setBusy(false)
    }
  }

  const confirmDeleteProv = async () => {
    if (!deleteProv?.id || !canMutate) return
    setBusy(true)
    setDeleteError('')
    try {
      await axios.delete(
        Config.endpoints.festival.serviceProvider(deleteProv.id),
        { headers: getAuthHeaders() },
      )
      onMessage?.(`«${deleteProv.company_name}» حذف شد`)
      setDeleteProv(null)
      await loadAll()
    } catch (e) {
      setDeleteError(formatApiError(e, 'حذف خدمات‌دهنده ناموفق بود'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={styles.sponsorsPane}>
      <div className={styles.listHead}>
        <h3>شرکت‌های خدمات‌دهنده</h3>
        <span>{providers.length}</span>
      </div>
      <p className={styles.sponsorsHint}>
        شرکت‌ها را در دسته‌هایی مثل طراحی/اجرای سازه یا اجاره تجهیزات ثبت کنید.
      </p>

      <div className={styles.svcToolbar}>
        <div className={styles.catChips} role="tablist" aria-label="فیلتر دسته">
          <button
            type="button"
            className={filterCat === 'all' ? styles.catChipOn : styles.catChip}
            onClick={() => setFilterCat('all')}
          >
            همه
            <em>{providers.length}</em>
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              className={String(filterCat) === String(c.id) ? styles.catChipOn : styles.catChip}
              onClick={() => setFilterCat(c.id)}
              title={c.description || c.name}
            >
              {c.name}
              <em>{c.providers_count ?? 0}</em>
            </button>
          ))}
        </div>
        {canMutate ? (
          <div className={styles.svcActions}>
            <button
              type="button"
              className={styles.btnSoftTiny}
              onClick={() => {
                setCatMode('create')
                setCatInitial(null)
                setCatError('')
                setCatOpen(true)
              }}
            >
              <FolderPlus size={12} />
              دسته جدید
            </button>
            <button
              type="button"
              className={styles.btnPrimary}
              onClick={() => {
                setProvMode('create')
                setProvInitial({
                  ...EMPTY_PROVIDER,
                  category: filterCat !== 'all' ? filterCat : categories[0]?.id || '',
                })
                setProvEditingId(null)
                setProvError('')
                setProvOpen(true)
              }}
              disabled={!categories.length}
            >
              <Plus size={14} />
              شرکت جدید
            </button>
          </div>
        ) : null}
      </div>

      {canMutate && categories.length ? (
        <div className={styles.catManageRow}>
          {categories.map((c) => (
            <div key={`m-${c.id}`} className={styles.catManageChip}>
              <span>{c.name}</span>
              <button
                type="button"
                className={styles.iconBtn}
                aria-label="ویرایش دسته"
                onClick={() => {
                  setCatMode('edit')
                  setCatInitial(c)
                  setCatError('')
                  setCatOpen(true)
                }}
              >
                <Pencil size={12} />
              </button>
              <button
                type="button"
                className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                aria-label="حذف دسته"
                onClick={() => {
                  setDeleteError('')
                  setDeleteCat(c)
                }}
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {loading ? (
        <div className={styles.listEmpty}>
          <Loader2 size={18} className={styles.spin} />
          در حال بارگذاری…
        </div>
      ) : null}

      {!loading && !categories.length ? (
        <div className={styles.listEmpty}>
          <Tags size={20} />
          <p>هنوز دسته‌ای تعریف نشده</p>
          {canMutate ? (
            <button
              type="button"
              className={styles.btnPrimary}
              onClick={() => {
                setCatMode('create')
                setCatInitial(null)
                setCatError('')
                setCatOpen(true)
              }}
            >
              <FolderPlus size={14} />
              ساخت اولین دسته
            </button>
          ) : null}
        </div>
      ) : null}

      {!loading && categories.length && !providers.length ? (
        <div className={styles.listEmpty}>
          <Wrench size={20} />
          <p>هنوز شرکت خدمات‌دهنده‌ای ثبت نشده</p>
          {canMutate ? (
            <button
              type="button"
              className={styles.btnPrimary}
              onClick={() => {
                setProvMode('create')
                setProvInitial({
                  ...EMPTY_PROVIDER,
                  category: categories[0]?.id || '',
                })
                setProvEditingId(null)
                setProvError('')
                setProvOpen(true)
              }}
            >
              <Plus size={14} />
              افزودن شرکت
            </button>
          ) : null}
        </div>
      ) : null}

      <div className={styles.svcGroups}>
        {grouped.map(({ category, items }) => {
          if (filterCat !== 'all' && !items.length) return null
          if (filterCat === 'all' && !items.length) return null
          return (
            <section key={category.id} className={styles.svcGroup}>
              <header className={styles.svcGroupHead}>
                <h4>
                  <Tags size={13} />
                  {category.name}
                </h4>
                <span>{items.length} شرکت</span>
              </header>
              {category.description ? (
                <p className={styles.svcGroupDesc}>{category.description}</p>
              ) : null}
              <div className={styles.sponsorCatalogGrid}>
                {items.map((p) => (
                  <article
                    key={p.id}
                    className={`${styles.sponsorCatalogCard} ${!p.is_active ? styles.sponsorCatalogCardOff : ''}`}
                  >
                    <div className={styles.sponsorCatalogLogo}>
                      {p.logo_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.logo_url} alt={p.company_name} />
                      ) : (
                        <Building2 size={22} />
                      )}
                    </div>
                    <div className={styles.sponsorCatalogBody}>
                      <strong>{p.company_name}</strong>
                      {p.description ? <p>{p.description}</p> : null}
                      <small>
                        {[p.phone, p.email, p.website].filter(Boolean).join(' · ') ||
                          'بدون تماس'}
                        {!p.is_active ? ' · غیرفعال' : ''}
                      </small>
                    </div>
                    {canMutate ? (
                      <div className={styles.festItemActions}>
                        <button
                          type="button"
                          className={styles.iconBtn}
                          aria-label="ویرایش"
                          onClick={() => {
                            setProvMode('edit')
                            setProvInitial(p)
                            setProvEditingId(p.id)
                            setProvError('')
                            setProvOpen(true)
                          }}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                          aria-label="حذف"
                          onClick={() => {
                            setDeleteError('')
                            setDeleteProv(p)
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            </section>
          )
        })}
      </div>

      <CategoryDialog
        open={catOpen}
        mode={catMode}
        initial={catInitial}
        busy={busy}
        error={catError}
        themeStyle={themeStyle}
        onClose={() => !busy && setCatOpen(false)}
        onSubmit={submitCategory}
      />

      <ProviderDialog
        open={provOpen}
        mode={provMode}
        initial={provInitial}
        categories={categories}
        busy={busy}
        error={provError}
        themeStyle={themeStyle}
        onClose={() => !busy && setProvOpen(false)}
        onSubmit={submitProvider}
      />

      {deleteCat && typeof document !== 'undefined'
        ? createPortal(
            <div
              className={styles.dialogBackdrop}
              style={themeStyle}
              role="presentation"
              onClick={(e) => {
                if (e.target === e.currentTarget && !busy) setDeleteCat(null)
              }}
            >
              <div className={`${styles.dialog} ${styles.dialogDanger}`} role="dialog">
                <header className={styles.dialogHead}>
                  <div className={styles.dialogTitle}>
                    <span className={`${styles.dialogIcon} ${styles.dialogIconDanger}`}>
                      <Trash2 size={16} />
                    </span>
                    <div>
                      <h3>حذف دسته</h3>
                      <p>فقط دسته‌های بدون شرکت قابل حذف‌اند.</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.iconBtn}
                    onClick={() => !busy && setDeleteCat(null)}
                    disabled={busy}
                  >
                    <X size={16} />
                  </button>
                </header>
                <div className={styles.dialogBody}>
                  <p className={styles.confirmText}>
                    حذف «<strong>{deleteCat.name}</strong>»؟
                  </p>
                  {deleteError ? (
                    <div className={styles.dialogError} role="alert">
                      {deleteError}
                    </div>
                  ) : null}
                  <footer className={styles.dialogFoot}>
                    <button
                      type="button"
                      className={styles.btnGhost}
                      onClick={() => setDeleteCat(null)}
                      disabled={busy}
                    >
                      انصراف
                    </button>
                    <button
                      type="button"
                      className={styles.btnDanger}
                      onClick={confirmDeleteCat}
                      disabled={busy}
                    >
                      {busy ? <Loader2 size={14} className={styles.spin} /> : <Trash2 size={14} />}
                      حذف
                    </button>
                  </footer>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}

      {deleteProv && typeof document !== 'undefined'
        ? createPortal(
            <div
              className={styles.dialogBackdrop}
              style={themeStyle}
              role="presentation"
              onClick={(e) => {
                if (e.target === e.currentTarget && !busy) setDeleteProv(null)
              }}
            >
              <div className={`${styles.dialog} ${styles.dialogDanger}`} role="dialog">
                <header className={styles.dialogHead}>
                  <div className={styles.dialogTitle}>
                    <span className={`${styles.dialogIcon} ${styles.dialogIconDanger}`}>
                      <Trash2 size={16} />
                    </span>
                    <div>
                      <h3>حذف خدمات‌دهنده</h3>
                      <p>این عمل قابل بازگشت نیست.</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.iconBtn}
                    onClick={() => !busy && setDeleteProv(null)}
                    disabled={busy}
                  >
                    <X size={16} />
                  </button>
                </header>
                <div className={styles.dialogBody}>
                  <p className={styles.confirmText}>
                    حذف «<strong>{deleteProv.company_name}</strong>»؟
                  </p>
                  {deleteError ? (
                    <div className={styles.dialogError} role="alert">
                      {deleteError}
                    </div>
                  ) : null}
                  <footer className={styles.dialogFoot}>
                    <button
                      type="button"
                      className={styles.btnGhost}
                      onClick={() => setDeleteProv(null)}
                      disabled={busy}
                    >
                      انصراف
                    </button>
                    <button
                      type="button"
                      className={styles.btnDanger}
                      onClick={confirmDeleteProv}
                      disabled={busy}
                    >
                      {busy ? <Loader2 size={14} className={styles.spin} /> : <Trash2 size={14} />}
                      حذف
                    </button>
                  </footer>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}
