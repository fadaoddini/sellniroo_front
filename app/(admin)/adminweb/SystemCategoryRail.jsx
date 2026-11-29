'use client'

import React, { useMemo, useState } from 'react'
import {
  Check,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Settings2,
  Trash2,
  X,
} from 'lucide-react'
import {
  CATEGORY_ICON_OPTIONS,
  resolveCategoryIcon,
} from '@/config/systemCategoryIcons'
import styles from './AdminWeb.module.css'

export default function SystemCategoryRail({
  categories = [],
  assignments = {},
  templates = [],
  activeKey = 'all',
  onSelect,
  onCreate,
  onUpdate,
  onDelete,
  busy = false,
}) {
  const [managing, setManaging] = useState(false)
  const [draftName, setDraftName] = useState('')
  const [draftIcon, setDraftIcon] = useState('Sparkles')
  const [editKey, setEditKey] = useState(null)
  const [editName, setEditName] = useState('')
  const [editIcon, setEditIcon] = useState('Sparkles')
  const [saving, setSaving] = useState(false)

  const counts = useMemo(() => {
    const map = { all: templates.length, none: 0 }
    categories.forEach((c) => {
      map[c.key] = 0
    })
    templates.forEach((tpl) => {
      const cat = assignments[tpl.key]
      if (cat && map[cat] != null) map[cat] += 1
      else map.none += 1
    })
    return map
  }, [categories, assignments, templates])

  const startEdit = (cat) => {
    setEditKey(cat.key)
    setEditName(cat.name || '')
    setEditIcon(cat.icon || 'Sparkles')
  }

  const submitCreate = async () => {
    if (!draftName.trim() || saving) return
    setSaving(true)
    try {
      await onCreate?.({ name: draftName.trim(), icon: draftIcon })
      setDraftName('')
      setDraftIcon('Sparkles')
    } finally {
      setSaving(false)
    }
  }

  const submitEdit = async () => {
    if (!editKey || !editName.trim() || saving) return
    setSaving(true)
    try {
      await onUpdate?.({
        key: editKey,
        name: editName.trim(),
        icon: editIcon,
      })
      setEditKey(null)
    } finally {
      setSaving(false)
    }
  }

  const AllIcon = Layers

  return (
    <aside className={styles.tplCatRail} aria-label="دسته‌بندی سیستم‌ها">
      <div className={styles.tplCatRailHead}>
        <strong>دسته</strong>
        <button
          type="button"
          className={styles.tplCatRailGear}
          title="مدیریت دسته‌ها"
          aria-label="مدیریت دسته‌ها"
          onClick={() => setManaging((v) => !v)}
        >
          {managing ? <X size={14} /> : <Settings2 size={14} />}
        </button>
      </div>

      <nav className={styles.tplCatList} aria-label="فیلتر دسته">
        <button
          type="button"
          className={`${styles.tplCatItem} ${activeKey === 'all' ? styles.tplCatItemOn : ''}`}
          onClick={() => onSelect?.('all')}
          title="همه سیستم‌ها"
        >
          <span className={styles.tplCatIcon}>
            <AllIcon size={16} strokeWidth={1.85} />
          </span>
          <span className={styles.tplCatMeta}>
            <span className={styles.tplCatName}>همه</span>
            <span className={styles.tplCatCount}>{counts.all}</span>
          </span>
        </button>

        {categories.map((cat) => {
          const Icon = resolveCategoryIcon(cat.icon)
          const on = activeKey === cat.key
          return (
            <button
              key={cat.key}
              type="button"
              className={`${styles.tplCatItem} ${on ? styles.tplCatItemOn : ''}`}
              onClick={() => onSelect?.(cat.key)}
              title={cat.name}
            >
              <span className={styles.tplCatIcon}>
                <Icon size={16} strokeWidth={1.85} />
              </span>
              <span className={styles.tplCatMeta}>
                <span className={styles.tplCatName}>{cat.name}</span>
                <span className={styles.tplCatCount}>{counts[cat.key] || 0}</span>
              </span>
            </button>
          )
        })}

        <button
          type="button"
          className={`${styles.tplCatItem} ${activeKey === 'none' ? styles.tplCatItemOn : ''}`}
          onClick={() => onSelect?.('none')}
          title="بدون دسته"
        >
          <span className={styles.tplCatIcon}>
            <PuzzleFallback />
          </span>
          <span className={styles.tplCatMeta}>
            <span className={styles.tplCatName}>بدون دسته</span>
            <span className={styles.tplCatCount}>{counts.none || 0}</span>
          </span>
        </button>
      </nav>

      {managing ? (
        <div className={styles.tplCatManage}>
          <p className={styles.tplCatManageLead}>ویرایش دسته‌ها</p>
          <ul className={styles.tplCatManageList}>
            {categories.map((cat) => {
              const Icon = resolveCategoryIcon(cat.icon)
              const editing = editKey === cat.key
              return (
                <li key={`manage-${cat.key}`}>
                  {editing ? (
                    <div className={styles.tplCatEditRow}>
                      <input
                        type="text"
                        value={editName}
                        disabled={saving || busy}
                        onChange={(e) => setEditName(e.target.value)}
                        aria-label="نام دسته"
                      />
                      <div className={styles.tplCatIconPick} role="listbox">
                        {CATEGORY_ICON_OPTIONS.map((name) => {
                          const Opt = resolveCategoryIcon(name)
                          return (
                            <button
                              key={name}
                              type="button"
                              role="option"
                              aria-selected={editIcon === name}
                              className={`${styles.tplCatIconOpt} ${editIcon === name ? styles.tplCatIconOptOn : ''}`}
                              title={name}
                              disabled={saving || busy}
                              onClick={() => setEditIcon(name)}
                            >
                              <Opt size={14} />
                            </button>
                          )
                        })}
                      </div>
                      <div className={styles.tplCatEditActions}>
                        <button
                          type="button"
                          disabled={saving || busy}
                          onClick={submitEdit}
                          title="ذخیره"
                        >
                          {saving ? (
                            <Loader2 size={13} className={styles.spin} />
                          ) : (
                            <Check size={13} />
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={saving || busy}
                          onClick={() => setEditKey(null)}
                          title="انصراف"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className={styles.tplCatManageRow}>
                      <span className={styles.tplCatIcon}>
                        <Icon size={14} />
                      </span>
                      <span className={styles.tplCatName}>{cat.name}</span>
                      <button
                        type="button"
                        title="ویرایش"
                        disabled={busy}
                        onClick={() => startEdit(cat)}
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        type="button"
                        title="حذف دسته"
                        disabled={busy}
                        onClick={() => onDelete?.(cat)}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>

          <div className={styles.tplCatCreate}>
            <input
              type="text"
              placeholder="نام دسته جدید"
              value={draftName}
              disabled={saving || busy}
              onChange={(e) => setDraftName(e.target.value)}
            />
            <div className={styles.tplCatIconPick} role="listbox">
              {CATEGORY_ICON_OPTIONS.slice(0, 12).map((name) => {
                const Opt = resolveCategoryIcon(name)
                return (
                  <button
                    key={`new-${name}`}
                    type="button"
                    role="option"
                    aria-selected={draftIcon === name}
                    className={`${styles.tplCatIconOpt} ${draftIcon === name ? styles.tplCatIconOptOn : ''}`}
                    title={name}
                    disabled={saving || busy}
                    onClick={() => setDraftIcon(name)}
                  >
                    <Opt size={14} />
                  </button>
                )
              })}
            </div>
            <button
              type="button"
              className={styles.tplCatCreateBtn}
              disabled={saving || busy || !draftName.trim()}
              onClick={submitCreate}
            >
              {saving ? (
                <Loader2 size={14} className={styles.spin} />
              ) : (
                <Plus size={14} />
              )}
              افزودن دسته
            </button>
          </div>
        </div>
      ) : null}
    </aside>
  )
}

function PuzzleFallback() {
  const Icon = resolveCategoryIcon('Puzzle')
  return <Icon size={16} strokeWidth={1.85} />
}
