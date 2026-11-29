// components/widgets/CustomButtonWidget.jsx — دکمه سفارشی (چندتایی)
'use client'

import React, { memo } from 'react'
import Link from 'next/link'
import { Sparkles } from 'lucide-react'
import { resolveLucideIcon } from '@/utils/lucideIcons'
import {
  DEFAULT_CUSTOM_BUTTON_SETTINGS,
  customButtonGridCssVars,
  customButtonItemCssVars,
  getCustomButtonVisibilityFlags,
  normalizeCustomButtonSettings,
} from '@/config/customButtonWidgetSettings'
import styles from './CustomButtonWidget.module.css'

function isExternalHref(href) {
  return /^(https?:|mailto:|tel:)/i.test(String(href || '').trim())
}

function ButtonLink({ item }) {
  const showIcon = item.icon_place !== 'none'
  const iconOnly = item.icon_place === 'only'
  const Icon = resolveLucideIcon(item.icon, Sparkles)
  const iconSize = Math.max(14, Math.round(item.font_size * 1.1))
  const iconEl = showIcon ? <Icon size={iconSize} aria-hidden /> : null
  const labelEl =
    !iconOnly && item.label ? (
      <span className={styles.label}>{item.label}</span>
    ) : null

  const content =
    item.icon_place === 'end' ? (
      <>
        {labelEl}
        {iconEl}
      </>
    ) : (
      <>
        {iconEl}
        {labelEl}
      </>
    )

  const href = item.href || '/'
  const ariaLabel = iconOnly ? item.label || 'دکمه' : undefined
  const newTabProps = item.open_new_tab
    ? { target: '_blank', rel: 'noopener noreferrer' }
    : {}

  if (isExternalHref(href)) {
    return (
      <a
        href={href}
        className={styles.btn}
        style={customButtonItemCssVars(item)}
        aria-label={ariaLabel}
        {...newTabProps}
      >
        {content}
      </a>
    )
  }

  return (
    <Link
      href={href}
      className={styles.btn}
      style={customButtonItemCssVars(item)}
      aria-label={ariaLabel}
      {...newTabProps}
    >
      {content}
    </Link>
  )
}

const CustomButtonWidget = memo(function CustomButtonWidget({
  settings: rawSettings,
}) {
  const raw = rawSettings || DEFAULT_CUSTOM_BUTTON_SETTINGS
  const settings = normalizeCustomButtonSettings(raw)
  const visibility = getCustomButtonVisibilityFlags(raw)
  const gridVars = customButtonGridCssVars(raw)

  const wrapClass = [
    styles.wrap,
    visibility.show_on_mobile === false ? styles.hideOnMobile : '',
    visibility.show_on_desktop === false ? styles.hideOnDesktop : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={wrapClass} style={gridVars}>
      {settings.items.map((item) => (
        <div key={item.id} className={styles.cell}>
          <ButtonLink item={item} />
        </div>
      ))}
    </div>
  )
})

export default CustomButtonWidget
