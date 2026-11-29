'use client'

import React, { useEffect, useState } from 'react'
import { RotateCcw, RotateCw, X } from 'lucide-react'
import {
  CELL,
  PALETTE,
  TRI_CYCLE,
  RECT_CYCLE,
  cellMaxPx,
  gridSizeOf,
  isRectCell,
  isTriCell,
  normAngle,
} from './matrixTypes'
import styles from './MatrixBoard.module.css'

const FILL = {
  [CELL.EMPTY]: styles.fillEmpty,
  [CELL.WHITE]: styles.fillWhite,
  [CELL.RED]: styles.fillRed,
  [CELL.TRI_NW_RED]: styles.fillTriNwRed,
  [CELL.TRI_NW_WHITE]: styles.fillTriNwWhite,
  [CELL.TRI_NE_RED]: styles.fillTriNeRed,
  [CELL.TRI_NE_WHITE]: styles.fillTriNeWhite,
  [CELL.RECT_H_TOP_RED]: styles.fillRectHTopRed,
  [CELL.RECT_H_TOP_WHITE]: styles.fillRectHTopWhite,
  [CELL.RECT_V_LEFT_RED]: styles.fillRectVLeftRed,
  [CELL.RECT_V_LEFT_WHITE]: styles.fillRectVLeftWhite,
}

function cellClass(type) {
  return `${styles.cell} ${FILL[type] || styles.fillEmpty}`
}

export function CellSwatch({ type }) {
  return <span className={`${styles.swatch} ${FILL[type] || styles.fillEmpty}`} />
}

function Face({ type, className = '', style }) {
  return (
    <span
      className={`${className} ${FILL[type] || styles.fillEmpty}`}
      style={style}
    />
  )
}

function cycleIndex(type, cycle, fallback = 0) {
  const i = cycle.indexOf(type)
  return i >= 0 ? i : fallback
}

function draftFromCurrent(type) {
  if (isTriCell(type)) {
    return { tri: cycleIndex(type, TRI_CYCLE), rect: 0 }
  }
  if (isRectCell(type)) {
    return { tri: 0, rect: cycleIndex(type, RECT_CYCLE) }
  }
  return { tri: 0, rect: 0 }
}

/**
 * تخته n×n — کلیک روی خانه → دیالوگ انتخاب شکل
 */
export default function MatrixBoard({
  grid,
  rotation = 0,
  interactive = false,
  brush = CELL.RED,
  onPaint,
  onRotate,
  showPalette = false,
  onBrushChange,
}) {
  const n = gridSizeOf(grid)
  const angle = normAngle(rotation)
  const [pick, setPick] = useState(null) // { r, c }
  const [triStep, setTriStep] = useState(0)
  const [rectStep, setRectStep] = useState(0)

  useEffect(() => {
    if (!pick) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setPick(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pick])

  function openPicker(r, c) {
    if (!interactive || !onPaint) return
    const current = grid?.[r]?.[c]
    const draft = draftFromCurrent(current)
    setTriStep(draft.tri)
    setRectStep(draft.rect)
    setPick({ r, c })
  }

  function choose(type) {
    if (!pick || !onPaint) return
    onPaint(pick.r, pick.c, type)
    if (onBrushChange) onBrushChange(type)
    setPick(null)
  }

  function turn(delta) {
    if (!onRotate) return
    onRotate(normAngle(angle + delta))
  }

  function spinTri(dir) {
    setTriStep((s) => (s + dir + 4) % 4)
  }

  function spinRect(dir) {
    setRectStep((s) => (s + dir + 4) % 4)
  }

  const currentType =
    pick && grid?.[pick.r]?.[pick.c] != null ? grid[pick.r][pick.c] : null

  const triType = TRI_CYCLE[triStep]
  const rectType = RECT_CYCLE[rectStep]

  return (
    <div
      className={`${styles.wrap} ${interactive ? styles.interactive : ''}`}
      style={{ '--n': n, '--cell-max': `${cellMaxPx(n)}px` }}
    >
      <div className={styles.stage}>
        <div className={styles.orbit}>
          <div
            className={styles.rotor}
            style={{ transform: `rotate(${angle}deg)` }}
          >
            <div
              className={styles.board}
              role="grid"
              aria-label={`صفحه ${n} در ${n}`}
            >
              {grid.map((row, r) =>
                row.map((cell, c) => (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    className={cellClass(cell)}
                    aria-label={`خانه ${r + 1}-${c + 1}`}
                    onClick={() => openPicker(r, c)}
                    disabled={!interactive}
                  />
                )),
              )}
            </div>
          </div>
        </div>
      </div>

      {onRotate ? (
        <div className={styles.rotateBar}>
          <button
            type="button"
            className={styles.rotBtn}
            onClick={() => turn(-45)}
            aria-label="چرخش منفی ۴۵ درجه"
          >
            <RotateCcw size={15} strokeWidth={2.3} />
          </button>
          <span className={styles.angle}>{angle}°</span>
          <button
            type="button"
            className={styles.rotBtn}
            onClick={() => turn(45)}
            aria-label="چرخش مثبت ۴۵ درجه"
          >
            <RotateCw size={15} strokeWidth={2.3} />
          </button>
        </div>
      ) : null}

      {showPalette && onBrushChange ? (
        <div className={styles.tools} role="toolbar" aria-label="قلم رنگ">
          {PALETTE.map((p) => (
            <button
              key={p.id}
              type="button"
              title={p.label}
              aria-label={p.label}
              className={`${styles.toolBtn} ${brush === p.id ? styles.toolOn : ''}`}
              onClick={() => onBrushChange(p.id)}
            >
              <CellSwatch type={p.id} />
            </button>
          ))}
        </div>
      ) : null}

      {pick ? (
        <div
          className={styles.backdrop}
          role="presentation"
          onClick={() => setPick(null)}
        >
          <div
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            aria-label="انتخاب شکل مربع"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.dialogHead}>
              <h3>کدام مربع؟</h3>
              <button
                type="button"
                className={styles.closeBtn}
                aria-label="بستن"
                onClick={() => setPick(null)}
              >
                <X size={16} strokeWidth={2.3} />
              </button>
            </div>

            <div className={styles.pickerSimple}>
              <div className={styles.pickSlot}>
                <button
                  type="button"
                  className={`${styles.pickSquare} ${
                    currentType === CELL.EMPTY ? styles.pickOn : ''
                  }`}
                  onClick={() => choose(CELL.EMPTY)}
                  aria-label="خالی مشکی"
                >
                  <Face type={CELL.EMPTY} className={styles.pickFace} />
                </button>
                <span className={styles.pickLabel}>خالی</span>
              </div>

              <div className={styles.pickSlot}>
                <button
                  type="button"
                  className={`${styles.pickSquare} ${
                    currentType === CELL.WHITE ? styles.pickOn : ''
                  }`}
                  onClick={() => choose(CELL.WHITE)}
                  aria-label="سفید"
                >
                  <Face type={CELL.WHITE} className={styles.pickFace} />
                </button>
                <span className={styles.pickLabel}>سفید</span>
              </div>

              <div className={styles.pickSlot}>
                <button
                  type="button"
                  className={`${styles.pickSquare} ${
                    currentType === CELL.RED ? styles.pickOn : ''
                  }`}
                  onClick={() => choose(CELL.RED)}
                  aria-label="قرمز"
                >
                  <Face type={CELL.RED} className={styles.pickFace} />
                </button>
                <span className={styles.pickLabel}>قرمز</span>
              </div>

              <div className={styles.pickSlot}>
                <div
                  className={`${styles.pickSquare} ${styles.pickSquareSpin} ${
                    isTriCell(currentType) ? styles.pickOn : ''
                  }`}
                >
                  <button
                    type="button"
                    className={styles.pickFaceBtn}
                    onClick={() => choose(triType)}
                    aria-label="اعمال نصف مثلثی"
                  >
                    <span className={styles.pickSpinStage}>
                      <Face
                        type={CELL.TRI_NW_RED}
                        className={styles.pickFace}
                        style={{ transform: `rotate(${triStep * 90}deg)` }}
                      />
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`${styles.spinFab} ${styles.spinFabL}`}
                    aria-label="چرخش مثلث منفی"
                    onClick={() => spinTri(-1)}
                  >
                    <RotateCcw size={13} strokeWidth={2.4} />
                  </button>
                  <button
                    type="button"
                    className={`${styles.spinFab} ${styles.spinFabR}`}
                    aria-label="چرخش مثلث مثبت"
                    onClick={() => spinTri(1)}
                  >
                    <RotateCw size={13} strokeWidth={2.4} />
                  </button>
                </div>
                <span className={styles.pickLabel}>مثلثی</span>
              </div>

              <div className={styles.pickSlot}>
                <div
                  className={`${styles.pickSquare} ${styles.pickSquareSpin} ${
                    isRectCell(currentType) ? styles.pickOn : ''
                  }`}
                >
                  <button
                    type="button"
                    className={styles.pickFaceBtn}
                    onClick={() => choose(rectType)}
                    aria-label="اعمال نصف مستطیلی"
                  >
                    <span className={styles.pickSpinStage}>
                      <Face
                        type={CELL.RECT_H_TOP_RED}
                        className={styles.pickFace}
                        style={{ transform: `rotate(${rectStep * 90}deg)` }}
                      />
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`${styles.spinFab} ${styles.spinFabL}`}
                    aria-label="چرخش مستطیل منفی"
                    onClick={() => spinRect(-1)}
                  >
                    <RotateCcw size={13} strokeWidth={2.4} />
                  </button>
                  <button
                    type="button"
                    className={`${styles.spinFab} ${styles.spinFabR}`}
                    aria-label="چرخش مستطیل مثبت"
                    onClick={() => spinRect(1)}
                  >
                    <RotateCw size={13} strokeWidth={2.4} />
                  </button>
                </div>
                <span className={styles.pickLabel}>مستطیلی</span>
              </div>
            </div>

            <p className={styles.dialogHint}>
              روی مربع بزن · مثلثی و مستطیلی را با فلش‌ها بچرخان
            </p>
          </div>
        </div>
      ) : null}
    </div>
  )
}
