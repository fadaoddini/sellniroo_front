'use client'

import React from 'react'
import { Palette } from 'lucide-react'
import {
  listPageContentThemes,
  getLayoutContentTheme,
} from '@/config/pageContentThemes'
import styles from './AdminWeb.module.css'

/**
 * تم محتوای صفحه داخلی — سایدبار، کارت، نوشته، پس‌زمینه
 * (هدر/منو جداست و اینجا عوض نمی‌شود)
 */
export default function PageContentThemeOptIn({ layout, onChange }) {
  const themes = listPageContentThemes()
  const active = getLayoutContentTheme(layout)
  const activeId = active?.id || ''

  return (
    <div className={styles.contentThemeOptIn} role="group" aria-label="تم محتوای صفحه">
      <div className={styles.contentThemeHead}>
        <strong>
          <Palette size={14} />
          تم چیدمان صفحه
        </strong>
        <p>
          رنگ محتوای همین صفحه: سایدبار، کارت‌ها، نوشته‌ها، دکمه‌ها و پس‌زمینه —
          هدر از تب «هدر بالا» می‌آید. برای تعمیرات روی فرم، تب‌ها و ویجت‌ها هم
          اعمال می‌شود.
        </p>
      </div>

      <div className={styles.contentThemeChips}>
        {themes.map((theme) => {
          const on = activeId === theme.id
          const swatch = theme.swatch || []
          return (
            <button
              key={theme.id}
              type="button"
              className={`${styles.contentThemeChip} ${
                on ? styles.contentThemeChipOn : ''
              }`}
              onClick={() => onChange?.(theme)}
              title={theme.name}
            >
              <span className={styles.contentThemeSwatch} aria-hidden>
                {swatch.slice(0, 4).map((c, i) => (
                  <i key={`${theme.id}-${i}`} style={{ background: c }} />
                ))}
              </span>
              <em>{theme.name}</em>
            </button>
          )
        })}
      </div>

      {activeId ? (
        <button
          type="button"
          className={styles.contentThemeClear}
          onClick={() => onChange?.(null)}
        >
          حذف تم محتوا (بازگشت به پیش‌فرض)
        </button>
      ) : null}
    </div>
  )
}
