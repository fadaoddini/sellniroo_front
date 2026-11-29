/** انواع پرشدگی هر خانهٔ ماتریس */

export const CELL = {
  EMPTY: 'empty',
  WHITE: 'white',
  RED: 'red',
  TRI_NW_RED: 'tri_nw_red', // مثلث بالا-چپ قرمز / پایین-راست سفید
  TRI_NW_WHITE: 'tri_nw_white',
  TRI_NE_RED: 'tri_ne_red', // مثلث بالا-راست قرمز / پایین-چپ سفید
  TRI_NE_WHITE: 'tri_ne_white',
  RECT_H_TOP_RED: 'rect_h_top_red', // بالا قرمز / پایین سفید
  RECT_H_TOP_WHITE: 'rect_h_top_white',
  RECT_V_LEFT_RED: 'rect_v_left_red', // چپ قرمز / راست سفید
  RECT_V_LEFT_WHITE: 'rect_v_left_white',
}

/** اندازهٔ پیش‌فرض وقتی سؤال size ندارد */
export const GRID = 5

/** اندازه‌های مجاز تخته */
export const GRID_SIZES = [2, 3, 4, 5, 6]

/** چرخهٔ چرخش ۹۰ درجه برای نصف‌مثلثی */
export const TRI_CYCLE = [
  CELL.TRI_NW_RED,
  CELL.TRI_NE_RED,
  CELL.TRI_NW_WHITE,
  CELL.TRI_NE_WHITE,
]

/** چرخهٔ چرخش ۹۰ درجه برای نصف‌مستطیلی */
export const RECT_CYCLE = [
  CELL.RECT_H_TOP_RED,
  CELL.RECT_V_LEFT_WHITE,
  CELL.RECT_H_TOP_WHITE,
  CELL.RECT_V_LEFT_RED,
]

export function isTriCell(type) {
  return TRI_CYCLE.includes(type)
}

export function isRectCell(type) {
  return RECT_CYCLE.includes(type)
}

export function rotateCellType(type, steps = 1) {
  const cycle = isTriCell(type) ? TRI_CYCLE : isRectCell(type) ? RECT_CYCLE : null
  if (!cycle) return type
  const i = cycle.indexOf(type)
  if (i < 0) return type
  const delta = Number(steps) || 0
  const n = (((i + delta) % cycle.length) + cycle.length) % cycle.length
  return cycle[n]
}

export const PALETTE = [
  { id: CELL.EMPTY, label: 'خالی مشکی', swatch: 'empty' },
  { id: CELL.WHITE, label: 'سفید کامل', swatch: 'white' },
  { id: CELL.RED, label: 'قرمز کامل', swatch: 'red' },
  { id: CELL.TRI_NW_RED, label: 'نصف مثلثی', swatch: 'tri_nw_red' },
  { id: CELL.RECT_H_TOP_RED, label: 'نصف مستطیلی', swatch: 'rect_h_top_red' },
]

export const RED = '#dc2626'
export const WHITE = '#ffffff'
export const EMPTY_BG = 'transparent'

export function clampGridSize(n) {
  const v = Number(n) || GRID
  if (GRID_SIZES.includes(v)) return v
  return GRID
}

export function gridSizeOf(gridOrQuestion) {
  if (!gridOrQuestion) return GRID
  if (Array.isArray(gridOrQuestion)) return clampGridSize(gridOrQuestion.length)
  if (gridOrQuestion.size != null) return clampGridSize(gridOrQuestion.size)
  if (Array.isArray(gridOrQuestion.grid)) return clampGridSize(gridOrQuestion.grid.length)
  return GRID
}

export function emptyGrid(size = GRID) {
  const n = clampGridSize(size)
  return Array.from({ length: n }, () =>
    Array.from({ length: n }, () => CELL.EMPTY),
  )
}

export function cloneGrid(grid) {
  return grid.map((row) => row.slice())
}

export function gridsEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false
  for (let r = 0; r < a.length; r += 1) {
    if (a[r].length !== b[r].length) return false
    for (let c = 0; c < a[r].length; c += 1) {
      if (a[r][c] !== b[r][c]) return false
    }
  }
  return true
}

export function normAngle(deg) {
  const n = ((Number(deg) || 0) % 360) + 360
  return n % 360
}

export function sameView(qGrid, qRot, aGrid, aRot) {
  return gridsEqual(qGrid, aGrid) && normAngle(qRot) === normAngle(aRot)
}

/** حداکثر اندازه خانه بر حسب n تا تخته ۶×۶ جا شود */
export function cellMaxPx(size) {
  const n = clampGridSize(size)
  if (n <= 2) return 72
  if (n === 3) return 62
  if (n === 4) return 54
  if (n === 5) return 48
  return 42
}

export const STORAGE_KEY = 'wechsler_matrix_questions_v3'

export function saveQuestions(list) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}
