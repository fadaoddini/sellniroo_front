import { Suspense } from 'react'
import ModuleGate from '@/components/modules/ModuleGate'
import ModulePageShell from '@/components/layout/ModulePageShell'
import { SITE_MODULE_KEYS } from '@/config/siteModules'
import Bazar2PageClient from './Bazar2PageClient'

export const metadata = {
  title: 'بازارچه دست دوم',
  description: 'آگهی‌های دست دوم با امکان پیشنهاد قیمت',
}

export default function Bazar2Page() {
  return (
    <ModuleGate
      moduleKey={SITE_MODULE_KEYS.SECONDHAND_MARKET}
      notFoundWhenInactive
    >
      <ModulePageShell pageKey="bazar2">
        <Suspense
          fallback={
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              بارگذاری بازارچه…
            </div>
          }
        >
          <Bazar2PageClient />
        </Suspense>
      </ModulePageShell>
    </ModuleGate>
  )
}
