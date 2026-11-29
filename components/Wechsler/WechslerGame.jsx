'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Sparkles, Trophy, Eraser } from 'lucide-react'
import MatrixBoard from './MatrixBoard'
import { cloneGrid, emptyGrid, gridSizeOf, sameView } from './matrixTypes'
import { loadQuestions } from './wechslerBattery'
import styles from './WechslerGame.module.css'

const PHASE = { INTRO: 'intro', PLAY: 'play', WIN: 'win' }
const CELEBRATE_MS = 1150

const PIXEL_COLORS = [
  '#fef08a',
  '#4ade80',
  '#38bdf8',
  '#fb7185',
  '#f97316',
  '#a78bfa',
  '#f8fafc',
]

function makePixels(count = 48) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35
    const dist = 38 + Math.random() * 58
    return {
      id: `${i}-${Math.random().toString(36).slice(2, 6)}`,
      color: PIXEL_COLORS[i % PIXEL_COLORS.length],
      size: 6 + Math.floor(Math.random() * 10),
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist - 8,
      delay: Math.random() * 0.18,
      spin: (Math.random() > 0.5 ? 1 : -1) * (120 + Math.random() * 220),
    }
  })
}

function PixelBurst({ pixels, label }) {
  return (
    <div className={styles.burst} aria-live="polite">
      <div className={styles.burstFlash} />
      <div className={styles.burstRing} />
      <div className={styles.burstGrid} />
      <div className={styles.burstCore}>
        {pixels.map((p) => (
          <span
            key={p.id}
            className={styles.pixel}
            style={{
              '--dx': `${p.x}vmin`,
              '--dy': `${p.y}vmin`,
              '--sz': `${p.size}px`,
              '--c': p.color,
              '--d': `${p.delay}s`,
              '--spin': `${p.spin}deg`,
            }}
          />
        ))}
      </div>
      <p className={styles.burstLabel}>{label}</p>
    </div>
  )
}

export default function WechslerGame() {
  const [phase, setPhase] = useState(PHASE.INTRO)
  const [questions, setQuestions] = useState([])
  const [qi, setQi] = useState(0)
  const [answer, setAnswer] = useState(() => emptyGrid(2))
  const [ansRot, setAnsRot] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [streak, setStreak] = useState(0)
  const [celebrating, setCelebrating] = useState(false)
  const [pixels, setPixels] = useState([])
  const celebratedIdRef = useRef(null)
  const advanceTimerRef = useRef(null)

  useEffect(() => {
    setQuestions(loadQuestions())
  }, [])

  const q = questions[qi]
  const qSize = gridSizeOf(q)
  const progress = questions.length
    ? Math.round((qi / questions.length) * 100)
    : 0

  useEffect(() => {
    if (!q) return
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current)
      advanceTimerRef.current = null
    }
    setCelebrating(false)
    setPixels([])
    setAnswer(emptyGrid(qSize))
    setAnsRot(0)
    setFeedback('')
  }, [qi, qSize, q?.id])

  const isCorrect = useMemo(() => {
    if (!q) return false
    return sameView(q.grid, q.rotation, answer, ansRot)
  }, [q, answer, ansRot])

  useEffect(() => {
    if (phase !== PHASE.PLAY || !q || !isCorrect) return undefined
    if (celebratedIdRef.current === q.id) return undefined

    celebratedIdRef.current = q.id
    setCelebrating(true)
    setPixels(makePixels(52))
    setFeedback('درست بود!')
    setStreak((s) => s + 1)

    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null
      if (qi >= questions.length - 1) {
        setPhase(PHASE.WIN)
        setCelebrating(false)
        return
      }
      setQi((n) => n + 1)
    }, CELEBRATE_MS)

    return undefined
  }, [isCorrect, phase, q, qi, questions.length])

  useEffect(
    () => () => {
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current)
    },
    [],
  )

  function start() {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current)
      advanceTimerRef.current = null
    }
    celebratedIdRef.current = null
    setCelebrating(false)
    setPixels([])
    setPhase(PHASE.PLAY)
    setQi(0)
    setAnsRot(0)
    setFeedback('')
    setStreak(0)
    const first = questions[0]
    setAnswer(emptyGrid(gridSizeOf(first)))
  }

  function paint(r, c, type) {
    if (celebrating) return
    setAnswer((prev) => {
      const next = cloneGrid(prev)
      next[r][c] = type
      return next
    })
    setFeedback('')
  }

  function clearAnswer() {
    if (celebrating) return
    setAnswer(emptyGrid(qSize))
    setFeedback('')
  }

  if (phase === PHASE.INTRO) {
    return (
      <div className={styles.page}>
        <div className={styles.intro}>
          <p className={styles.brand}>MATRIX WECHSLER</p>
          <h1>بازی الگوی ۲×۲ تا ۶×۶</h1>
          <p>
            از مربع کوچک شروع کن و کم‌کم بزرگ‌تر می‌شود. الگو را ببین، صفحهٔ پاسخ را بچرخان
            (۴۵ درجه)، خانه‌ها را عین سؤال رنگ کن. با پاسخ درست، خودکار می‌روی مرحله بعد.
          </p>
          <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
            {questions.length} مرحله آماده است · ۲×۲ → ۳×۳ → ۴×۴ → ۵×۵ → ۶×۶
          </p>
          <button type="button" className={styles.btn} onClick={start}>
            <Sparkles size={16} strokeWidth={2.3} />
            شروع بازی
          </button>
        </div>
      </div>
    )
  }

  if (phase === PHASE.WIN) {
    return (
      <div className={styles.page}>
        <div className={styles.win}>
          <Trophy size={48} color="#fbbf24" strokeWidth={1.7} />
          <h1>همه مراحل تمام شد!</h1>
          <p style={{ color: '#cbd5e1' }}>الگوها را مثل یک استاد بازسازی کردی.</p>
          <div className={styles.footer}>
            <button type="button" className={styles.btn} onClick={start}>
              بازی دوباره
            </button>
            <button
              type="button"
              className={styles.btnGhost}
              onClick={() => setPhase(PHASE.INTRO)}
            >
              صفحه اول
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!q) {
    return (
      <div className={styles.page}>
        <div className={styles.intro}>
          <h1>سؤالی نیست</h1>
          <p>از مدیریت آزمون وکسلر یک الگو بساز.</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`${styles.page} ${celebrating ? styles.pageGlow : ''}`}>
      {celebrating ? (
        <PixelBurst pixels={pixels} label="درست بود!" />
      ) : null}

      <div className={styles.inner}>
        <div className={styles.topBar}>
          <p className={styles.brand}>MATRIX WECHSLER</p>
          <div className={styles.hud}>
            <span className={styles.chip}>
              مرحله {qi + 1}/{questions.length}
            </span>
            <span className={styles.chip}>
              {qSize}×{qSize}
            </span>
            <span className={styles.chip}>{q.title || 'بدون عنوان'}</span>
            <span className={styles.chip}>کمبو ×{streak}</span>
          </div>
        </div>

        <div className={styles.xp}>
          <i style={{ width: `${progress}%` }} />
        </div>

        <div className={styles.arena}>
          <section className={`${styles.panel} ${styles.panelAsk}`}>
            <h2>الگو</h2>
            <div className={styles.centerBoard}>
              <MatrixBoard
                grid={q.grid}
                rotation={q.rotation}
                interactive={false}
              />
            </div>
          </section>

          <section
            className={`${styles.panel} ${styles.panelAns} ${
              celebrating ? styles.panelWin : ''
            }`}
          >
            <h2>پاسخ</h2>
            <div className={styles.centerBoard}>
              <MatrixBoard
                grid={answer}
                rotation={ansRot}
                interactive={!celebrating}
                onPaint={paint}
                onRotate={celebrating ? undefined : setAnsRot}
              />
            </div>
          </section>
        </div>

        <p
          className={`${styles.msg} ${
            celebrating ? styles.ok : feedback ? styles.bad : ''
          }`}
        >
          {celebrating
            ? 'درست بود! مرحله بعد…'
            : feedback || 'الگو و زاویه را عین سؤال بساز'}
        </p>

        <div className={styles.footer}>
          <button
            type="button"
            className={styles.btnGhost}
            onClick={clearAnswer}
            disabled={celebrating}
          >
            <Eraser size={15} strokeWidth={2.3} />
            پاک کردن پاسخ
          </button>
        </div>
      </div>
    </div>
  )
}
