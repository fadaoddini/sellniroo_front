'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import axios from 'axios'
import {
  Building2,
  Check,
  CircleOff,
  DoorOpen,
  Eraser,
  LayoutGrid,
  Loader2,
  LogIn,
  LogOut,
  MousePointer2,
  Pencil,
  Plus,
  Shield,
  Square,
  SquareMousePointer,
  Tag,
  Triangle,
  Trash2,
  X,
} from 'lucide-react'
import Config from '@/config/config'
import styles from './festivalMatrix.module.css'

export const CELL_KINDS = [
  {
    id: 'booth',
    label: 'غرفه',
    hint: 'قابل رزرو',
    icon: LayoutGrid,
    tone: 'booth',
    defaultName: (c, r) => `غرفه ${c}-${r}`,
  },
  {
    id: 'corridor',
    label: 'راهرو',
    hint: 'مسیر عبور',
    icon: DoorOpen,
    tone: 'corridor',
    defaultName: () => 'راهرو',
  },
  {
    id: 'wall',
    label: 'دیوار',
    hint: 'مانع',
    icon: Square,
    tone: 'wall',
    defaultName: () => 'دیوار',
  },
  {
    id: 'office',
    label: 'دفتر',
    hint: 'مدیریت',
    icon: Building2,
    tone: 'office',
    defaultName: () => 'دفتر مدیریت',
  },
  {
    id: 'security',
    label: 'انتظامات',
    hint: 'ایستگاه',
    icon: Shield,
    tone: 'security',
    defaultName: () => 'انتظامات',
  },
  {
    id: 'entrance',
    label: 'ورودی',
    hint: 'ورود',
    icon: LogIn,
    tone: 'entrance',
    defaultName: () => 'ورودی',
  },
  {
    id: 'exit',
    label: 'خروجی',
    hint: 'خروج',
    icon: LogOut,
    tone: 'exit',
    defaultName: () => 'خروجی',
  },
]

const KIND_TONE_CLASS = {
  booth: 'toneBooth',
  corridor: 'toneCorridor',
  wall: 'toneWall',
  office: 'toneOffice',
  security: 'toneSecurity',
  entrance: 'toneEntrance',
  exit: 'toneExit',
}

const STATUS_OPTIONS = [
  { value: 0, label: 'آزاد', hint: 'قابل رزرو', tone: 'statusFree', icon: Check },
  { value: 1, label: 'رزرو', hint: 'موقت', tone: 'statusReserved', icon: Pencil },
  { value: 2, label: 'قطعی', hint: 'فروخته', tone: 'statusConfirmed', icon: Shield },
  { value: 3, label: 'مسدود', hint: 'غیرقابل فروش', tone: 'statusBlocked', icon: CircleOff },
]

/** جداکننده هزارگان برای عدد صحیح (بدون اعشار) */
function formatIntGrouped(value) {
  const raw = String(value ?? '')
    .split(/[.]/)[0]
    .replace(/[^\d]/g, '')
  if (!raw) return ''
  return raw.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

function parseIntGrouped(display) {
  const raw = String(display ?? '')
    .split(/[.]/)[0]
    .replace(/[^\d]/g, '')
  if (!raw) return ''
  return String(Number(raw))
}

/** متراژ: حداکثر یک رقم اعشار + جداکننده هزارگان */
function formatMetrajGrouped(value) {
  let s = String(value ?? '').replace(/[^\d.]/g, '')
  if (!s) return ''
  const firstDot = s.indexOf('.')
  if (firstDot !== -1) {
    s =
      s.slice(0, firstDot + 1) +
      s.slice(firstDot + 1).replace(/\./g, '').slice(0, 1)
  }
  const [intPart, decPart] = s.split('.')
  const intFormatted = (intPart || '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  if (decPart !== undefined) return `${intFormatted}.${decPart}`
  if (s.endsWith('.')) return `${intFormatted}.`
  return intFormatted
}

function parseMetrajGrouped(display) {
  let s = String(display ?? '').replace(/[^\d.]/g, '')
  if (!s || s === '.') return ''
  const firstDot = s.indexOf('.')
  if (firstDot !== -1) {
    s =
      s.slice(0, firstDot + 1) +
      s.slice(firstDot + 1).replace(/\./g, '').slice(0, 1)
  }
  if (s.endsWith('.')) return s
  const n = Number(s)
  if (Number.isNaN(n)) return ''
  return String(Math.round(n * 10) / 10)
}

const KIND_META = Object.fromEntries(CELL_KINDS.map((k) => [k.id, k]))

function cellKey(colIndex, rowIndex) {
  return `${colIndex},${rowIndex}`
}

function parseKey(key) {
  const [c, r] = String(key).split(',').map(Number)
  return { colIndex: c, rowIndex: r }
}

function emptyForm(kind = 'booth', colIndex = 0, rowIndex = 0) {
  const meta = KIND_META[kind] || CELL_KINDS[0]
  return {
    cell_kind: kind,
    name: meta.defaultName(colIndex, rowIndex),
    nabsh: kind === 'booth',
    metraj: kind === 'booth' ? '' : '0',
    description: '',
    price: kind === 'booth' ? '' : '0',
    is_label: false,
    status: kind === 'booth' ? 0 : 3,
  }
}

function getAuthHeaders() {
  const token =
    typeof localStorage !== 'undefined'
      ? localStorage.getItem('accessToken')
      : null
  return token ? { Authorization: `Bearer ${token}` } : {}
}

function cellKindOf(cell) {
  if (!cell || cell.empty) return null
  return cell.cell_kind || 'booth'
}

function getCellColorClass(cell, stylesMap) {
  if (!cell || cell.empty) return stylesMap.cellEmpty
  const kind = cellKindOf(cell)
  if (kind === 'corridor') return stylesMap.cellCorridor
  if (kind === 'wall') return stylesMap.cellWall
  if (kind === 'office') return stylesMap.cellOffice
  if (kind === 'security') return stylesMap.cellSecurity
  if (kind === 'entrance') return stylesMap.cellEntrance
  if (kind === 'exit') return stylesMap.cellExit
  if (cell.status === 0) return stylesMap.cellFree
  if (cell.status === 1) return stylesMap.cellReserved
  if (cell.status === 2) return stylesMap.cellConfirmed
  if (cell.status === 3) return stylesMap.cellUnavailable
  return stylesMap.cellEmpty
}

function getCellTitle(cell, rowIndex, colIndex, multiMode) {
  if (multiMode) {
    if (!cell || cell.empty) {
      return `موقعیت: (${colIndex}, ${rowIndex})\nکلیک/کشیدن برای انتخاب چندتایی`
    }
    const kindLabel = KIND_META[cellKindOf(cell)]?.label || 'غرفه'
    return `${kindLabel}: ${cell.name}\nکلیک برای انتخاب — دابل‌کلیک برای جزئیات`
  }
  if (!cell || cell.empty) {
    return `موقعیت: (${colIndex}, ${rowIndex})\nوضعیت: تعریف‌نشده\n(کلیک برای تعیین نوع سلول)`
  }
  const kindLabel = KIND_META[cellKindOf(cell)]?.label || 'غرفه'
  return `${kindLabel}: ${cell.name}\nموقعیت: (${colIndex}, ${rowIndex})\nوضعیت: ${cell.status_display || cell.status}\nقیمت: ${cell.price ?? '—'} تومان`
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

function buildRoomPayload(kind, colIndex, rowIndex, festivalId, extras = {}) {
  const meta = KIND_META[kind] || CELL_KINDS[0]
  const isBooth = kind === 'booth'
  const metrajRaw =
    extras.metraj === '' || extras.metraj == null
      ? '0'
      : String(extras.metraj).replace(/\.+$/, '')
  const priceRaw =
    extras.price === '' || extras.price == null
      ? '0'
      : String(extras.price).replace(/[^\d]/g, '') || '0'

  return {
    cell_kind: kind,
    name:
      String(extras.name || '').trim() || meta.defaultName(colIndex, rowIndex),
    nabsh: isBooth ? !!extras.nabsh : false,
    metraj: metrajRaw || '0',
    description: extras.description || '',
    price: priceRaw,
    is_label: isBooth ? !!extras.is_label : false,
    status: isBooth ? Number(extras.status) || 0 : 3,
    w_i: colIndex,
    h_i: rowIndex,
    festival: festivalId,
  }
}

export default function FestivalMatrix({
  matrix,
  width,
  height,
  festivalId,
  onRoomAdded,
  onRoomClick,
  fillWidth = false,
}) {
  const [selectedCell, setSelectedCell] = useState(null)
  const [showDialog, setShowDialog] = useState(false)
  const [formData, setFormData] = useState(() => emptyForm())
  const [reservationInfo, setReservationInfo] = useState(null)
  const [loading, setLoading] = useState(false)
  const [reservationLoading, setReservationLoading] = useState(false)
  const [formError, setFormError] = useState('')
  const [bulkMsg, setBulkMsg] = useState('')
  const [bulkErr, setBulkErr] = useState('')

  const [multiMode, setMultiMode] = useState(false)
  const [pickedKeys, setPickedKeys] = useState(() => new Set())
  const [bulkKind, setBulkKind] = useState('wall')
  const paintingRef = useRef(false)
  const paintAddRef = useRef(true)

  const isBooth = formData.cell_kind === 'booth'
  const isEdit = !!(selectedCell?.cell && !selectedCell.cell.empty)
  const kindMeta = KIND_META[formData.cell_kind] || CELL_KINDS[0]
  const pickedCount = pickedKeys.size

  const fetchReservationInfo = async (roomId) => {
    if (!roomId) return
    setReservationLoading(true)
    try {
      const response = await axios.get(
        Config.endpoints.festival.reservationInfo(roomId),
        { headers: getAuthHeaders() },
      )
      setReservationInfo(response.data)
    } catch {
      setReservationInfo(null)
    } finally {
      setReservationLoading(false)
    }
  }

  const openDetail = useCallback(
    async (cell, rowIndex, colIndex) => {
      setFormError('')
      setBulkMsg('')
      setBulkErr('')
      if (cell && !cell.empty) {
        const kind = cellKindOf(cell) || 'booth'
        setFormData({
          cell_kind: kind,
          name: cell.name || '',
          nabsh: cell.nabsh !== undefined ? cell.nabsh : kind === 'booth',
          metraj: parseMetrajGrouped(cell.metraj ?? ''),
          description: cell.description || '',
          price: parseIntGrouped(cell.price ?? ''),
          is_label: !!cell.is_label,
          status: cell.status ?? (kind === 'booth' ? 0 : 3),
        })
        if (kind === 'booth' && (cell.status === 1 || cell.status === 2)) {
          await fetchReservationInfo(cell.id)
          if (typeof onRoomClick === 'function') onRoomClick(cell)
        } else {
          setReservationInfo(null)
        }
      } else {
        setFormData(emptyForm('booth', colIndex, rowIndex))
        setReservationInfo(null)
      }
      setSelectedCell({ cell, rowIndex, colIndex })
      setShowDialog(true)
    },
    [onRoomClick],
  )

  const togglePick = useCallback((colIndex, rowIndex, forceAdd) => {
    const key = cellKey(colIndex, rowIndex)
    setPickedKeys((prev) => {
      const next = new Set(prev)
      const has = next.has(key)
      if (forceAdd === true) next.add(key)
      else if (forceAdd === false) next.delete(key)
      else if (has) next.delete(key)
      else next.add(key)
      return next
    })
  }, [])

  useEffect(() => {
    const endPaint = () => {
      paintingRef.current = false
    }
    window.addEventListener('mouseup', endPaint)
    window.addEventListener('touchend', endPaint)
    return () => {
      window.removeEventListener('mouseup', endPaint)
      window.removeEventListener('touchend', endPaint)
    }
  }, [])

  const handleCellPointerDown = (cell, rowIndex, colIndex, e) => {
    if (e.button != null && e.button !== 0) return
    if (!multiMode) return
    e.preventDefault()
    const key = cellKey(colIndex, rowIndex)
    const willAdd = !pickedKeys.has(key)
    paintAddRef.current = willAdd
    paintingRef.current = true
    togglePick(colIndex, rowIndex, willAdd)
  }

  const handleCellPointerEnter = (colIndex, rowIndex) => {
    if (!multiMode || !paintingRef.current) return
    togglePick(colIndex, rowIndex, paintAddRef.current)
  }

  const handleCellClick = async (cell, rowIndex, colIndex, e) => {
    if (multiMode) {
      // selection handled on pointer down / drag
      if (e.detail === 2) {
        await openDetail(cell, rowIndex, colIndex)
      }
      return
    }
    await openDetail(cell, rowIndex, colIndex)
  }

  useEffect(() => {
    if (!showDialog || !selectedCell?.cell || selectedCell.cell.empty) return
    if (
      (formData.status === 1 || formData.status === 2) &&
      formData.cell_kind === 'booth'
    ) {
      fetchReservationInfo(selectedCell.cell.id)
    } else if (formData.status !== 1 && formData.status !== 2) {
      setReservationInfo(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.status, formData.cell_kind, showDialog])

  const selectKind = (kindId) => {
    const meta = KIND_META[kindId] || CELL_KINDS[0]
    const col = selectedCell?.colIndex ?? 0
    const row = selectedCell?.rowIndex ?? 0
    setFormData((prev) => {
      const keepName =
        prev.name &&
        !CELL_KINDS.some((k) => k.defaultName(col, row) === prev.name)
      return {
        ...prev,
        cell_kind: kindId,
        name: keepName ? prev.name : meta.defaultName(col, row),
        nabsh: kindId === 'booth' ? prev.nabsh : false,
        metraj: kindId === 'booth' ? prev.metraj || '' : '0',
        price: kindId === 'booth' ? prev.price || '' : '0',
        status: kindId === 'booth' ? (prev.status === 3 ? 0 : prev.status) : 3,
      }
    })
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handlePriceChange = (e) => {
    const next = parseIntGrouped(e.target.value)
    setFormData((prev) => ({ ...prev, price: next }))
  }

  const handleMetrajChange = (e) => {
    const next = parseMetrajGrouped(e.target.value)
    setFormData((prev) => ({ ...prev, metraj: next }))
  }

  const toggleFlag = (name) => {
    setFormData((prev) => ({ ...prev, [name]: !prev[name] }))
  }

  const setStatus = (value) => {
    setFormData((prev) => ({ ...prev, status: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedCell) return
    setLoading(true)
    setFormError('')
    try {
      const kind = formData.cell_kind || 'booth'
      const roomData = buildRoomPayload(
        kind,
        selectedCell.colIndex,
        selectedCell.rowIndex,
        festivalId,
        formData,
      )

      let response
      if (selectedCell.cell && !selectedCell.cell.empty) {
        response = await axios.put(
          Config.endpoints.festival.room(festivalId, selectedCell.cell.id),
          roomData,
          { headers: getAuthHeaders() },
        )
      } else {
        response = await axios.post(
          Config.endpoints.festival.rooms(festivalId),
          roomData,
          { headers: getAuthHeaders() },
        )
      }

      if (onRoomAdded) onRoomAdded(response.data)
      setShowDialog(false)
      setSelectedCell(null)
      setReservationInfo(null)
    } catch (error) {
      const data = error.response?.data
      let msg = error.message || 'خطا در ذخیره'
      if (typeof data === 'string') msg = data
      else if (data?.message) msg = data.message
      else if (data && typeof data === 'object') {
        msg = Object.entries(data)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
          .join(' — ')
      }
      setFormError(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedCell?.cell || selectedCell.cell.empty) return
    if (!confirm('آیا از حذف این سلول مطمئن هستید؟')) return
    setLoading(true)
    setFormError('')
    try {
      await axios.delete(
        Config.endpoints.festival.room(festivalId, selectedCell.cell.id),
        { headers: getAuthHeaders() },
      )
      if (onRoomAdded) onRoomAdded()
      setShowDialog(false)
      setSelectedCell(null)
      setReservationInfo(null)
    } catch (error) {
      setFormError(
        error.response?.data?.message || error.message || 'خطا در حذف',
      )
    } finally {
      setLoading(false)
    }
  }

  const applyBulkKind = async () => {
    if (!pickedCount || !bulkKind) return
    setLoading(true)
    setBulkErr('')
    setBulkMsg('')
    const keys = Array.from(pickedKeys)
    let ok = 0
    let skipped = 0
    const errors = []

    for (const key of keys) {
      const { colIndex, rowIndex } = parseKey(key)
      const cell = matrix?.[rowIndex]?.[colIndex]
      // غرفه‌های رزرو/قطعی را دست نزن
      if (
        cell &&
        !cell.empty &&
        cellKindOf(cell) === 'booth' &&
        (cell.status === 1 || cell.status === 2)
      ) {
        skipped += 1
        continue
      }
      const payload = buildRoomPayload(bulkKind, colIndex, rowIndex, festivalId, {
        nabsh: false,
        metraj: '0',
        price: '0',
        status: bulkKind === 'booth' ? 0 : 3,
      })
      try {
        if (cell && !cell.empty && cell.id) {
          await axios.put(
            Config.endpoints.festival.room(festivalId, cell.id),
            payload,
            { headers: getAuthHeaders() },
          )
        } else {
          await axios.post(Config.endpoints.festival.rooms(festivalId), payload, {
            headers: getAuthHeaders(),
          })
        }
        ok += 1
      } catch (err) {
        errors.push(
          `(${colIndex},${rowIndex}) ${err.response?.data?.message || err.message || 'خطا'}`,
        )
      }
    }

    setLoading(false)
    if (onRoomAdded) onRoomAdded()
    if (ok) {
      setBulkMsg(
        `${ok} سلول به‌عنوان «${KIND_META[bulkKind]?.label || bulkKind}» ذخیره شد` +
          (skipped ? ` — ${skipped} سلول رزرو/قطعی رد شد` : ''),
      )
      setPickedKeys(new Set())
    }
    if (errors.length) {
      setBulkErr(errors.slice(0, 3).join(' | '))
    }
  }

  const clearPicks = () => {
    setPickedKeys(new Set())
    setBulkMsg('')
    setBulkErr('')
  }

  const openFirstPickedDetail = async () => {
    if (!pickedCount) return
    const key = Array.from(pickedKeys)[0]
    const { colIndex, rowIndex } = parseKey(key)
    const cell = matrix?.[rowIndex]?.[colIndex]
    await openDetail(cell, rowIndex, colIndex)
  }

  const closeDialog = () => {
    if (loading) return
    setShowDialog(false)
    setSelectedCell(null)
    setReservationInfo(null)
    setFormError('')
  }

  const dialogTitle = useMemo(() => {
    if (!selectedCell) return ''
    return isEdit
      ? `ویرایش جزئیات — ${kindMeta.label}`
      : `تعیین سلول — ${kindMeta.label}`
  }, [selectedCell, isEdit, kindMeta.label])

  return (
    <div
      className={`${styles.matrixContainer} ${fillWidth ? styles.matrixContainerWidget : ''}`}
      data-tour="fest-matrix-wrap"
    >
      <div className={`${styles.selectBar} ${fillWidth ? styles.selectBarFill : ''}`}>
        <div className={styles.selectTop}>
          <div className={styles.selectModes} role="group" aria-label="حالت انتخاب">
            <button
              type="button"
              className={!multiMode ? styles.modeBtnOn : styles.modeBtn}
              onClick={() => {
                setMultiMode(false)
                clearPicks()
              }}
            >
              <MousePointer2 size={13} />
              تکی
            </button>
            <button
              type="button"
              className={multiMode ? styles.modeBtnOn : styles.modeBtn}
              onClick={() => setMultiMode(true)}
            >
              <SquareMousePointer size={13} />
              چندتایی
            </button>
          </div>
          {multiMode ? (
            <span className={styles.bulkCount}>
              {pickedCount ? `${pickedCount} انتخاب` : 'بکشید / کلیک کنید'}
            </span>
          ) : (
            <span className={styles.selectHint}>کلیک = جزئیات سلول</span>
          )}
        </div>

        {multiMode ? (
          <div className={styles.bulkPanel}>
            <div className={styles.bulkKinds} role="group" aria-label="نوع گروهی">
              {CELL_KINDS.map((kind) => {
                const Icon = kind.icon
                const on = bulkKind === kind.id
                const tone = styles[KIND_TONE_CLASS[kind.tone]] || ''
                return (
                  <button
                    key={kind.id}
                    type="button"
                    className={`${on ? styles.bulkKindOn : styles.bulkKind} ${tone}`}
                    onClick={() => setBulkKind(kind.id)}
                    title={`${kind.label} — ${kind.hint}`}
                    disabled={loading}
                  >
                    <Icon size={12} />
                    <span>{kind.label}</span>
                  </button>
                )
              })}
            </div>
            <div className={styles.bulkActions}>
              <button
                type="button"
                className={styles.bulkApply}
                onClick={applyBulkKind}
                disabled={!pickedCount || loading}
              >
                {loading ? (
                  <Loader2 size={13} className={styles.spin} />
                ) : (
                  <Check size={13} />
                )}
                اعمال
              </button>
              <button
                type="button"
                className={styles.bulkGhost}
                onClick={openFirstPickedDetail}
                disabled={!pickedCount || loading}
                title="جزئیات اولین سلول"
              >
                <Pencil size={12} />
                جزئیات
              </button>
              <button
                type="button"
                className={styles.bulkGhost}
                onClick={clearPicks}
                disabled={!pickedCount || loading}
              >
                <Eraser size={12} />
                پاک
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {bulkMsg ? (
        <div className={`${styles.bulkOk} ${fillWidth ? styles.bulkFill : ''}`} role="status">
          {bulkMsg}
        </div>
      ) : null}
      {bulkErr ? (
        <div className={`${styles.bulkFail} ${fillWidth ? styles.bulkFill : ''}`} role="alert">
          {bulkErr}
        </div>
      ) : null}

      <div
        className={`${styles.matrixGrid} ${multiMode ? styles.matrixGridMulti : ''} ${fillWidth ? styles.matrixGridWidget : ''}`}
        data-tour="fest-matrix"
        style={{
          gridTemplateColumns: `repeat(${width}, 1fr)`,
          gridTemplateRows: `repeat(${height}, 1fr)`,
        }}
        onMouseLeave={() => {
          paintingRef.current = false
        }}
      >
        {(() => {
          let freeMarked = false
          return matrix.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            const key = cellKey(colIndex, rowIndex)
            const picked = pickedKeys.has(key)
            const bookable =
              cell &&
              !cell.empty &&
              cellKindOf(cell) === 'booth' &&
              cell.status === 0
            const markFree = bookable && !freeMarked
            if (markFree) freeMarked = true
            return (
              <div
                key={key}
                className={`${styles.matrixCell} ${fillWidth ? styles.matrixCellWidget : ''} ${getCellColorClass(cell, styles)} ${
                  picked ? styles.cellMultiSelected : ''
                }`}
                data-tour={markFree ? 'fest-cell-free' : undefined}
                title={getCellTitle(cell, rowIndex, colIndex, multiMode)}
                onClick={(e) => handleCellClick(cell, rowIndex, colIndex, e)}
                onDoubleClick={(e) => {
                  e.preventDefault()
                  openDetail(cell, rowIndex, colIndex)
                }}
                onMouseDown={(e) =>
                  handleCellPointerDown(cell, rowIndex, colIndex, e)
                }
                onMouseEnter={() => handleCellPointerEnter(colIndex, rowIndex)}
                onTouchStart={(e) =>
                  handleCellPointerDown(cell, rowIndex, colIndex, e)
                }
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
          )
        })()}
      </div>

      <div
        className={`${styles.legend} ${fillWidth ? styles.legendWidget : ''}`}
        data-tour="fest-legend"
      >
        <div className={styles.legendItem}>
          <div className={`${styles.legendColor} ${styles.cellFree}`} />
          <span>غرفه آزاد</span>
        </div>
        <div className={styles.legendItem}>
          <div className={`${styles.legendColor} ${styles.cellReserved}`} />
          <span>رزرو (R)</span>
        </div>
        <div className={styles.legendItem}>
          <div className={`${styles.legendColor} ${styles.cellConfirmed}`} />
          <span>قطعی (C)</span>
        </div>
        <div className={styles.legendItem}>
          <div className={`${styles.legendColor} ${styles.cellWall}`} />
          <span>دیوار</span>
        </div>
        <div className={styles.legendItem}>
          <div className={`${styles.legendColor} ${styles.cellOffice}`} />
          <span>دفتر مدیریت</span>
        </div>
        <div className={styles.legendItem}>
          <div className={`${styles.legendColor} ${styles.cellSecurity}`} />
          <span>انتظامات</span>
        </div>
      </div>

      {showDialog && selectedCell && typeof document !== 'undefined'
        ? createPortal(
            <div
              className={styles.dialogOverlay}
              role="presentation"
              onClick={(e) => {
                if (e.target === e.currentTarget) closeDialog()
              }}
            >
              <div
                className={styles.dialog}
                role="dialog"
                aria-modal="true"
                aria-labelledby="fest-cell-dialog-title"
                style={reservationInfo ? { maxWidth: 640 } : undefined}
              >
                <div className={styles.dialogHeader}>
                  <div className={styles.dialogTitleBlock}>
                    <span className={styles.dialogTitleIcon}>
                      {isEdit ? <Pencil size={14} /> : <Plus size={14} />}
                    </span>
                    <div>
                      <h3 id="fest-cell-dialog-title">{dialogTitle}</h3>
                      <p>
                        ستون {selectedCell.colIndex} · ردیف {selectedCell.rowIndex}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.closeButton}
                    onClick={closeDialog}
                    aria-label="بستن"
                    disabled={loading}
                  >
                    <X size={15} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className={styles.dialogForm}>
                  <div className={styles.kindBlock}>
                    <div className={styles.kindLabel}>نوع سلول</div>
                    <div className={styles.kindGrid} role="radiogroup" aria-label="نوع سلول">
                      {CELL_KINDS.map((kind) => {
                        const Icon = kind.icon
                        const on = formData.cell_kind === kind.id
                        const tone = styles[KIND_TONE_CLASS[kind.tone]] || ''
                        return (
                          <button
                            key={kind.id}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            className={`${on ? styles.kindChipOn : styles.kindChip} ${tone}`}
                            onClick={() => selectKind(kind.id)}
                            disabled={loading}
                            title={`${kind.label} — ${kind.hint}`}
                          >
                            <Icon size={13} aria-hidden />
                            <span>{kind.label}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="fest-cell-name">
                      {isBooth ? 'نام غرفه' : `برچسب ${kindMeta.label}`}
                    </label>
                    <input
                      type="text"
                      id="fest-cell-name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      placeholder={kindMeta.defaultName(
                        selectedCell.colIndex,
                        selectedCell.rowIndex,
                      )}
                      disabled={loading}
                    />
                  </div>

                  {isBooth ? (
                    <>
                      <div className={styles.formRow2}>
                        <div className={styles.formGroup}>
                          <label htmlFor="fest-cell-metraj">متراژ (م²)</label>
                          <input
                            type="text"
                            inputMode="decimal"
                            id="fest-cell-metraj"
                            name="metraj"
                            value={formatMetrajGrouped(formData.metraj)}
                            onChange={handleMetrajChange}
                            placeholder="مثلاً ۱۲٫۵"
                            disabled={loading}
                            dir="ltr"
                            className={styles.numInput}
                          />
                        </div>
                        <div className={styles.formGroup}>
                          <label htmlFor="fest-cell-price">قیمت (تومان)</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            id="fest-cell-price"
                            name="price"
                            value={formatIntGrouped(formData.price)}
                            onChange={handlePriceChange}
                            placeholder="مثلاً ۵,۰۰۰,۰۰۰"
                            disabled={loading}
                            dir="ltr"
                            className={styles.numInput}
                          />
                        </div>
                      </div>

                      <div className={styles.formGroup}>
                        <label htmlFor="fest-cell-desc">توضیحات غرفه</label>
                        <textarea
                          id="fest-cell-desc"
                          name="description"
                          value={formData.description}
                          onChange={handleInputChange}
                          rows={2}
                          placeholder="موقعیت، امکانات یا نکات فروش (اختیاری)"
                          disabled={loading}
                        />
                      </div>

                      <div className={styles.flagRow}>
                        <button
                          type="button"
                          className={
                            formData.nabsh ? styles.flagChipOn : styles.flagChip
                          }
                          onClick={() => toggleFlag('nabsh')}
                          disabled={loading}
                          aria-pressed={!!formData.nabsh}
                        >
                          <Triangle size={12} aria-hidden />
                          <span>
                            <strong>نبش</strong>
                            <small>{formData.nabsh ? 'فعال' : 'غیرفعال'}</small>
                          </span>
                        </button>
                        <button
                          type="button"
                          className={
                            formData.is_label ? styles.flagChipOn : styles.flagChip
                          }
                          onClick={() => toggleFlag('is_label')}
                          disabled={loading}
                          aria-pressed={!!formData.is_label}
                        >
                          <Tag size={12} aria-hidden />
                          <span>
                            <strong>لیبل ویژه</strong>
                            <small>{formData.is_label ? 'فعال' : 'غیرفعال'}</small>
                          </span>
                        </button>
                      </div>

                      <div className={styles.statusBlock}>
                        <div className={styles.kindLabel}>وضعیت فروش</div>
                        <div
                          className={styles.statusGrid}
                          role="radiogroup"
                          aria-label="وضعیت فروش"
                        >
                          {STATUS_OPTIONS.map((opt) => {
                            const Icon = opt.icon
                            const on = Number(formData.status) === opt.value
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                role="radio"
                                aria-checked={on}
                                className={`${on ? styles.statusChipOn : styles.statusChip} ${styles[opt.tone] || ''}`}
                                onClick={() => setStatus(opt.value)}
                                disabled={loading}
                                title={`${opt.label} — ${opt.hint}`}
                              >
                                <Icon size={12} aria-hidden />
                                <span>
                                  <strong>{opt.label}</strong>
                                  <small>{opt.hint}</small>
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className={styles.formGroup}>
                      <label htmlFor="fest-cell-desc-infra">توضیح (اختیاری)</label>
                      <textarea
                        id="fest-cell-desc-infra"
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        rows={2}
                        placeholder={`یادداشت برای ${kindMeta.label}`}
                        disabled={loading}
                      />
                      <p className={styles.infraHint}>
                        این سلول به‌عنوان «{kindMeta.label}» ثبت می‌شود و قابل رزرو نیست.
                      </p>
                    </div>
                  )}

                  {isBooth &&
                  (formData.status === 1 ||
                    formData.status === 2 ||
                    reservationInfo) ? (
                    <div className={styles.reservationSection}>
                      <h4>
                        {formData.status === 2
                          ? 'اطلاعات قطعی‌شده'
                          : 'اطلاعات رزرو'}
                      </h4>
                      {reservationLoading ? (
                        <div className={styles.loading}>در حال دریافت…</div>
                      ) : reservationInfo ? (
                        <div className={styles.reservationInfo}>
                          <div className={styles.reservationRow}>
                            <strong>نام:</strong>
                            <span>
                              {reservationInfo.first_name}{' '}
                              {reservationInfo.last_name}
                            </span>
                          </div>
                          <div className={styles.reservationRow}>
                            <strong>تلفن:</strong>
                            <span>{reservationInfo.phone}</span>
                          </div>
                          <div className={styles.reservationRow}>
                            <strong>کد ملی:</strong>
                            <span>{reservationInfo.national_code}</span>
                          </div>
                        </div>
                      ) : (
                        <div className={styles.noReservation}>
                          اطلاعات رزرو برای این غرفه یافت نشد.
                        </div>
                      )}
                    </div>
                  ) : null}

                  {formError ? (
                    <div className={styles.formError} role="alert">
                      {formError}
                    </div>
                  ) : null}

                  <div className={styles.dialogActions}>
                    <button
                      type="button"
                      className={styles.cancelButton}
                      onClick={closeDialog}
                      disabled={loading}
                    >
                      انصراف
                    </button>
                    {isEdit ? (
                      <button
                        type="button"
                        className={styles.deleteButton}
                        onClick={handleDelete}
                        disabled={loading}
                      >
                        <Trash2 size={14} />
                        حذف
                      </button>
                    ) : null}
                    <button
                      type="submit"
                      className={styles.saveButton}
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <Loader2 size={14} className={styles.spin} />
                          در حال ذخیره…
                        </>
                      ) : (
                        <>
                          <Check size={14} />
                          ذخیره
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}
