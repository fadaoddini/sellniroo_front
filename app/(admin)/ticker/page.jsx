// app/(admin)/ticker/page.jsx — پیام‌ها + تنظیمات ظاهر نوار خبر فوری
'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import {
  Megaphone,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Shield,
  CheckCircle2,
  X,
  LayoutDashboard,
  Power,
  Settings2,
  Save,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import Config from '@/config/config'
import {
  clearSiteSettingsCache,
  loadBreakingNewsChromeSettings,
  mergeBreakingNewsSettingsPatch,
  saveBreakingNewsChromeSettings,
} from '@/services/siteSettings'
import { DEFAULT_NAV_WIDGET_SETTINGS } from '@/config/navWidgetSettings'
import WidgetNavSettings from '@/app/(admin)/adminweb/WidgetNavSettings'
import styles from './Ticker.module.css'

const emptyForm = { text: '', text_en: '', sort_order: 100, is_active: true }

export default function TickerPage() {
  const router = useRouter()
  const { isAuthenticated, loading, user, canManageEmployees, getAuthHeaders } =
    useAuth()
  const { language, dir } = useLanguage()

  const [tab, setTab] = useState('messages')
  const [items, setItems] = useState([])
  const [loadingData, setLoadingData] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)

  const [chromeSettings, setChromeSettings] = useState(() => ({
    ...DEFAULT_NAV_WIDGET_SETTINGS,
  }))
  const [settingsLoading, setSettingsLoading] = useState(false)
  const [settingsSaving, setSettingsSaving] = useState(false)
  const [settingsError, setSettingsError] = useState('')
  const [settingsToast, setSettingsToast] = useState(null)
  const [settingsDirty, setSettingsDirty] = useState(false)

  const canManage = user?.is_superuser || user?.is_staff || canManageEmployees

  const t =
    language === 'en'
      ? {
          title: 'Breaking news bar',
          subtitle: 'Messages and appearance of the top ticker',
          tabMessages: 'Messages',
          tabSettings: 'Bar settings',
          add: 'New message',
          edit: 'Edit message',
          text: 'Persian text',
          textEn: 'English text',
          order: 'Order',
          status: 'Status',
          active: 'Active',
          inactive: 'Inactive',
          actions: 'Actions',
          save: 'Save',
          cancel: 'Cancel',
          saving: 'Saving...',
          loading: 'Loading...',
          empty: 'No messages yet',
          back: 'Back to dashboard',
          confirmDelete: 'Delete this message?',
          accessDenied: 'Access denied',
          needManager: 'Only managers and staff can manage ticker messages',
          hint: 'Active messages rotate in the site top bar. Fill both FA and EN for the language switcher.',
          placeholder: 'Enter Persian ticker text...',
          placeholderEn: 'Enter English ticker text...',
          textRequired: 'Persian text is required',
          settingsHint:
            'Same controls as the breaking-news widget: colors, layout, menu, profile.',
          settingsSaved: 'Bar settings saved',
          saveSettings: 'Save settings',
        }
      : {
          title: 'نوار خبر فوری',
          subtitle: 'پیام‌ها و ظاهر نوار بالای سایت',
          tabMessages: 'پیام‌ها',
          tabSettings: 'تنظیمات نوار خبری',
          add: 'پیام جدید',
          edit: 'ویرایش پیام',
          text: 'متن فارسی',
          textEn: 'متن انگلیسی',
          order: 'ترتیب',
          status: 'وضعیت',
          active: 'فعال',
          inactive: 'غیرفعال',
          actions: 'عملیات',
          save: 'ذخیره',
          cancel: 'انصراف',
          saving: 'در حال ذخیره...',
          loading: 'در حال بارگذاری...',
          empty: 'هنوز پیامی ثبت نشده است',
          back: 'بازگشت به داشبورد',
          confirmDelete: 'آیا از حذف این پیام اطمینان دارید؟',
          accessDenied: 'دسترسی محدود',
          needManager: 'مدیریت نوار خبری فقط برای مدیر و staff است',
          hint: 'پیام‌های فعال به‌صورت چرخشی در نوار بالای سایت نمایش داده می‌شوند. برای سوییچ زبان، هر دو متن فارسی و انگلیسی را پر کنید.',
          placeholder: 'متن فارسی پیام را وارد کنید...',
          placeholderEn: 'متن انگلیسی پیام را وارد کنید...',
          textRequired: 'متن فارسی الزامی است',
          settingsHint:
            'همان تنظیمات ویجت خبر فوری در چیدمان: رنگ نوشته‌ها، فاصله، منو، لوگو و پروفایل.',
          settingsSaved: 'تنظیمات نوار ذخیره شد',
          saveSettings: 'ذخیره تنظیمات',
        }

  const fetchList = useCallback(async () => {
    try {
      setLoadingData(true)
      setError(null)
      const res = await axios.get(Config.endpoints.news.tickers.list(), {
        headers: getAuthHeaders(),
      })
      const list = Array.isArray(res.data?.data)
        ? res.data.data
        : Array.isArray(res.data)
          ? res.data
          : []
      setItems(list)
    } catch (err) {
      setError(err.response?.data?.detail || err.message || t.empty)
      setItems([])
    } finally {
      setLoadingData(false)
    }
  }, [getAuthHeaders, t.empty])

  const loadSettings = useCallback(async () => {
    setSettingsLoading(true)
    setSettingsError('')
    try {
      clearSiteSettingsCache()
      const { settings } = await loadBreakingNewsChromeSettings()
      setChromeSettings(settings || { ...DEFAULT_NAV_WIDGET_SETTINGS })
      setSettingsDirty(false)
    } catch (e) {
      setSettingsError(e?.message || 'بارگذاری تنظیمات ناموفق')
    } finally {
      setSettingsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!loading && !isAuthenticated) router.push('/login')
  }, [loading, isAuthenticated, router])

  useEffect(() => {
    if (isAuthenticated && canManage) fetchList()
    else if (isAuthenticated) setLoadingData(false)
  }, [isAuthenticated, canManage, fetchList])

  useEffect(() => {
    if (isAuthenticated && canManage && tab === 'settings') loadSettings()
  }, [isAuthenticated, canManage, tab, loadSettings])

  const openCreate = () => {
    setEditing(null)
    setForm({
      ...emptyForm,
      sort_order: items.length
        ? Math.max(...items.map((i) => i.sort_order || 0)) + 10
        : 10,
    })
    setFormError(null)
    setShowForm(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      text: item.text || '',
      text_en: item.text_en || '',
      sort_order: item.sort_order ?? 100,
      is_active: item.is_active ?? true,
    })
    setFormError(null)
    setShowForm(true)
  }

  const fmtErrors = (data) => {
    if (!data) return 'خطا در ذخیره'
    if (typeof data === 'string') return data
    if (data.detail)
      return Array.isArray(data.detail) ? data.detail.join('، ') : data.detail
    if (data.message) return data.message
    const parts = []
    Object.entries(data).forEach(([k, v]) => {
      if (k === 'status') return
      parts.push(`${k}: ${Array.isArray(v) ? v.join('، ') : v}`)
    })
    return parts.join(' | ') || 'خطا در ذخیره'
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setFormError(null)
    if (!form.text.trim()) {
      setFormError(t.textRequired)
      return
    }
    try {
      setSaving(true)
      const payload = {
        text: form.text.trim(),
        text_en: (form.text_en || '').trim(),
        sort_order: Number(form.sort_order) || 100,
        is_active: !!form.is_active,
      }
      if (editing) {
        await axios.patch(
          Config.endpoints.news.tickers.update(editing.id),
          payload,
          { headers: getAuthHeaders() },
        )
      } else {
        await axios.post(Config.endpoints.news.tickers.create(), payload, {
          headers: getAuthHeaders(),
        })
      }
      setShowForm(false)
      fetchList()
    } catch (err) {
      setFormError(fmtErrors(err.response?.data))
    } finally {
      setSaving(false)
    }
  }

  const handleToggle = async (item) => {
    try {
      const res = await axios.post(
        Config.endpoints.news.tickers.toggleActive(item.id),
        {},
        { headers: getAuthHeaders() },
      )
      const isActive = res.data?.is_active
      setItems((prev) =>
        prev.map((it) =>
          it.id === item.id ? { ...it, is_active: isActive ?? !it.is_active } : it,
        ),
      )
    } catch (err) {
      alert(fmtErrors(err.response?.data))
    }
  }

  const handleDelete = async (item) => {
    if (
      !window.confirm(
        `${t.confirmDelete}\n${item.text || item.text_en || ''}`,
      )
    )
      return
    try {
      await axios.delete(Config.endpoints.news.tickers.delete(item.id), {
        headers: getAuthHeaders(),
      })
      setItems((prev) => prev.filter((it) => it.id !== item.id))
    } catch (err) {
      alert(fmtErrors(err.response?.data))
    }
  }

  const patchChrome = (patch) => {
    setChromeSettings((prev) => mergeBreakingNewsSettingsPatch(prev, patch))
    setSettingsDirty(true)
  }

  const saveChrome = async () => {
    setSettingsSaving(true)
    setSettingsError('')
    try {
      const saved = await saveBreakingNewsChromeSettings(
        chromeSettings,
        getAuthHeaders(),
      )
      setChromeSettings(saved)
      setSettingsDirty(false)
      setSettingsToast(t.settingsSaved)
      window.setTimeout(() => setSettingsToast(null), 2200)
    } catch (e) {
      setSettingsError(e?.message || 'ذخیره تنظیمات ناموفق')
    } finally {
      setSettingsSaving(false)
    }
  }

  if (loading || (loadingData && tab === 'messages')) {
    return (
      <div className={styles.page} dir={dir}>
        <div className={styles.wrap}>
          <div className={styles.loadingBox}>
            <RefreshCw size={28} className={styles.spinner} />
            <p>{t.loading}</p>
          </div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) return null

  if (!canManage) {
    return (
      <div className={styles.page} dir={dir}>
        <div className={styles.wrap}>
          <div className={styles.denied}>
            <span className={styles.deniedIcon}>
              <Shield size={40} />
            </span>
            <h3>{t.accessDenied}</h3>
            <p>{t.needManager}</p>
            <Link href="/dashboard" className={styles.primaryBtn}>
              {t.back}
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.page} dir={dir}>
      <div className={styles.wrap}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <span className={styles.headerIcon}>
              <Megaphone size={24} />
            </span>
            <div>
              <h1 className={styles.pageTitle}>
                {t.title}
                {tab === 'messages' ? ` (${items.length})` : ''}
              </h1>
              <p className={styles.pageDesc}>{t.subtitle}</p>
            </div>
          </div>
          <div className={styles.headerActions}>
            <Link href="/dashboard" className={styles.headerGhost}>
              <LayoutDashboard size={15} /> {t.back}
            </Link>
            {tab === 'messages' ? (
              <button
                type="button"
                className={styles.headerPrimary}
                onClick={openCreate}
              >
                <Plus size={16} /> {t.add}
              </button>
            ) : (
              <button
                type="button"
                className={styles.headerPrimary}
                onClick={saveChrome}
                disabled={settingsLoading || settingsSaving || !settingsDirty}
              >
                <Save size={15} />
                {settingsSaving ? t.saving : t.saveSettings}
              </button>
            )}
          </div>
        </div>

        <div className={styles.tabs} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'messages'}
            className={`${styles.tabBtn} ${tab === 'messages' ? styles.tabBtnOn : ''}`}
            onClick={() => setTab('messages')}
          >
            <Megaphone size={14} />
            {t.tabMessages}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'settings'}
            className={`${styles.tabBtn} ${tab === 'settings' ? styles.tabBtnOn : ''}`}
            onClick={() => setTab('settings')}
          >
            <Settings2 size={14} />
            {t.tabSettings}
          </button>
        </div>

        {tab === 'messages' ? (
          <>
            <p className={styles.hint}>{t.hint}</p>

            <div className={styles.toolbar}>
              <button
                type="button"
                className={styles.ghostBtn}
                onClick={fetchList}
              >
                <RefreshCw size={14} />
              </button>
            </div>

            {error && <div className={styles.errorBar}>{error}</div>}

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>{t.text}</th>
                    <th>{t.textEn}</th>
                    <th>{t.order}</th>
                    <th>{t.status}</th>
                    <th>{t.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr
                      key={item.id}
                      className={!item.is_active ? styles.rowInactive : ''}
                    >
                      <td>
                        <strong>{item.text}</strong>
                      </td>
                      <td>
                        <span className={styles.enCell}>
                          {item.text_en || '—'}
                        </span>
                      </td>
                      <td>
                        <span className={styles.codeBadge}>
                          {item.sort_order}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`${styles.statusPill} ${item.is_active ? styles.on : styles.off}`}
                        >
                          {item.is_active ? (
                            <CheckCircle2 size={12} />
                          ) : (
                            <X size={12} />
                          )}
                          {item.is_active ? t.active : t.inactive}
                        </span>
                      </td>
                      <td>
                        <div className={styles.rowActions}>
                          <button
                            type="button"
                            className={styles.iconBtn}
                            title={t.edit}
                            onClick={() => openEdit(item)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className={`${styles.iconBtn} ${item.is_active ? styles.warn : styles.ok}`}
                            title={item.is_active ? t.inactive : t.active}
                            onClick={() => handleToggle(item)}
                          >
                            <Power size={14} />
                          </button>
                          <button
                            type="button"
                            className={`${styles.iconBtn} ${styles.danger}`}
                            title={t.confirmDelete}
                            onClick={() => handleDelete(item)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {items.length === 0 && !error && (
                <div className={styles.emptyBox}>
                  <Megaphone size={28} />
                  <span>{t.empty}</span>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className={styles.settingsPanel}>
            <p className={styles.hint}>{t.settingsHint}</p>
            {settingsToast ? (
              <div className={styles.toastOk}>
                <CheckCircle2 size={14} />
                {settingsToast}
              </div>
            ) : null}
            {settingsError ? (
              <div className={styles.errorBar}>{settingsError}</div>
            ) : null}
            <div className={styles.toolbar}>
              <button
                type="button"
                className={styles.ghostBtn}
                onClick={loadSettings}
                disabled={settingsLoading || settingsSaving}
              >
                <RefreshCw size={14} />
              </button>
            </div>
            {settingsLoading ? (
              <div className={styles.loadingBox}>
                <RefreshCw size={22} className={styles.spinner} />
                <p>{t.loading}</p>
              </div>
            ) : (
              <div className={styles.settingsCard}>
                <WidgetNavSettings
                  type="breaking_news"
                  settings={chromeSettings}
                  onChange={patchChrome}
                />
              </div>
            )}
          </div>
        )}

        {showForm && (
          <div className={styles.overlay} onClick={() => setShowForm(false)}>
            <div
              className={styles.modal}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.modalHead}>
                <h2>{editing ? t.edit : t.add}</h2>
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={() => setShowForm(false)}
                >
                  <X size={16} />
                </button>
              </div>
              {formError && <div className={styles.errorBar}>{formError}</div>}
              <form onSubmit={handleSave}>
                <div className={styles.formGroup}>
                  <label>{t.text} *</label>
                  <textarea
                    value={form.text}
                    onChange={(e) =>
                      setForm({ ...form, text: e.target.value })
                    }
                    placeholder={t.placeholder}
                    rows={3}
                    maxLength={300}
                    required
                    dir="rtl"
                  />
                  <small className={styles.charCount}>
                    {form.text.length}/300
                  </small>
                </div>
                <div className={styles.formGroup}>
                  <label>{t.textEn}</label>
                  <textarea
                    value={form.text_en}
                    onChange={(e) =>
                      setForm({ ...form, text_en: e.target.value })
                    }
                    placeholder={t.placeholderEn}
                    rows={3}
                    maxLength={300}
                    dir="ltr"
                  />
                  <small className={styles.charCount}>
                    {(form.text_en || '').length}/300
                  </small>
                </div>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label>{t.order}</label>
                    <input
                      type="number"
                      dir="ltr"
                      value={form.sort_order}
                      onChange={(e) =>
                        setForm({ ...form, sort_order: e.target.value })
                      }
                    />
                  </div>
                  <label className={styles.switchRow}>
                    <span>{t.active}</span>
                    <span
                      className={`${styles.switch} ${form.is_active ? styles.switchOn : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={!!form.is_active}
                        onChange={(e) =>
                          setForm({ ...form, is_active: e.target.checked })
                        }
                      />
                    </span>
                  </label>
                </div>
                <div className={styles.formActions}>
                  <button
                    type="button"
                    className={styles.ghostBtn}
                    onClick={() => setShowForm(false)}
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    className={styles.primaryBtn}
                    disabled={saving}
                  >
                    {saving ? t.saving : t.save}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
