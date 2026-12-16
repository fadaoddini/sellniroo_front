'use client'

import React from 'react'
import WidgetThemeChips from './WidgetThemeChips'
import {
  applyFestivalServicesTheme,
  listFestivalServicesThemes,
  snapshotFestivalServicesAsTheme,
} from '@/config/festivalServicesThemes'

export default function WidgetFestivalServicesThemes({ settings, onChange }) {
  return (
    <WidgetThemeChips
      settings={settings}
      onChange={onChange}
      presetKey="festival_services"
      label="تم خدمات‌دهندگان"
      listThemes={listFestivalServicesThemes}
      applyTheme={applyFestivalServicesTheme}
      snapshotTheme={snapshotFestivalServicesAsTheme}
    />
  )
}
