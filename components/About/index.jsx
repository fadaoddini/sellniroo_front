// components/About/index.jsx

'use client'

import React, { useMemo } from 'react'
import Image from 'next/image'
import {
  Building2,
  Factory,
  Users,
  Award,
  Target,
  Zap,
  Briefcase,
  CheckCircle,
  Calendar,
  Shield,
  Home,
  BarChart3,
  GitBranch,
  Image as ImageIcon,
  Sprout,
  Package,
  Store,
  Leaf,
} from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { useModulePageContentTheme } from '@/components/layout/ModulePageShell'
import { pageContentThemeToCssVars } from '@/config/pageContentThemes'
import { AboutProvider, useAboutContext } from './AboutContext'
import styles from './About.module.css'

const iconMap = {
  Calendar,
  CheckCircle,
  Factory,
  Users,
  Award,
  Target,
  Zap,
  Building2,
  Briefcase,
  Shield,
  Home,
  BarChart3,
  ImageIcon,
  GitBranch,
  Sprout,
  Package,
  Store,
  Leaf,
}

const IconRenderer = ({ name, size = 28, className = '' }) => {
  const Icon = iconMap[name] || Building2
  return <Icon size={size} className={className} />
}

const AboutContent = () => {
  const { data, loading } = useAboutContext()
  const { language } = useLanguage()
  const contentTheme = useModulePageContentTheme()
  const themeVars = useMemo(
    () => pageContentThemeToCssVars(contentTheme) || undefined,
    [contentTheme],
  )

  if (loading) {
    return (
      <div className={styles.about} style={themeVars}>
        <div className={styles.loading}>در حال بارگذاری...</div>
      </div>
    )
  }

  const achievementsTitle =
    data?.achievements?.title ||
    (language === 'fa' ? 'مزیت‌های خرید از ما' : 'Our advantages')

  return (
    <section className={styles.about} style={themeVars}>
      <div className={styles.header}>
        <h1 className={styles.title}>{data.title}</h1>
        <p className={styles.subtitle}>{data.subtitle}</p>
      </div>

      <div className={styles.contentWrapper}>
        <div className={`${styles.sectionBlock} ${styles.imageRight}`}>
          <div className={styles.textContent}>
            <h2 className={styles.sectionTitle}>{data.section1.title}</h2>
            {data.section1.paragraphs.map((text, index) => (
              <p key={index} className={styles.paragraph}>
                {text}
              </p>
            ))}
          </div>
          <div className={styles.imageWrapper}>
            <Image
              src={data.section1?.image?.src || '/images/bglogo.jpeg'}
              alt={data.section1?.image?.alt || data.section1?.title || ''}
              width={900}
              height={650}
              className={styles.contentImage}
              priority
            />
          </div>
        </div>

        <div className={`${styles.sectionBlock} ${styles.imageLeft}`}>
          <div className={styles.imageWrapper}>
            <Image
              src={data.section2?.image?.src || '/images/sell.jpeg'}
              alt={data.section2?.image?.alt || data.section2?.title || ''}
              width={900}
              height={650}
              className={styles.contentImage}
            />
          </div>
          <div className={styles.textContent}>
            <h2 className={styles.sectionTitle}>{data.section2.title}</h2>
            {data.section2.paragraphs.map((text, index) => (
              <p key={index} className={styles.paragraph}>
                {text}
              </p>
            ))}
          </div>
        </div>

        <div className={styles.statsSection}>
          <h3 className={styles.sectionTitle}>
            {language === 'fa' ? 'آمار کلیدی' : 'Key Statistics'}
          </h3>
          <div className={styles.statsGrid}>
            {data.stats.map((stat, index) => (
              <div key={index} className={styles.statCard}>
                <div className={styles.statIconWrapper}>
                  <IconRenderer name={stat.icon} size={28} />
                </div>
                <span className={styles.statValue}>{stat.value}</span>
                <span className={styles.statLabel}>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.sectionsSection}>
          <h3 className={styles.sectionTitle}>{data.sections.title}</h3>
          <div className={styles.sectionsGrid}>
            {data.sections.items.map((item, index) => (
              <div key={index} className={styles.sectionCard}>
                <div className={styles.sectionIcon}>
                  <IconRenderer name={item.icon} size={28} />
                </div>
                <h4 className={styles.sectionCardTitle}>{item.title}</h4>
                <p className={styles.sectionCardDesc}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.achievementsSection}>
          <h3 className={styles.sectionTitle}>{achievementsTitle}</h3>
          <div className={styles.achievementsGrid}>
            {data.achievements.items.map((item, index) => (
              <div key={index} className={styles.achievementItem}>
                <div className={styles.achievementDot} />
                <div>
                  <span className={styles.achievementLabel}>{item.label}</span>
                  <span className={styles.achievementDesc}>{item.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

const AboutUs = () => {
  const { language } = useLanguage()

  return (
    <AboutProvider language={language}>
      <AboutContent />
    </AboutProvider>
  )
}

export default AboutUs
