'use client'

import React from 'react'
import ModuleGate from '@/components/modules/ModuleGate'
import ModulePageShell from '@/components/layout/ModulePageShell'
import { SITE_MODULE_KEYS } from '@/config/siteModules'
import { FestivalPageContent } from '@/components/Festival/FestivalWidgets'

export default function FestivalPage() {
  return (
    <ModuleGate moduleKey={SITE_MODULE_KEYS.FESTIVAL} notFoundWhenInactive>
      <ModulePageShell pageKey="festival">
        <FestivalPageContent />
      </ModulePageShell>
    </ModuleGate>
  )
}
