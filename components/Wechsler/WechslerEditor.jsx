'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Brain, Eraser, Plus, Save, Trash2 } from 'lucide-react'
import MatrixBoard from './MatrixBoard'
import {
  cloneGrid,
  emptyGrid,
  GRID_SIZES,
  gridSizeOf,
  saveQuestions,
} from './matrixTypes'
import { defaultQuestions, loadQuestions } from './wechslerBattery'
import styles from './WechslerEditor.module.css'

function uid() {
  return `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export default function WechslerEditor() {
  const [list, setList] = useState([])
  const [title, setTitle] = useState('الگوی جدید')
  const [size, setSize] = useState(2)
  const [grid, setGrid] = useState(() => emptyGrid(2))
  const [rotation, setRotation] = useState(0)
  const [editId, setEditId] = useState(null)

  useEffect(() => {
    setList(loadQuestions())
  }, [])

  function paint(r, c, type) {
    setGrid((prev) => {
      const next = cloneGrid(prev)
      next[r][c] = type
      return next
    })
  }

  function clearBoard() {
    setGrid(emptyGrid(size))
    setRotation(0)
  }

  function changeSize(nextSize) {
    setSize(nextSize)
    setGrid(emptyGrid(nextSize))
    setRotation(0)
  }

  function persist(next) {
    setList(next)
    saveQuestions(next)
  }

  function saveCurrent() {
    const n = gridSizeOf(grid)
    const item = {
      id: editId || uid(),
      title: title.trim() || 'بدون عنوان',
      size: n,
      grid: cloneGrid(grid),
      rotation,
    }
    let next
    if (editId) {
      next = list.map((q) => (q.id === editId ? item : q))
    } else {
      next = [...list, item]
    }
    persist(next)
    setEditId(item.id)
  }

  function loadItem(q) {
    const n = gridSizeOf(q)
    setEditId(q.id)
    setTitle(q.title || '')
    setSize(n)
    setGrid(cloneGrid(q.grid))
    setRotation(q.rotation || 0)
  }

  function removeItem(id) {
    const next = list.filter((q) => q.id !== id)
    persist(next)
    if (editId === id) {
      setEditId(null)
      setTitle('الگوی جدید')
      setSize(2)
      setGrid(emptyGrid(2))
      setRotation(0)
    }
  }

  function newQuestion() {
    setEditId(null)
    setTitle('الگوی جدید')
    setSize(2)
    setGrid(emptyGrid(2))
    setRotation(0)
  }

  function resetBattery() {
    const next = defaultQuestions()
    persist(next)
    setEditId(null)
    setTitle('الگوی جدید')
    setSize(2)
    setGrid(emptyGrid(2))
    setRotation(0)
  }

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1>
          <Brain size={20} strokeWidth={2.2} />
          سازنده آزمون وکسلر · ۲×۲ تا ۶×۶
        </h1>
        <p>
          اندازه تخته را انتخاب کن، شکل را بکش، با گام ۴۵ درجه بچرخان و ذخیره کن.
          بازیکن در <Link href="/wechsler">/wechsler</Link> باید عین همین الگو را بسازد.
        </p>
      </header>

      <div className={styles.layout}>
        <section className={styles.card}>
          <h2>{editId ? 'ویرایش سؤال' : 'سؤال جدید'}</h2>
          <label className={styles.field}>
            عنوان
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثلاً چرخش الماس"
            />
          </label>

          <label className={styles.field}>
            اندازه تخته
            <select
              value={size}
              onChange={(e) => changeSize(Number(e.target.value))}
            >
              {GRID_SIZES.map((n) => (
                <option key={n} value={n}>
                  {n}×{n}
                </option>
              ))}
            </select>
          </label>

          <div className={styles.center}>
            <MatrixBoard
              grid={grid}
              rotation={rotation}
              interactive
              onPaint={paint}
              onRotate={setRotation}
            />
          </div>

          <div className={styles.row}>
            <button type="button" className={styles.btn} onClick={saveCurrent}>
              <Save size={14} strokeWidth={2.3} />
              ذخیره سؤال
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={clearBoard}>
              <Eraser size={14} strokeWidth={2.3} />
              پاک کردن صفحه
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={newQuestion}>
              <Plus size={14} strokeWidth={2.3} />
              سؤال تازه
            </button>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnGhost}`}
              onClick={resetBattery}
            >
              بارگذاری ۴۰ سؤال پیش‌فرض
            </button>
          </div>
        </section>

        <aside className={styles.card}>
          <h2>بانک سؤالات ({list.length})</h2>
          <ul className={styles.list}>
            {list.map((q, i) => {
              const n = gridSizeOf(q)
              return (
                <li key={q.id}>
                  <div>
                    <strong>
                      {i + 1}. {q.title}
                    </strong>
                    <div>
                      <em>
                        {n}×{n} · چرخش {q.rotation || 0}°
                      </em>
                    </div>
                  </div>
                  <div className={styles.mini}>
                    <button type="button" onClick={() => loadItem(q)}>
                      ویرایش
                    </button>
                    <button type="button" onClick={() => removeItem(q.id)}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </aside>
      </div>
    </div>
  )
}
