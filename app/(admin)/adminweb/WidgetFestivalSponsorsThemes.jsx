'use client'

import React from 'react'
import WidgetThemeChips from './WidgetThemeChips'
import {
  applyFestivalSponsorsTheme,
  listFestivalSponsorsThemes,
  snapshotFestivalSponsorsAsTheme,
} from '@/config/festivalSponsorsThemes'

export default function WidgetFestivalSponsorsThemes({ settings, onChange }) {
  return (
    <WidgetThemeChips
      settings={settings}
      onChange={onChange}
      presetKey="festival_sponsors"
      label="تم حامیان"
      listThemes={listFestivalSponsorsThemes}
      applyTheme={applyFestivalSponsorsTheme}
      snapshotTheme={snapshotFestivalSponsorsAsTheme}
    />
  )
}
