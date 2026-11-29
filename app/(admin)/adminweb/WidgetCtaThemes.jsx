'use client'

import React from 'react'
import WidgetThemeChips from './WidgetThemeChips'
import {
  applyCtaTheme,
  listCtaThemes,
  snapshotCtaAsTheme,
} from '@/config/ctaThemes'

/** تم‌های ویجت تماس و درخواست — هم‌تراز خبر فوری / منو / محصولات */
export default function WidgetCtaThemes({ settings, onChange }) {
  return (
    <WidgetThemeChips
      settings={settings}
      onChange={onChange}
      presetKey="cta_contact"
      label="تم تماس"
      listThemes={listCtaThemes}
      applyTheme={applyCtaTheme}
      snapshotTheme={snapshotCtaAsTheme}
    />
  )
}
