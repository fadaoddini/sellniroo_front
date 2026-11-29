import { CELL, emptyGrid, STORAGE_KEY, clampGridSize } from './matrixTypes'

const RED = CELL.RED
const WHITE = CELL.WHITE
const EMPTY = CELL.EMPTY
const TNWR = CELL.TRI_NW_RED
const TNWW = CELL.TRI_NW_WHITE
const TNER = CELL.TRI_NE_RED
const TNEW = CELL.TRI_NE_WHITE
const RHR = CELL.RECT_H_TOP_RED
const RHW = CELL.RECT_H_TOP_WHITE
const RVR = CELL.RECT_V_LEFT_RED
const RVW = CELL.RECT_V_LEFT_WHITE

function g(size, marks) {
  const grid = emptyGrid(size)
  for (const [r, c, t] of marks) {
    if (r >= 0 && c >= 0 && r < size && c < size) grid[r][c] = t
  }
  return grid
}

function q(id, title, size, rotation, marks) {
  const n = clampGridSize(size)
  return { id, title, size: n, rotation, grid: g(n, marks) }
}

/**
 * ۴۰ سؤال با اندازهٔ افزایشی:
 * ۱–۴ → ۲×۲ · ۵–۱۰ → ۳×۳ · ۱۱–۱۸ → ۴×۴ · ۱۹–۲۸ → ۵×۵ · ۲۹–۴۰ → ۶×۶
 */
export function defaultQuestions() {
  return buildWechslerBattery()
}

export function loadQuestions() {
  if (typeof window === 'undefined') return defaultQuestions()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultQuestions()
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || !parsed.length) return defaultQuestions()
    return parsed.map((item) => {
      const size = clampGridSize(item.size ?? item.grid?.length ?? 5)
      return {
        ...item,
        size,
        grid:
          Array.isArray(item.grid) && item.grid.length === size
            ? item.grid
            : emptyGrid(size),
      }
    })
  } catch {
    return defaultQuestions()
  }
}

export function buildWechslerBattery() {
  return [
    /* ── ۲×۲ · مراحل ۱–۴ ── */
    q('q01', '۲×۲ · یک نقطه', 2, 0, [[0, 0, RED]]),
    q('q02', '۲×۲ · دو گوشه', 2, 0, [
      [0, 0, RED],
      [1, 1, RED],
    ]),
    q('q03', '۲×۲ · قطر سفید', 2, 0, [
      [0, 1, WHITE],
      [1, 0, WHITE],
    ]),
    q('q04', '۲×۲ · شطرنجی', 2, 0, [
      [0, 0, RED],
      [0, 1, WHITE],
      [1, 0, WHITE],
      [1, 1, RED],
    ]),

    /* ── ۳×۳ · مراحل ۵–۱۰ ── */
    q('q05', '۳×۳ · مرکز قرمز', 3, 0, [[1, 1, RED]]),
    q('q06', '۳×۳ · گوشه‌ها', 3, 0, [
      [0, 0, RED],
      [0, 2, RED],
      [2, 0, RED],
      [2, 2, RED],
    ]),
    q('q07', '۳×۳ · خط افقی', 3, 0, [
      [1, 0, RED],
      [1, 1, RED],
      [1, 2, RED],
    ]),
    q('q08', '۳×۳ · صلیب', 3, 0, [
      [0, 1, WHITE],
      [1, 0, WHITE],
      [1, 1, RED],
      [1, 2, WHITE],
      [2, 1, WHITE],
    ]),
    q('q09', '۳×۳ · قاب توخالی', 3, 0, [
      [0, 0, RED],
      [0, 1, RED],
      [0, 2, RED],
      [1, 0, RED],
      [1, 2, RED],
      [2, 0, RED],
      [2, 1, RED],
      [2, 2, RED],
    ]),
    q('q10', '۳×۳ · چرخش ۴۵', 3, 45, [
      [0, 0, RED],
      [1, 1, WHITE],
      [2, 2, RED],
    ]),

    /* ── ۴×۴ · مراحل ۱۱–۱۸ ── */
    q('q11', '۴×۴ · قطر اصلی', 4, 0, [
      [0, 0, RED],
      [1, 1, RED],
      [2, 2, RED],
      [3, 3, RED],
    ]),
    q('q12', '۴×۴ · دو قطر', 4, 0, [
      [0, 0, RED],
      [1, 1, RED],
      [2, 2, RED],
      [3, 3, RED],
      [0, 3, WHITE],
      [1, 2, WHITE],
      [2, 1, WHITE],
      [3, 0, WHITE],
    ]),
    q('q13', '۴×۴ · اولین مثلث', 4, 0, [
      [1, 1, TNWR],
      [1, 2, TNER],
      [2, 1, TNWW],
      [2, 2, TNEW],
    ]),
    q('q14', '۴×۴ · نوار افقی', 4, 0, [
      [1, 0, RHR],
      [1, 1, RHR],
      [1, 2, RHR],
      [1, 3, RHR],
    ]),
    q('q15', '۴×۴ · نوار عمودی', 4, 0, [
      [0, 2, RVR],
      [1, 2, RVR],
      [2, 2, RVR],
      [3, 2, RVR],
    ]),
    q('q16', '۴×۴ · قاب و مرکز', 4, 0, [
      [0, 0, RED],
      [0, 1, RED],
      [0, 2, RED],
      [0, 3, RED],
      [1, 0, RED],
      [1, 3, RED],
      [2, 0, RED],
      [2, 3, RED],
      [3, 0, RED],
      [3, 1, RED],
      [3, 2, RED],
      [3, 3, RED],
      [1, 1, WHITE],
      [1, 2, WHITE],
      [2, 1, WHITE],
      [2, 2, WHITE],
    ]),
    q('q17', '۴×۴ · چرخش ۹۰ · صلیب', 4, 90, [
      [0, 1, RED],
      [0, 2, RED],
      [1, 0, WHITE],
      [1, 1, RED],
      [1, 2, RED],
      [1, 3, WHITE],
      [2, 0, WHITE],
      [2, 1, RED],
      [2, 2, RED],
      [2, 3, WHITE],
      [3, 1, RED],
      [3, 2, RED],
    ]),
    q('q18', '۴×۴ · پله دو رنگ', 4, 0, [
      [0, 0, RED],
      [1, 0, RED],
      [1, 1, WHITE],
      [2, 1, WHITE],
      [2, 2, RED],
      [3, 2, RED],
      [3, 3, WHITE],
    ]),

    /* ── ۵×۵ · مراحل ۱۹–۲۸ ── */
    q('q19', '۵×۵ · قطر متناوب', 5, 0, [
      [0, 0, RED],
      [1, 1, WHITE],
      [2, 2, RED],
      [3, 3, WHITE],
      [4, 4, RED],
    ]),
    q('q20', '۵×۵ · مثلث‌های ضربدر', 5, 0, [
      [1, 1, TNWR],
      [1, 3, TNER],
      [3, 1, TNEW],
      [3, 3, TNWW],
      [2, 2, RED],
    ]),
    q('q21', '۵×۵ · موج مستطیلی', 5, 0, [
      [0, 0, RHR],
      [0, 1, RHW],
      [0, 2, RHR],
      [0, 3, RHW],
      [0, 4, RHR],
      [4, 0, RHW],
      [4, 1, RHR],
      [4, 2, RHW],
      [4, 3, RHR],
      [4, 4, RHW],
    ]),
    q('q22', '۵×۵ · ستون‌های متناوب', 5, 0, [
      [0, 0, RVR],
      [1, 0, RVR],
      [2, 0, RVR],
      [3, 0, RVR],
      [4, 0, RVR],
      [0, 2, RVW],
      [1, 2, RVW],
      [2, 2, RVW],
      [3, 2, RVW],
      [4, 2, RVW],
      [0, 4, RVR],
      [1, 4, RVR],
      [2, 4, RVR],
      [3, 4, RVR],
      [4, 4, RVR],
    ]),
    q('q23', '۵×۵ · چرخش ۱۳۵ · گوشه‌ها', 5, 135, [
      [0, 0, TNWR],
      [0, 4, TNER],
      [4, 0, TNWW],
      [4, 4, TNEW],
      [2, 2, WHITE],
    ]),
    q('q24', '۵×۵ · حلقه داخلی', 5, 0, [
      [1, 1, RED],
      [1, 2, RED],
      [1, 3, RED],
      [2, 1, RED],
      [2, 2, TNWR],
      [2, 3, RED],
      [3, 1, RED],
      [3, 2, RED],
      [3, 3, RED],
      [0, 0, WHITE],
      [0, 4, WHITE],
      [4, 0, WHITE],
      [4, 4, WHITE],
    ]),
    q('q25', '۵×۵ · پله قرمز', 5, 0, [
      [0, 0, RED],
      [1, 0, RED],
      [1, 1, RED],
      [2, 1, RED],
      [2, 2, RED],
      [3, 2, RED],
      [3, 3, RED],
      [4, 3, RED],
      [4, 4, RED],
    ]),
    q('q26', '۵×۵ · چرخش ۱۸۰ · شطرنج نیمه‌', 5, 180, [
      [0, 0, RED],
      [0, 1, WHITE],
      [0, 2, RED],
      [0, 3, WHITE],
      [0, 4, RED],
      [1, 0, WHITE],
      [1, 1, RED],
      [1, 2, WHITE],
      [1, 3, RED],
      [1, 4, WHITE],
      [2, 0, RED],
      [2, 1, WHITE],
      [2, 2, RED],
      [2, 3, WHITE],
      [2, 4, RED],
    ]),
    q('q27', '۵×۵ · الماس شکسته', 5, 0, [
      [0, 2, RED],
      [1, 1, TNWR],
      [1, 3, TNER],
      [2, 0, WHITE],
      [2, 2, RVR],
      [2, 4, WHITE],
      [3, 1, TNWW],
      [3, 3, TNEW],
      [4, 2, RED],
    ]),
    q('q28', '۵×۵ · زیگزاگ دو رنگ', 5, 0, [
      [0, 0, RED],
      [0, 1, RHR],
      [1, 1, WHITE],
      [1, 2, RVR],
      [2, 2, RED],
      [2, 3, RHW],
      [3, 3, WHITE],
      [3, 4, RVW],
      [4, 4, RED],
    ]),

    /* ── ۶×۶ · مراحل ۲۹–۴۰ ── */
    q('q29', '۶×۶ · قاب بیرونی', 6, 0, [
      ...Array.from({ length: 6 }, (_, i) => [0, i, RED]),
      ...Array.from({ length: 6 }, (_, i) => [5, i, RED]),
      ...Array.from({ length: 4 }, (_, i) => [i + 1, 0, RED]),
      ...Array.from({ length: 4 }, (_, i) => [i + 1, 5, RED]),
      [2, 2, WHITE],
      [2, 3, WHITE],
      [3, 2, WHITE],
      [3, 3, WHITE],
    ]),
    q('q30', '۶×۶ · دو قطر کامل', 6, 0, [
      [0, 0, RED],
      [1, 1, RED],
      [2, 2, RED],
      [3, 3, RED],
      [4, 4, RED],
      [5, 5, RED],
      [0, 5, WHITE],
      [1, 4, WHITE],
      [2, 3, WHITE],
      [3, 2, WHITE],
      [4, 1, WHITE],
      [5, 0, WHITE],
    ]),
    q('q31', '۶×۶ · شبکه مثلثی', 6, 0, [
      [0, 0, TNWR],
      [0, 2, TNER],
      [0, 4, TNWR],
      [2, 0, TNEW],
      [2, 2, RED],
      [2, 4, TNWW],
      [4, 0, TNWR],
      [4, 2, TNER],
      [4, 4, TNWR],
      [1, 1, WHITE],
      [1, 3, WHITE],
      [1, 5, WHITE],
      [3, 1, WHITE],
      [3, 3, WHITE],
      [3, 5, WHITE],
      [5, 1, WHITE],
      [5, 3, WHITE],
      [5, 5, WHITE],
    ]),
    q('q32', '۶×۶ · چرخش ۲۷۰ · پله', 6, 270, [
      [0, 0, RED],
      [1, 0, RED],
      [1, 1, TNWR],
      [2, 1, WHITE],
      [2, 2, TNER],
      [3, 2, RED],
      [3, 3, TNWW],
      [4, 3, WHITE],
      [4, 4, TNEW],
      [5, 4, RED],
      [5, 5, RED],
    ]),
    q('q33', '۶×۶ · تقارن شکسته', 6, 0, [
      [0, 0, RED],
      [0, 5, WHITE],
      [1, 1, RHR],
      [1, 4, RHW],
      [2, 0, RVR],
      [2, 2, TNER],
      [2, 5, RVW],
      [3, 1, TNWW],
      [3, 3, TNWR],
      [4, 2, RHR],
      [4, 4, RHW],
      [5, 0, WHITE],
      [5, 3, RED],
      [5, 5, RED],
    ]),
    q('q34', '۶×۶ · چرخش ۳۱۵ · خوشه', 6, 315, [
      [1, 1, TNWR],
      [1, 2, RHR],
      [1, 3, TNER],
      [2, 1, RVR],
      [2, 2, WHITE],
      [2, 3, RVW],
      [3, 1, TNWW],
      [3, 2, RHW],
      [3, 3, TNEW],
      [0, 0, RED],
      [0, 5, RED],
      [5, 0, RED],
      [5, 5, RED],
      [4, 4, WHITE],
    ]),
    q('q35', '۶×۶ · نوارهای متقاطع', 6, 0, [
      [0, 0, RHR],
      [0, 1, RHR],
      [0, 2, RHR],
      [0, 3, RHR],
      [0, 4, RHR],
      [0, 5, RHR],
      [2, 0, RVW],
      [2, 1, RVW],
      [2, 2, RED],
      [2, 3, RED],
      [2, 4, RVW],
      [2, 5, RVW],
      [5, 0, RHW],
      [5, 1, RHW],
      [5, 2, RHW],
      [5, 3, RHW],
      [5, 4, RHW],
      [5, 5, RHW],
      [1, 2, RVR],
      [1, 3, RVR],
      [3, 2, RVR],
      [3, 3, RVR],
      [4, 2, RVR],
      [4, 3, RVR],
    ]),
    q('q36', '۶×۶ · چرخش ۴۵ · هزارتو', 6, 45, [
      [0, 0, RED],
      [0, 1, RED],
      [0, 2, WHITE],
      [1, 0, RED],
      [1, 2, TNWR],
      [1, 5, WHITE],
      [2, 0, WHITE],
      [2, 2, TNER],
      [2, 5, RED],
      [3, 0, WHITE],
      [3, 2, TNWW],
      [3, 5, RED],
      [4, 2, WHITE],
      [4, 3, RED],
      [4, 4, RED],
      [5, 3, RED],
      [5, 4, RED],
      [5, 5, WHITE],
    ]),
    q('q37', '۶×۶ · شطرنج با مرکز مثلث', 6, 0, [
      ...Array.from({ length: 6 }, (_, r) =>
        Array.from({ length: 6 }, (_, c) => [
          r,
          c,
          (r + c) % 2 === 0 ? RED : WHITE,
        ]),
      ).flat(),
      [2, 2, TNWR],
      [2, 3, TNER],
      [3, 2, TNWW],
      [3, 3, TNEW],
    ]),
    q('q38', '۶×۶ · چرخش ۹۰ · آشوب', 6, 90, [
      [0, 0, TNWR],
      [0, 1, RHR],
      [0, 4, RHW],
      [0, 5, TNER],
      [1, 0, RVR],
      [1, 2, WHITE],
      [1, 5, RVW],
      [2, 1, RED],
      [2, 2, TNEW],
      [2, 3, RED],
      [3, 2, RED],
      [3, 3, TNWR],
      [3, 4, WHITE],
      [4, 0, RVW],
      [4, 3, WHITE],
      [4, 5, RVR],
      [5, 0, TNWW],
      [5, 1, RHW],
      [5, 4, RHR],
      [5, 5, TNEW],
    ]),
    q('q39', '۶×۶ · چرخش ۱۳۵ · تقارن کاذب', 6, 135, [
      [0, 0, RED],
      [0, 1, TNWR],
      [0, 4, TNER],
      [0, 5, WHITE],
      [1, 0, RHR],
      [1, 5, RHW],
      [2, 2, RVR],
      [2, 3, RVW],
      [3, 2, EMPTY],
      [3, 3, RED],
      [4, 0, RHW],
      [4, 5, RHR],
      [5, 0, WHITE],
      [5, 1, TNWW],
      [5, 4, TNEW],
      [5, 5, RED],
      [1, 2, WHITE],
      [4, 3, RED],
    ]),
    q('q40', '۶×۶ · چرخش ۱۸۰ · استاد الگو', 6, 180, [
      [0, 0, TNWR],
      [0, 1, RHR],
      [0, 2, RED],
      [0, 3, WHITE],
      [0, 4, RHW],
      [0, 5, TNER],
      [1, 0, RVR],
      [1, 1, WHITE],
      [1, 2, TNWW],
      [1, 3, RED],
      [1, 4, TNEW],
      [1, 5, RVW],
      [2, 0, WHITE],
      [2, 1, TNEW],
      [2, 2, RHR],
      [2, 3, RHW],
      [2, 4, TNWR],
      [2, 5, WHITE],
      [3, 0, RED],
      [3, 1, TNWR],
      [3, 2, RVR],
      [3, 3, RVW],
      [3, 4, TNER],
      [3, 5, RED],
      [4, 0, RVW],
      [4, 1, RED],
      [4, 2, TNER],
      [4, 3, WHITE],
      [4, 4, TNWW],
      [4, 5, RVR],
      [5, 0, TNWW],
      [5, 1, RHW],
      [5, 2, WHITE],
      [5, 3, RED],
      [5, 4, RHR],
      [5, 5, TNEW],
    ]),
  ]
}
