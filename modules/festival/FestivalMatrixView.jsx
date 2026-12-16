'use client'

import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Ban, CheckCircle2, Info, Lock, X } from 'lucide-react'
import styles from './festivalMatrix.module.css'

const KIND_LABEL = {
  booth: 'غرفه',
  corridor: 'راهرو',
  wall: 'دیوار',
  office: 'دفتر مدیریت',
  security: 'انتظامات',
  entrance: 'ورودی',
  exit: 'خروجی',
}

const STATUS_NOTICE = {
  1: {
    tone: 'reserved',
    Icon: Lock,
    title: 'این غرفه رزرو شده است',
    text: 'غرفه انتخابی شما در حال حاضر در وضعیت رزرو است و امکان ثبت درخواست جدید برای آن وجود ندارد. لطفاً یک غرفه آزاد (سبز) انتخاب کنید.',
  },
  2: {
    tone: 'confirmed',
    Icon: CheckCircle2,
    title: 'این غرفه قطعی شده است',
    text: 'این غرفه به‌صورت قطعی واگذار شده و دیگر قابل رزرو نیست. از میان غرفه‌های آزاد یکی را انتخاب کنید.',
  },
  3: {
    tone: 'blocked',
    Icon: Ban,
    title: 'این غرفه غیرقابل فروش است',
    text: 'این غرفه برای فروش یا رزرو در دسترس نیست. لطفاً غرفه دیگری را انتخاب کنید.',
  },
}

function cellKindOf(cell) {
  if (!cell || cell.empty) return null
  return cell.cell_kind || 'booth'
}

function getCellColorClass(cell) {
  if (!cell || cell.empty) return styles.cellEmpty
  const kind = cellKindOf(cell)
  if (kind === 'corridor') return styles.cellCorridor
  if (kind === 'wall') return styles.cellWall
  if (kind === 'office') return styles.cellOffice
  if (kind === 'security') return styles.cellSecurity
  if (kind === 'entrance') return styles.cellEntrance
  if (kind === 'exit') return styles.cellExit
  if (cell.status === 0) return styles.cellFree
  if (cell.status === 1) return styles.cellReserved
  if (cell.status === 2) return styles.cellConfirmed
  if (cell.status === 3) return styles.cellUnavailable
  return styles.cellEmpty
}

function getCellTitle(cell, rowIndex, colIndex) {
  if (!cell || cell.empty) {
    return `موقعیت: (${colIndex}, ${rowIndex})\nوضعیت: تعریف‌نشده`
  }
  const kind = cellKindOf(cell)
  const kindLabel = KIND_LABEL[kind] || 'غرفه'
  if (kind !== 'booth') {
    return `${kindLabel}: ${cell.name}\nموقعیت: (${colIndex}, ${rowIndex})`
  }
  const statusText = {
    0: 'آزاد - قابل رزرو',
    1: 'رزرو شده',
    2: 'قطعی شده',
    3: 'غیرقابل فروش',
  }[cell.status]
  return `غرفه: ${cell.name}\nموقعیت: (${colIndex}, ${rowIndex})\nوضعیت: ${statusText}\nقیمت: ${cell.price ? `${cell.price} تومان` : 'تعیین نشده'}`
}

function getCellBadge(cell) {
  const kind = cellKindOf(cell)
  if (kind === 'wall') return ''
  if (kind === 'corridor') return 'ر'
  if (kind === 'office') return 'م'
  if (kind === 'security') return 'ا'
  if (kind === 'entrance') return 'و'
  if (kind === 'exit') return 'خ'
  if (cell.status === 1) return 'R'
  if (cell.status === 2) return 'C'
  return ''
}

function BoothStatusNotice({ notice, onClose }) {
  const { tone, Icon, title, text, booth } = notice

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return createPortal(
    <div
      className={styles.noticeOverlay}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.()
      }}
    >
      <div
        className={`${styles.noticeDialog} ${styles[`notice_${tone}`] || ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="fest-booth-notice-title"
      >
        <button
          type="button"
          className={styles.noticeClose}
          onClick={onClose}
          aria-label="بستن"
        >
          <X size={15} strokeWidth={2.3} />
        </button>

        <div className={styles.noticeIconWrap} aria-hidden>
          <Icon size={26} strokeWidth={2.1} />
        </div>

        <h3 id="fest-booth-notice-title" className={styles.noticeTitle}>
          {title}
        </h3>

        {booth?.name ? (
          <p className={styles.noticeBooth}>
            <Info size={13} strokeWidth={2.2} aria-hidden />
            <span>{booth.name}</span>
            {booth.price != null && booth.price !== '' ? (
              <em>
                {Number(booth.price).toLocaleString('fa-IR')} تومان
              </em>
            ) : null}
          </p>
        ) : null}

        <p className={styles.noticeText}>{text}</p>

        <button type="button" className={styles.noticeBtn} onClick={onClose}>
          متوجه شدم
        </button>
      </div>
    </div>,
    document.body,
  )
}

export default function FestivalMatrixView({
  matrix,
  width,
  height,
  onRoomSelect,
  variant = 'default',
}) {
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [notice, setNotice] = useState(null)
  const isWidget = variant === 'widget'
  let freeMarked = false

  const handleCellClick = (cell) => {
    if (!cell || cell.empty) return
    const kind = cellKindOf(cell)
    if (kind !== 'booth') return

    if (cell.status === 0) {
      setSelectedRoom(cell)
      setNotice(null)
      if (onRoomSelect) onRoomSelect(cell)
      return
    }

    const meta = STATUS_NOTICE[cell.status]
    if (meta) {
      setNotice({ ...meta, booth: cell })
    }
  }

  return (
    <div
      className={`${styles.matrixContainer} ${isWidget ? styles.matrixContainerWidget : ''}`}
      data-tour="fest-matrix-wrap"
    >
      <div
        className={`${styles.matrixGrid} ${isWidget ? styles.matrixGridWidget : ''}`}
        data-tour="fest-matrix"
        style={{
          gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${height}, minmax(0, 1fr))`,
        }}
      >
        {matrix.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            const bookable =
              cell &&
              !cell.empty &&
              cellKindOf(cell) === 'booth' &&
              cell.status === 0
            const clickable =
              cell &&
              !cell.empty &&
              cellKindOf(cell) === 'booth' &&
              (cell.status === 0 ||
                cell.status === 1 ||
                cell.status === 2 ||
                cell.status === 3)
            const markFree = bookable && !freeMarked
            if (markFree) freeMarked = true
            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={`${styles.matrixCell} ${isWidget ? styles.matrixCellWidget : ''} ${getCellColorClass(cell)} ${
                  selectedRoom?.id === cell?.id ? styles.cellSelected : ''
                }`}
                data-tour={markFree ? 'fest-cell-free' : undefined}
                title={getCellTitle(cell, rowIndex, colIndex)}
                onClick={() => handleCellClick(cell)}
                style={{ cursor: clickable ? 'pointer' : 'default' }}
              >
                {cell && !cell.empty && cellKindOf(cell) !== 'wall' ? (
                  <>
                    {getCellBadge(cell) ? (
                      <span className={styles.cellIndicator}>{getCellBadge(cell)}</span>
                    ) : null}
                    <span className={styles.cellName}>{cell.name}</span>
                  </>
                ) : null}
              </div>
            )
          }),
        )}
      </div>

      <div
        className={`${styles.legend} ${isWidget ? styles.legendWidget : ''}`}
        data-tour="fest-legend"
      >
        <div className={styles.legendItem}>
          <div className={`${styles.legendColor} ${styles.cellFree}`} />
          <span>آزاد</span>
        </div>
        <div className={styles.legendItem}>
          <div className={`${styles.legendColor} ${styles.cellReserved}`} />
          <span>رزرو</span>
        </div>
        <div className={styles.legendItem}>
          <div className={`${styles.legendColor} ${styles.cellConfirmed}`} />
          <span>قطعی</span>
        </div>
        <div className={styles.legendItem}>
          <div className={`${styles.legendColor} ${styles.cellWall}`} />
          <span>دیوار</span>
        </div>
        <div className={styles.legendItem}>
          <div className={`${styles.legendColor} ${styles.cellOffice}`} />
          <span>دفتر</span>
        </div>
        <div className={styles.legendItem}>
          <div className={`${styles.legendColor} ${styles.cellSecurity}`} />
          <span>انتظامات</span>
        </div>
      </div>

      {notice ? (
        <BoothStatusNotice notice={notice} onClose={() => setNotice(null)} />
      ) : null}
    </div>
  )
}
