'use client'

import React from 'react'
import WidgetThemeChips from './WidgetThemeChips'
import {
  applySecondhandMarketTheme,
  listSecondhandMarketThemes,
  snapshotSecondhandMarketAsTheme,
} from '@/config/secondhandMarketThemes'

/** تم‌های بازارچه دست دوم — هم‌تراز خبر فوری / منو / محصولات */
export default function WidgetSecondhandMarketThemes({ settings, onChange }) {
  return (
    <WidgetThemeChips
      settings={settings}
      onChange={onChange}
      presetKey="secondhand_market"
      label="تم بازارچه"
      listThemes={listSecondhandMarketThemes}
      applyTheme={applySecondhandMarketTheme}
      snapshotTheme={snapshotSecondhandMarketAsTheme}
    />
  )
}
