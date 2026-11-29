'use client'

import React from 'react'
import {
  formatTomanInputDisplay,
  parseTomanInput,
} from '@/utils/marketplaceMoney'
import styles from './TomanInput.module.css'

/**
 * اینپوت مبلغ تومان با جداکنندهٔ سه‌رقمی هنگام تایپ
 * onChange عدد خام (number) برمی‌گرداند
 */
export default function TomanInput({
  value,
  onChange,
  label = 'مبلغ (تومان)',
  placeholder = 'مثلاً ۲۸٬۵۰۰٬۰۰۰',
  required = false,
  disabled = false,
  id,
  className = '',
}) {
  const display = formatTomanInputDisplay(value, { allowEmpty: true })

  return (
    <label className={`${styles.wrap} ${className}`.trim()} htmlFor={id}>
      {label ? <span className={styles.label}>{label}</span> : null}
      <span className={styles.field}>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          disabled={disabled}
          required={required}
          placeholder={placeholder}
          value={display}
          dir="ltr"
          onChange={(e) => {
            const next = parseTomanInput(e.target.value)
            onChange?.(next)
          }}
        />
        <em className={styles.unit}>تومان</em>
      </span>
    </label>
  )
}
