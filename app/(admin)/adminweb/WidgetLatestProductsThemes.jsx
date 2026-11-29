'use client'

import React from 'react'
import WidgetThemeChips from './WidgetThemeChips'
import {
  applyLatestProductsTheme,
  listLatestProductsThemes,
  snapshotLatestProductsAsTheme,
} from '@/config/latestProductsThemes'

/** تم‌های جمع‌وجور ویجت جدیدترین محصولات — هم‌تراز خبر فوری / منو */
export default function WidgetLatestProductsThemes({ settings, onChange }) {
  return (
    <WidgetThemeChips
      settings={settings}
      onChange={onChange}
      presetKey="latest_products"
      label="تم محصولات"
      listThemes={listLatestProductsThemes}
      applyTheme={applyLatestProductsTheme}
      snapshotTheme={snapshotLatestProductsAsTheme}
    />
  )
}
