'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  cardBackgroundStyle,
  normalizeOrbitCarouselSettings,
  orbitCarouselCssVars,
} from '@/config/orbitCarouselWidgetSettings'
import { resolveMediaUrl } from '@/utils/imageUrl'
import styles from './OrbitCarousel.module.css'

function media(path) {
  return resolveMediaUrl(path) || ''
}

function angDist(deg) {
  const a = ((deg % 360) + 360) % 360
  return Math.min(a, 360 - a)
}

function clamp01(v) {
  return Math.min(1, Math.max(0, v))
}

/** نرم‌سازی لبه بین کارت‌های جلو و عقب */
function smoothstep(edge0, edge1, x) {
  if (edge0 === edge1) return x >= edge1 ? 1 : 0
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

/** فاصله لبه تا لبه ≈ gap → فاصله مرکز تا مرکز = عرض + gap */
function orbitForCardGap(cardWidth, gap, count) {
  const n = Math.max(3, count)
  const centerDist = Math.max(40, cardWidth + Math.max(0, gap))
  const denom = 2 * Math.sin(Math.PI / n)
  if (denom < 0.12) return Math.round(centerDist * n * 0.35)
  return Math.round(centerDist / denom)
}

function CardContent({ card, cfg, dim = 0 }) {
  const img = cfg.show_card_image && card.image ? media(card.image) : ''
  /* تاریکی فقط روی لایهٔ سایه — نه filter روی کل کارت (متن را تار می‌کند) */
  const shadeExtra =
    dim > 0.02
      ? {
          '--oc-dim': String(Math.min(0.55, dim * 0.55)),
        }
      : undefined
  return (
    <div
      className={`${styles.cardFace} ${img ? styles.cardFaceSplit : ''}`}
      style={{ ...cardBackgroundStyle(card, media), ...shadeExtra }}
    >
      {img ? (
        <div className={styles.cardMedia}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt="" />
        </div>
      ) : null}
      <div className={styles.cardShade} aria-hidden />
      <div className={styles.cardBody}>
        {cfg.show_card_title && card.title ? <h3>{card.title}</h3> : null}
        {cfg.show_card_desc && card.desc ? <p>{card.desc}</p> : null}
      </div>
    </div>
  )
}

export default function OrbitCarousel({ settings: raw = {} }) {
  const [isMobile, setIsMobile] = useState(false)
  const [angle, setAngle] = useState(0)
  const [hovering, setHovering] = useState(false)
  const [dragging, setDragging] = useState(false)
  const dragRef = useRef({ active: false, lastX: 0 })
  const angleRef = useRef(0)

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const mq = window.matchMedia('(max-width: 768px)')
    const apply = () => setIsMobile(!!mq.matches)
    apply()
    mq.addEventListener?.('change', apply)
    return () => mq.removeEventListener?.('change', apply)
  }, [])

  const cfg = useMemo(() => normalizeOrbitCarouselSettings(raw), [raw])
  const cssVars = useMemo(() => {
    const vars = orbitCarouselCssVars(cfg)
    if (cfg.section_bg_mode === 'image' && cfg.section_bg_image) {
      const url = media(cfg.section_bg_image)
      if (url) {
        vars['--oc-section-bg'] =
          `linear-gradient(180deg, rgba(5,7,15,0.55), rgba(5,7,15,0.72)), url(${url}) center / cover no-repeat`
      }
    }
    return vars
  }, [cfg])

  const cards = cfg.cards
  const n = cards.length
  const step = 360 / n
  const visibleFront = Math.min(Math.max(2, cfg.visible_front || 4), n)
  const showBack = cfg.show_back_cards !== false

  const paused =
    !cfg.auto_spin || dragging || (cfg.pause_on_hover && hovering)

  useEffect(() => {
    angleRef.current = angle
  }, [angle])

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const dir = cfg.reverse ? -1 : 1
    const degPerMs = 360 / (Math.max(6, cfg.speed_seconds) * 1000)

    const tick = (now) => {
      const dt = Math.min(48, now - last)
      last = now
      if (!paused) {
        angleRef.current = (angleRef.current + dir * degPerMs * dt) % 360
        setAngle(angleRef.current)
      }
      raf = window.requestAnimationFrame(tick)
    }
    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [paused, cfg.speed_seconds, cfg.reverse])

  useEffect(() => {
    const onMove = (e) => {
      if (!dragRef.current.active) return
      const x = e.touches?.[0]?.clientX ?? e.clientX
      const dx = x - dragRef.current.lastX
      dragRef.current.lastX = x
      angleRef.current = (angleRef.current + dx * 0.35) % 360
      setAngle(angleRef.current)
    }
    const onUp = () => {
      dragRef.current.active = false
      setDragging(false)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('touchmove', onMove, { passive: true })
    window.addEventListener('touchend', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onUp)
    }
  }, [])

  if ((isMobile && !cfg.show_on_mobile) || (!isMobile && !cfg.show_on_desktop)) {
    return null
  }

  const stageW = isMobile
    ? Math.min(
        cfg.stage_max_width,
        typeof window !== 'undefined' ? window.innerWidth - 24 : 360,
      )
    : cfg.stage_max_width

  const gap = Math.min(20, Math.max(0, Number(cfg.card_gap) || 20))
  const maxCardW = Math.floor(
    (stageW - gap * Math.max(0, visibleFront - 1)) / Math.max(1, visibleFront),
  )
  const cardW = Math.round(Math.min(cfg.card_width, Math.max(120, maxCardW)))

  const autoOrbit = orbitForCardGap(cardW, gap, n)
  const orbit = cfg.auto_orbit
    ? Math.round(autoOrbit * (isMobile ? 0.94 : 1))
    : Math.max(200, Math.round((isMobile ? 0.65 : 1) * cfg.orbit_radius))

  // مرز نرم برای «کارت‌های جلو»: تا نصفِ (visibleFront-1) گام از مرکز
  const frontHalf = Math.max(step * 0.55, ((visibleFront - 1) / 2) * step)
  const fadeStart = frontHalf * 0.72
  const fadeEnd = frontHalf * 1.28

  function startDrag(e) {
    const x = e.touches?.[0]?.clientX ?? e.clientX
    dragRef.current = { active: true, lastX: x }
    setDragging(true)
  }

  return (
    <section
      className={`${styles.shell} ${cfg.section_full ? styles.shellFull : ''}`}
      style={{
        ...cssVars,
        '--oc-card-w': `${cardW}px`,
        '--oc-card-h': `${isMobile ? Math.round(cfg.card_height * 0.9) : cfg.card_height}px`,
        '--oc-stage-max': `${stageW}px`,
      }}
      dir="rtl"
    >
      {(cfg.show_section_title && cfg.section_title) ||
      (cfg.show_section_subtitle && cfg.section_subtitle) ? (
        <header className={styles.head}>
          {cfg.show_section_title && cfg.section_title ? (
            <h2>{cfg.section_title}</h2>
          ) : null}
          {cfg.show_section_subtitle && cfg.section_subtitle ? (
            <p>{cfg.section_subtitle}</p>
          ) : null}
        </header>
      ) : null}

      <div className={styles.stageWrap}>
        <div
          className={`${styles.stage} ${paused ? styles.stagePaused : ''}`}
          onPointerDown={startDrag}
          onTouchStart={startDrag}
          role="presentation"
        >
          <div className={styles.ring}>
            {cards.map((card, i) => {
              const theta = i * step
              const world = ((angle + theta) % 360 + 360) % 360
              const dist = angDist(world)
              const facing = Math.cos((world * Math.PI) / 180)

              // 1 = کاملاً جلو · 0 = عقب — بدون قطع ناگهانی
              const frontT = 1 - smoothstep(fadeStart, fadeEnd, dist)
              const isFront = frontT > 0.92

              let opacity
              if (isFront) {
                /* کارت جلو همیشه کامل و تیز */
                opacity = 1
              } else if (showBack) {
                opacity = 0.78 + 0.22 * frontT
              } else {
                opacity = 0.05 + 0.95 * frontT
              }

              /* scale فقط برای کارت‌های کناری؛ جلو = 1 دقیق (بدون blur ساب‌پیکسل) */
              const scale = isFront ? 1 : 0.82 + 0.18 * frontT
              const yLift = isFront ? 0 : Math.round((1 - frontT) * 12)
              const interactive = frontT > 0.55
              const worldR = Math.round(world * 100) / 100

              const inner = (
                <CardContent
                  card={card}
                  cfg={cfg}
                  dim={isFront ? 0 : 1 - frontT}
                />
              )
              const commonStyle = {
                transform: [
                  `rotateY(${worldR}deg)`,
                  `translateZ(${orbit}px)`,
                  `rotateY(${-worldR}deg)`,
                  yLift ? `translateY(${yLift}px)` : null,
                  scale === 1 ? null : `scale(${scale.toFixed(3)})`,
                ]
                  .filter(Boolean)
                  .join(' '),
                opacity,
                zIndex: Math.round(120 + facing * 80 + frontT * 40),
                pointerEvents: interactive ? 'auto' : 'none',
              }

              const hoverProps = cfg.pause_on_hover
                ? {
                    onMouseEnter: () => setHovering(true),
                    onMouseLeave: () => setHovering(false),
                  }
                : null

              if (card.href) {
                return (
                  <Link
                    key={`oc-${i}-${card.title}`}
                    href={card.href}
                    className={styles.card}
                    style={commonStyle}
                    tabIndex={interactive ? 0 : -1}
                    {...hoverProps}
                  >
                    {inner}
                  </Link>
                )
              }

              return (
                <div
                  key={`oc-${i}-${card.title}`}
                  className={styles.card}
                  style={commonStyle}
                  {...hoverProps}
                >
                  {inner}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
