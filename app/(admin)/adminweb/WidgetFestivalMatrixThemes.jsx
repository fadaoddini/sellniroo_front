'use client'

import React from 'react'
import WidgetThemeChips from './WidgetThemeChips'
import {
  applyFestivalMatrixTheme,
  listFestivalMatrixThemes,
  snapshotFestivalMatrixAsTheme,
} from '@/config/festivalMatrixThemes'

/** تم‌های ماتریس غرفه‌ها — هم‌تراز خبر فوری / منو / محصولات */
export default function WidgetFestivalMatrixThemes({ settings, onChange }) {
  return (
    <WidgetThemeChips
      settings={settings}
      onChange={onChange}
      presetKey="festival_matrix"
      label="تم ماتریس غرفه"
      listThemes={listFestivalMatrixThemes}
      applyTheme={applyFestivalMatrixTheme}
      snapshotTheme={snapshotFestivalMatrixAsTheme}
    />
  )
}
