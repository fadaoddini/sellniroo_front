'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { formatTomanGrouped } from '@/utils/marketplaceMoney'
import styles from './PriceRangeSlider.module.css'

/**
 * اسلایدر دو‌دستگیره‌ای محدوده قیمت (تومان)
 * value = { min, max } — اگر ۰ باشند یعنی بدون محدودیت (کل بازه)
 */
export default function PriceRangeSlider({
  boundMin = 0,
  boundMax = 0,
  valueMin = 0,
  valueMax = 0,
  onChange,
  onCommit,
  step,
}) {
  const lo = Math.max(0, Number(boundMin) || 0)
  const hiRaw = Math.max(lo, Number(boundMax) || 0)
  const hi = hiRaw > lo ? hiRaw : lo + 1_000_000

  const resolvedStep = useMemo(() => {
    if (step && step > 0) return step
    const span = hi - lo
    if (span <= 1_000_000) return 10_000
    if (span <= 20_000_000) return 100_000
    if (span <= 100_000_000) return 500_000
    return 1_000_000
  }, [hi, lo, step])

  const clamp = (n) => {
    const snapped = Math.round(n / resolvedStep) * resolvedStep
    return Math.min(hi, Math.max(lo, snapped))
  }

  const currentMin =
    valueMin && valueMin > lo ? clamp(valueMin) : lo
  const currentMax =
    valueMax && valueMax < hi && valueMax > 0 ? clamp(valueMax) : hi

  const [localMin, setLocalMin] = useState(currentMin)
  const [localMax, setLocalMax] = useState(currentMax)
  const dragging = useRef(false)

  useEffect(() => {
    if (dragging.current) return
    setLocalMin(currentMin)
    setLocalMax(currentMax)
  }, [currentMin, currentMax])

  const pct = (v) => ((v - lo) / (hi - lo || 1)) * 100
  const leftPct = pct(Math.min(localMin, localMax))
  const rightPct = pct(Math.max(localMin, localMax))

  const emit = (minV, maxV, commit = false) => {
    const nextMin = minV <= lo ? 0 : minV
    const nextMax = maxV >= hi ? 0 : maxV
    onChange?.({ min: nextMin, max: nextMax })
    if (commit) onCommit?.({ min: nextMin, max: nextMax })
  }

  const onMinInput = (e) => {
    dragging.current = true
    let next = Number(e.target.value)
    if (next > localMax) next = localMax
    setLocalMin(next)
    emit(next, localMax, false)
  }

  const onMaxInput = (e) => {
    dragging.current = true
    let next = Number(e.target.value)
    if (next < localMin) next = localMin
    setLocalMax(next)
    emit(localMin, next, false)
  }

  const endDrag = () => {
    dragging.current = false
    emit(localMin, localMax, true)
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.values}>
        <span>
          از <strong>{formatTomanGrouped(localMin)}</strong>
        </span>
        <span>
          تا <strong>{formatTomanGrouped(localMax)}</strong>
        </span>
      </div>

      <div className={styles.trackWrap} dir="ltr">
        <div className={styles.track} />
        <div
          className={styles.range}
          style={{
            left: `${leftPct}%`,
            width: `${Math.max(0, rightPct - leftPct)}%`,
          }}
        />
        <input
          type="range"
          className={styles.thumb}
          min={lo}
          max={hi}
          step={resolvedStep}
          value={localMin}
          onChange={onMinInput}
          onMouseUp={endDrag}
          onTouchEnd={endDrag}
          onBlur={endDrag}
          aria-label="حداقل قیمت"
        />
        <input
          type="range"
          className={`${styles.thumb} ${styles.thumbMax}`}
          min={lo}
          max={hi}
          step={resolvedStep}
          value={localMax}
          onChange={onMaxInput}
          onMouseUp={endDrag}
          onTouchEnd={endDrag}
          onBlur={endDrag}
          aria-label="حداکثر قیمت"
        />
      </div>

      <div className={styles.bounds} dir="ltr">
        <em>{formatTomanGrouped(lo)}</em>
        <em>{formatTomanGrouped(hi)}</em>
      </div>
    </div>
  )
}
