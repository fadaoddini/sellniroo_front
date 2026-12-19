'use client'

import React, { useEffect, useId, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import {
  X,
  PenLine,
  Upload,
  Loader2,
  CheckCircle2,
  User,
  Mail,
  Phone,
  Link2,
  FileText,
  Image as ImageIcon,
} from 'lucide-react'
import newsService from '@/services/newsService'
import { useAuth } from '@/contexts/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { isNewsEn, pickNewsText } from '@/utils/newsI18n'
import styles from './News.module.css'

const CKEditorWrapper = dynamic(
  () => import('@/components/newsAdmin/CKEditorWrapper'),
  {
    ssr: false,
    loading: () => (
      <div className={styles.ncEditorLoading}>Loading editor…</div>
    ),
  }
)

function plainTextLength(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim().length
}

const EMPTY = {
  writer_name: '',
  contact_email: '',
  contact_phone: '',
  title: '',
  excerpt: '',
  description: '',
  category: '',
  source_link: '',
  featured_image: null,
}

export default function NewsContributeDialog({
  open,
  onClose,
  categories = [],
}) {
  const titleId = useId()
  const fileRef = useRef(null)
  const { user, isAuthenticated } = useAuth()
  const { language, dir } = useLanguage()
  const isEn = isNewsEn(language)
  const t = isEn
    ? {
        loadingEditor: 'Loading editor…',
        imageOnly: 'Only image files are allowed',
        imageSize: 'Image must be 5MB or smaller',
        nameRequired: 'Please enter your name',
        titleShort: 'Please write a fuller title',
        bodyShort: 'The article is too short; write a few sentences',
        sendFail: 'Could not submit',
        network: 'Could not reach the server',
        close: 'Close',
        dialogTitle: 'Submit your article',
        dialogSub:
          'Send your ideas and useful notes; after review they publish under your name.',
        received: 'Article received',
        thanks: (name) =>
          `Thank you${name ? ` ${name}` : ''}; your article is in review and will appear in the magazine after approval.`,
        gotIt: 'Got it',
        aboutYou: 'About you',
        displayName: 'Display name *',
        namePh: 'e.g. Sara Mohammadi',
        email: 'Email',
        emailPh: 'For follow-up (optional)',
        phone: 'Phone',
        optional: 'Optional',
        noLogin: 'No sign-in needed; a display name is enough.',
        content: 'Article content',
        title: 'Title *',
        titlePh: 'A clear, engaging title',
        excerpt: 'Short excerpt',
        excerptPh: '2–3 sentences for the list preview (optional)',
        body: 'Full text *',
        bodyPh: 'Write the full article here…',
        category: 'Category',
        pickCat: 'Select (optional)',
        source: 'Source link',
        image: 'Featured image',
        drop: 'Click or drop an image',
        dropHint: 'JPG / PNG / WEBP · up to 5MB · optional',
        removeImg: 'Remove image',
        cancel: 'Cancel',
        sending: 'Sending…',
        submit: 'Submit for review',
      }
    : {
        loadingEditor: 'در حال بارگذاری ویرایشگر…',
        imageOnly: 'فقط فایل تصویری مجاز است',
        imageSize: 'حجم تصویر حداکثر ۵ مگابایت',
        nameRequired: 'نام خود را وارد کنید',
        titleShort: 'عنوان مطلب را کامل‌تر بنویسید',
        bodyShort: 'متن مطلب کوتاه است؛ حداقل چند جمله بنویسید',
        sendFail: 'ارسال ناموفق بود',
        network: 'خطا در ارتباط با سرور',
        close: 'بستن',
        dialogTitle: 'ارسال مطلب شما',
        dialogSub:
          'ایده‌ها و مطالب مفیدتان را بفرستید؛ پس از تایید مدیر با نام شما منتشر می‌شود.',
        received: 'مطلب دریافت شد',
        thanks: (name) =>
          `سپاس${name ? ` ${name}` : ''}؛ مطلب شما در صف بررسی است و پس از تایید مدیر روی مجله قرار می‌گیرد.`,
        gotIt: 'متوجه شدم',
        aboutYou: 'درباره شما',
        displayName: 'نام نمایشی *',
        namePh: 'مثلاً سارا محمدی',
        email: 'ایمیل',
        emailPh: 'برای هماهنگی (اختیاری)',
        phone: 'تلفن',
        optional: 'اختیاری',
        noLogin: 'ورود لازم نیست؛ فقط نام برای نمایش روی مطلب کافی است.',
        content: 'محتوای مطلب',
        title: 'عنوان *',
        titlePh: 'عنوان جذاب و واضح',
        excerpt: 'خلاصه کوتاه',
        excerptPh: '۲–۳ جمله برای پیش‌نمایش در لیست (اختیاری)',
        body: 'متن کامل *',
        bodyPh: 'متن کامل مطلب را اینجا بنویسید…',
        category: 'دسته‌بندی',
        pickCat: 'انتخاب کنید (اختیاری)',
        source: 'لینک منبع',
        image: 'تصویر شاخص',
        drop: 'کلیک یا رها کردن تصویر',
        dropHint: 'JPG / PNG / WEBP · تا ۵MB · اختیاری',
        removeImg: 'حذف تصویر',
        cancel: 'انصراف',
        sending: 'در حال ارسال…',
        submit: 'ارسال برای بررسی',
      }
  const [form, setForm] = useState(EMPTY)
  const [preview, setPreview] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [editorKey, setEditorKey] = useState(0)

  useEffect(() => {
    if (!open) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    setError('')
    setDone(false)
    setForm((f) => ({
      ...EMPTY,
      writer_name:
        f.writer_name ||
        user?.full_name ||
        user?.first_name ||
        user?.username ||
        '',
      contact_email: f.contact_email || user?.email || '',
    }))
    const onKey = (e) => {
      if (e.key === 'Escape' && !submitting) onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose, submitting, user])

  useEffect(() => {
    if (!open) {
      setPreview('')
      setForm(EMPTY)
      setDone(false)
      setError('')
      setEditorKey((k) => k + 1)
      if (fileRef.current) fileRef.current.value = ''
    }
  }, [open])

  if (!open) return null

  const patch = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const onFile = (file) => {
    if (!file) {
      patch('featured_image', null)
      setPreview('')
      return
    }
    if (!file.type?.startsWith('image/')) {
      setError(t.imageOnly)
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError(t.imageSize)
      return
    }
    setError('')
    patch('featured_image', file)
    const url = URL.createObjectURL(file)
    setPreview(url)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return
    setError('')

    if (!form.writer_name.trim()) {
      setError(t.nameRequired)
      return
    }
    if (form.title.trim().length < 8) {
      setError(t.titleShort)
      return
    }
    if (plainTextLength(form.description) < 40) {
      setError(t.bodyShort)
      return
    }

    const fd = new FormData()
    fd.append('writer_name', form.writer_name.trim())
    fd.append('title', form.title.trim())
    fd.append('description', form.description)
    if (form.excerpt.trim()) fd.append('excerpt', form.excerpt.trim())
    if (form.category) fd.append('category', form.category)
    if (form.contact_email.trim()) {
      fd.append('contact_email', form.contact_email.trim())
    }
    if (form.contact_phone.trim()) {
      fd.append('contact_phone', form.contact_phone.trim())
    }
    if (form.source_link.trim()) {
      fd.append('source_link', form.source_link.trim())
    }
    if (form.featured_image) {
      fd.append('featured_image', form.featured_image)
    }

    setSubmitting(true)
    try {
      const result = await newsService.contributeNews(fd)
      if (result.success) {
        setDone(true)
      } else {
        setError(result.error || t.sendFail)
      }
    } catch {
      setError(t.network)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className={styles.ncOverlay} role="presentation">
      <button
        type="button"
        className={styles.ncBackdrop}
        aria-label={t.close}
        onClick={() => !submitting && onClose?.()}
      />
      <div
        className={styles.ncDialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        dir={dir}
        lang={isEn ? 'en' : 'fa'}
      >
        <header className={styles.ncHead}>
          <div className={styles.ncHeadText}>
            <PenLine size={18} aria-hidden />
            <div>
              <h2 id={titleId} className={styles.ncTitle}>
                {t.dialogTitle}
              </h2>
              <p className={styles.ncSub}>{t.dialogSub}</p>
            </div>
          </div>
          <button
            type="button"
            className={styles.ncClose}
            onClick={() => !submitting && onClose?.()}
            aria-label={t.close}
          >
            <X size={18} />
          </button>
        </header>

        {done ? (
          <div className={styles.ncSuccess}>
            <CheckCircle2 size={40} aria-hidden />
            <h3>{t.received}</h3>
            <p>{t.thanks(form.writer_name)}</p>
            <button
              type="button"
              className={styles.ncPrimary}
              onClick={() => onClose?.()}
            >
              {t.gotIt}
            </button>
          </div>
        ) : (
          <form className={styles.ncForm} onSubmit={handleSubmit}>
            <div className={styles.ncBody}>
              <fieldset className={styles.ncFieldset}>
                <legend>{t.aboutYou}</legend>
                <label className={styles.ncField}>
                  <span>
                    <User size={14} /> {t.displayName}
                  </span>
                  <input
                    type="text"
                    value={form.writer_name}
                    onChange={(e) => patch('writer_name', e.target.value)}
                    placeholder={t.namePh}
                    required
                    maxLength={200}
                    autoComplete="name"
                  />
                </label>
                <div className={styles.ncRow2}>
                  <label className={styles.ncField}>
                    <span>
                      <Mail size={14} /> {t.email}
                    </span>
                    <input
                      type="email"
                      value={form.contact_email}
                      onChange={(e) => patch('contact_email', e.target.value)}
                      placeholder={t.emailPh}
                      autoComplete="email"
                      dir="ltr"
                    />
                  </label>
                  <label className={styles.ncField}>
                    <span>
                      <Phone size={14} /> {t.phone}
                    </span>
                    <input
                      type="tel"
                      value={form.contact_phone}
                      onChange={(e) => patch('contact_phone', e.target.value)}
                      placeholder={t.optional}
                      autoComplete="tel"
                      dir="ltr"
                    />
                  </label>
                </div>
                {!isAuthenticated ? (
                  <p className={styles.ncHint}>
                    {t.noLogin}
                  </p>
                ) : null}
              </fieldset>

              <fieldset className={styles.ncFieldset}>
                <legend>{t.content}</legend>
                <label className={styles.ncField}>
                  <span>
                    <FileText size={14} /> {t.title}
                  </span>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => patch('title', e.target.value)}
                    placeholder={t.titlePh}
                    required
                    maxLength={500}
                  />
                </label>
                <label className={styles.ncField}>
                  <span>{t.excerpt}</span>
                  <textarea
                    value={form.excerpt}
                    onChange={(e) => patch('excerpt', e.target.value)}
                    placeholder={t.excerptPh}
                    rows={2}
                    maxLength={500}
                  />
                </label>
                <div className={styles.ncField}>
                  <span>{t.body}</span>
                  <div className={styles.ncEditor}>
                    {open ? (
                      <CKEditorWrapper
                        key={`contribute-editor-${editorKey}`}
                        compact
                        value={form.description}
                        onChange={(data) => patch('description', data)}
                        placeholder={t.bodyPh}
                      />
                    ) : null}
                  </div>
                </div>
                <div className={styles.ncRow2}>
                  <label className={styles.ncField}>
                    <span>{t.category}</span>
                    <select
                      value={form.category}
                      onChange={(e) => patch('category', e.target.value)}
                    >
                      <option value="">{t.pickCat}</option>
                      {categories.map((c) => (
                        <option key={c.id || c.slug} value={c.id}>
                          {c.displayName ||
                            pickNewsText(c.name, c.name_en, language)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className={styles.ncField}>
                    <span>
                      <Link2 size={14} /> {t.source}
                    </span>
                    <input
                      type="url"
                      value={form.source_link}
                      onChange={(e) => patch('source_link', e.target.value)}
                      placeholder="https://…"
                      dir="ltr"
                    />
                  </label>
                </div>
              </fieldset>

              <fieldset className={styles.ncFieldset}>
                <legend>
                  <ImageIcon size={14} /> {t.image}
                </legend>
                <div
                  className={styles.ncDrop}
                  role="button"
                  tabIndex={0}
                  onClick={() => fileRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      fileRef.current?.click()
                    }
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    onFile(e.dataTransfer?.files?.[0])
                  }}
                >
                  {preview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={preview} alt="" className={styles.ncPreview} />
                  ) : (
                    <>
                      <Upload size={20} />
                      <span>{t.drop}</span>
                      <small>{t.dropHint}</small>
                    </>
                  )}
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    hidden
                    onChange={(e) => onFile(e.target.files?.[0])}
                  />
                </div>
                {preview ? (
                  <button
                    type="button"
                    className={styles.ncClearImg}
                    onClick={() => {
                      onFile(null)
                      if (fileRef.current) fileRef.current.value = ''
                    }}
                  >
                    {t.removeImg}
                  </button>
                ) : null}
              </fieldset>

              {error ? <p className={styles.ncError}>{error}</p> : null}
            </div>

            <footer className={styles.ncFoot}>
              <button
                type="button"
                className={styles.ncGhost}
                onClick={() => onClose?.()}
                disabled={submitting}
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className={styles.ncPrimary}
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className={styles.nlSpin} />
                    {t.sending}
                  </>
                ) : (
                  <>
                    <PenLine size={16} />
                    {t.submit}
                  </>
                )}
              </button>
            </footer>
          </form>
        )}
      </div>
    </div>
  )
}
