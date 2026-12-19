'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Award,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Droplets,
  FileQuestion,
  FolderTree,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  Leaf,
  Package,
  Palette,
  PenLine,
  Phone,
  Shield,
  Sprout,
  Store,
  Target,
  Trophy,
  Users,
  Video,
} from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import {
  featureCardsCssVars,
  normalizeFeatureCardsSettings,
} from '@/config/featureCardsWidgetSettings'
import styles from './FeatureCardsWidget.module.css'

const ICONS = {
  Award,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Droplets,
  FileQuestion,
  FolderTree,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  Leaf,
  Package,
  Palette,
  PenLine,
  Phone,
  Shield,
  Sprout,
  Store,
  Target,
  Trophy,
  Users,
  Video,
}

const pickText = (fa, en, language) => {
  const a = String(fa || '').trim()
  const b = String(en || '').trim()
  if (String(language || '').toLowerCase().startsWith('en')) return b || a
  return a || b
}

function IconBadge({ name, show }) {
  if (!show) return null
  const Comp = ICONS[name] || Package
  return (
    <span className={styles.icon} aria-hidden>
      <Comp size={22} strokeWidth={1.75} />
    </span>
  )
}

function CardInner({ item, showIcons, showCta }) {
  return (
    <>
      <IconBadge name={item.icon} show={showIcons} />
      <div className={styles.cardBody}>
        <h3>{item.displayTitle}</h3>
        {item.displayDesc ? <p>{item.displayDesc}</p> : null}
        {showCta && item.href && item.displayCta ? (
          <span className={styles.cardCta}>{item.displayCta}</span>
        ) : null}
      </div>
    </>
  )
}

export default function FeatureCardsWidget({ settings: raw = {} }) {
  const { language, dir } = useLanguage()
  const isEn = language === 'en'
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const mq = window.matchMedia('(max-width: 768px)')
    const apply = () => setIsMobile(!!mq.matches)
    apply()
    mq.addEventListener?.('change', apply)
    return () => mq.removeEventListener?.('change', apply)
  }, [])

  const cfg = useMemo(() => normalizeFeatureCardsSettings(raw), [raw])
  const cssVars = useMemo(() => featureCardsCssVars(cfg), [cfg])

  const eyebrow = pickText(cfg.eyebrow, cfg.eyebrow_en, language)
  const title = pickText(cfg.title, cfg.title_en, language)
  const subtitle = pickText(cfg.subtitle, cfg.subtitle_en, language)
  const items = useMemo(
    () =>
      cfg.items.map((item) => ({
        ...item,
        displayTitle: pickText(item.title, item.title_en, language),
        displayDesc: pickText(item.desc, item.desc_en, language),
        displayCta: pickText(item.cta, item.cta_en, language),
      })),
    [cfg.items, language],
  )

  if ((isMobile && !cfg.show_on_mobile) || (!isMobile && !cfg.show_on_desktop)) {
    return null
  }

  const headAlignClass =
    cfg.head_align === 'start' ? styles.headStart : styles.headCenter

  return (
    <section
      className={`${styles.shell} ${cfg.section_full ? styles.shellFull : ''}`}
      style={cssVars}
      dir={dir}
      lang={isEn ? 'en' : 'fa'}
    >
      <div className={styles.inner}>
        <header className={`${styles.head} ${headAlignClass}`}>
          {cfg.show_eyebrow && eyebrow ? (
            <span className={styles.eyebrow}>{eyebrow}</span>
          ) : null}
          {cfg.show_title && title ? (
            <h2 className={styles.title}>{title}</h2>
          ) : null}
          {cfg.show_subtitle && subtitle ? (
            <p className={styles.subtitle}>{subtitle}</p>
          ) : null}
        </header>
        <div className={styles.grid}>
          {items.map((item, idx) =>
            item.href ? (
              <Link
                key={`${item.displayTitle}-${idx}`}
                href={item.href}
                className={`${styles.card} ${styles.cardLink}`}
              >
                <CardInner
                  item={item}
                  showIcons={cfg.show_icons}
                  showCta={cfg.show_cta}
                />
              </Link>
            ) : (
              <article
                key={`${item.displayTitle}-${idx}`}
                className={styles.card}
              >
                <CardInner
                  item={item}
                  showIcons={cfg.show_icons}
                  showCta={cfg.show_cta}
                />
              </article>
            ),
          )}
        </div>
      </div>
    </section>
  )
}
