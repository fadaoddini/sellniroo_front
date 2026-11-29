// utils/marketplaceMoney.js — فرمت تومان با جداکنندهٔ سه‌رقمی

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const EN_DIGITS = '0123456789'

/** تبدیل ارقام فارسی/عربی به لاتین و حذف جداکننده‌ها */
export function parseTomanInput(raw) {
  const s = String(raw ?? '')
    .replace(/[۰-۹]/g, (d) => EN_DIGITS[FA_DIGITS.indexOf(d)])
    .replace(/[٠-٩]/g, (d) => EN_DIGITS['٠١٢٣٤٥٦٧٨٩'.indexOf(d)])
    .replace(/[^\d]/g, '')
  if (!s) return 0
  const n = Number(s)
  return Number.isFinite(n) ? n : 0
}

/** نمایش عددی با جداکنندهٔ سه‌رقمی (ارقام فارسی) */
export function formatTomanGrouped(value) {
  const n = Number(value)
  if (!Number.isFinite(n) || n < 0) return '۰'
  return Math.round(n).toLocaleString('fa-IR')
}

/** نمایش با واحد تومان */
export function formatToman(value) {
  return `${formatTomanGrouped(value)} تومان`
}

/**
 * مقدار قابل نمایش داخل اینپوت — با جداکنندهٔ سه‌رقمی
 * اگر خالی/صفر و allowEmpty باشد رشته خالی برمی‌گرداند
 */
export function formatTomanInputDisplay(value, { allowEmpty = true } = {}) {
  if (value === '' || value === null || value === undefined) {
    return allowEmpty ? '' : '۰'
  }
  const n = typeof value === 'number' ? value : parseTomanInput(value)
  if (!n && allowEmpty && (value === '' || value === 0)) return ''
  if (!n && allowEmpty) return ''
  return formatTomanGrouped(n)
}
