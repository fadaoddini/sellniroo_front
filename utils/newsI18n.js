export function isNewsEn(language) {
  return String(language || '')
    .toLowerCase()
    .startsWith('en')
}

export function pickNewsText(fa, en, language, fallbackFa = '', fallbackEn = '') {
  const a = String(fa || '').trim()
  const b = String(en || '').trim()
  if (isNewsEn(language)) {
    return b || a || fallbackEn || fallbackFa
  }
  return a || b || fallbackFa || fallbackEn
}

export function formatNewsDate(dateStr, language, withTime = false) {
  if (!dateStr) return ''
  const en = isNewsEn(language)
  try {
    const opts = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }
    if (withTime) {
      opts.hour = '2-digit'
      opts.minute = '2-digit'
    }
    return new Date(dateStr).toLocaleDateString(en ? 'en-US' : 'fa-IR', opts)
  } catch {
    return dateStr
  }
}

export function formatNewsCount(n, language) {
  const num = Number(n) || 0
  try {
    return num.toLocaleString(isNewsEn(language) ? 'en-US' : 'fa-IR')
  } catch {
    return String(num)
  }
}

export function newsStatusLabel(status, language, fallback = '') {
  const en = isNewsEn(language)
  const map = en
    ? {
        published: 'Published',
        draft: 'Draft',
        pending: 'Pending',
        review: 'In review',
        scheduled: 'Scheduled',
        archived: 'Archived',
        rejected: 'Rejected',
      }
    : {
        published: 'منتشر شده',
        draft: 'پیش‌نویس',
        pending: 'در انتظار',
        review: 'در حال بررسی',
        scheduled: 'زمان‌بندی شده',
        archived: 'بایگانی',
        rejected: 'رد شده',
      }
  return map[status] || fallback || status || ''
}
