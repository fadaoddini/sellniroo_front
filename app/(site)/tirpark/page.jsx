'use client'

import ModuleGate from '@/components/modules/ModuleGate'
import ModulePageShell from '@/components/layout/ModulePageShell'
import { SITE_MODULE_KEYS } from '@/config/siteModules'
import { TirparkPageContent } from '@/components/Tirpark/TirparkWidgets'

export default function TirparkPublicPage() {
  return (
    <ModuleGate moduleKey={SITE_MODULE_KEYS.TIRPARK} notFoundWhenInactive>
      <ModulePageShell pageKey="tirpark">
        <TirparkPageContent />
      </ModulePageShell>
    </ModuleGate>
  )
}
