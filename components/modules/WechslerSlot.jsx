'use client'

import React from 'react'
import ModuleGate from '@/components/modules/ModuleGate'
import WechslerGame from '@/components/Wechsler/WechslerGame'
import { SITE_MODULE_KEYS } from '@/config/siteModules'
import disabledStyles from './ModuleDisabled.module.css'

function WechslerDisabled() {
  return (
    <div className={disabledStyles.wrap}>
      <div className={disabledStyles.card}>
        <h1>آزمون وکسلر در دسترس نیست</h1>
        <p>این ماژول فعلاً غیرفعال است. از بخش ماژول‌ها آن را روشن کنید.</p>
        <a href="/adminmodule?tab=modules">مدیریت ماژول‌ها</a>
      </div>
    </div>
  )
}

export default function WechslerSlot(props) {
  return (
    <ModuleGate
      moduleKey={SITE_MODULE_KEYS.WECHSLER}
      fallback={<WechslerDisabled />}
    >
      <WechslerGame {...props} />
    </ModuleGate>
  )
}
