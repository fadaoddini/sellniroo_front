'use client'

import React, { useEffect, useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Monitor,
  Palette,
  Plus,
  Smartphone,
  Sparkles,
  Trash2,
  Type,
} from 'lucide-react'
import LucideIconPicker from '@/components/common/LucideIconPicker'
import { resolveLucideIcon } from '@/utils/lucideIcons'
import {
  CUSTOM_BUTTON_COL_OPTIONS,
  CUSTOM_BUTTON_ICON_PLACES,
  CUSTOM_BUTTON_MAX_ITEMS,
  CUSTOM_BUTTON_THEMES,
  DEFAULT_CUSTOM_BUTTON_SETTINGS,
  applyCustomButtonTheme,
  createDefaultCustomButtonItem,
  getCustomButtonVisibilityFlags,
  normalizeCustomButtonSettings,
} from '@/config/customButtonWidgetSettings'
import styles from './AdminWeb.module.css'

const TABS = [
  { id: 'content', label: 'محتوا', Icon: Type },
  { id: 'style', label: 'ظاهر', Icon: Palette },
  { id: 'layout', label: 'چیدمان', Icon: Eye },
]

function Toggle({ checked, onChange, label, hint }) {
  return (
    <label className={styles.bnToggle}>
      <span className={styles.bnToggleText}>
        <span>{label}</span>
        {hint ? <small>{hint}</small> : null}
      </span>
      <span className={`${styles.wsSwitch} ${checked ? styles.wsSwitchOn : ''}`}>
        <input
          type="checkbox"
          checked={!!checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <i />
      </span>
    </label>
  )
}

function PxField({ label, value, onChange, max = 240, min = 0 }) {
  return (
    <label className={styles.wsPxField}>
      <span>{label}</span>
      <span className={styles.wsPxInput}>
        <input
          type="number"
          min={min}
          max={max}
          step={1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          dir="ltr"
        />
        <em>px</em>
      </span>
    </label>
  )
}

function Seg({ options, value, onChange }) {
  return (
    <div
      className={styles.bnSeg}
      style={{
        gridTemplateColumns: `repeat(${Math.min(options.length, 4)}, minmax(0, 1fr))`,
      }}
    >
      {options.map((opt) => {
        const on = value === opt.id
        return (
          <button
            key={String(opt.id)}
            type="button"
            className={`${styles.bnSegBtn} ${on ? styles.bnSegOn : ''}`}
            onClick={() => onChange(opt.id)}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

function ColorRow({ label, value, onChange, allowTransparent = false }) {
  const isTransparent = value === 'transparent'
  const hex = value && /^#/.test(value) ? value : '#2c481e'
  return (
    <div className={styles.wsColorRow}>
      <span className={styles.wsColorRowLabel}>{label}</span>
      <div className={styles.wsColorRowControls}>
        <input
          type="color"
          className={styles.wsColorSwatch}
          value={isTransparent ? '#2c481e' : hex}
          disabled={isTransparent}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
        />
        <input
          type="text"
          className={styles.wsColorHex}
          dir="ltr"
          value={value || ''}
          placeholder="#hex / rgba"
          onChange={(e) => onChange(e.target.value)}
        />
        {allowTransparent ? (
          <button
            type="button"
            className={`${styles.wsTinyBtn} ${
              isTransparent ? styles.wsTinyBtnOn : ''
            }`}
            onClick={() =>
              onChange(isTransparent ? '#2c481e' : 'transparent')
            }
          >
            شفاف
          </button>
        ) : null}
      </div>
    </div>
  )
}

function TextField({ label, value, onChange, placeholder, dir }) {
  return (
    <label className={styles.wsPxField}>
      <span>{label}</span>
      <input
        type="text"
        className={styles.wsColorHex}
        style={{ width: '100%', maxWidth: 'none' }}
        value={value || ''}
        placeholder={placeholder}
        dir={dir}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}

function Section({ title, hint, children }) {
  return (
    <section className={styles.bnSection}>
      {title ? (
        <header className={styles.bnSectionHead}>
          <h4>{title}</h4>
          {hint ? <p>{hint}</p> : null}
        </header>
      ) : null}
      {children}
    </section>
  )
}

function MiniBtnPreview({ item }) {
  const bg = item.gradient
    ? `linear-gradient(${item.gradient_angle}deg, ${item.color_bg}, ${item.color_bg_2})`
    : item.color_bg
  const showIcon = item.icon_place !== 'none'
  const iconOnly = item.icon_place === 'only'
  const Icon = resolveLucideIcon(item.icon, Sparkles)
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        width: '100%',
        padding: '7px 10px',
        borderRadius: Math.min(item.radius, 12),
        border: `${Math.min(item.border_width, 2)}px solid ${item.color_border}`,
        background: bg,
        color: item.color_text,
        fontSize: 11,
        fontWeight: 800,
        fontFamily: 'var(--font-iran-bold), var(--font-iran), Tahoma, sans-serif',
        boxShadow: item.shadow ? '0 4px 12px rgba(20,24,31,0.14)' : 'none',
        boxSizing: 'border-box',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
      }}
    >
      {showIcon && item.icon_place !== 'end' ? (
        <Icon size={12} aria-hidden />
      ) : null}
      {!iconOnly ? <em style={{ fontStyle: 'normal' }}>{item.label || 'دکمه'}</em> : null}
      {showIcon && item.icon_place === 'end' ? (
        <Icon size={12} aria-hidden />
      ) : null}
    </span>
  )
}

function Preview({ settings, previewDevice }) {
  const cols =
    previewDevice === 'mobile' ? settings.mobile_cols : settings.desktop_cols
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gap: settings.gap,
        padding: '0.65rem 0.4rem',
        borderRadius: 10,
        background:
          'repeating-linear-gradient(-45deg, #f3f4f6, #f3f4f6 6px, #eef0f3 6px, #eef0f3 12px)',
      }}
    >
      {settings.items.map((item) => (
        <MiniBtnPreview key={item.id} item={item} />
      ))}
    </div>
  )
}

export default function WidgetCustomButtonSettings({
  settings: raw,
  onChange,
}) {
  const rawSettings = raw || DEFAULT_CUSTOM_BUTTON_SETTINGS
  const [tab, setTab] = useState('content')
  const [previewDevice, setPreviewDevice] = useState('desktop')
  const [selectedId, setSelectedId] = useState(null)
  const visibility = getCustomButtonVisibilityFlags(rawSettings)
  const settings = normalizeCustomButtonSettings(rawSettings)
  const items = settings.items

  useEffect(() => {
    if (!items.length) return
    if (!selectedId || !items.some((it) => it.id === selectedId)) {
      setSelectedId(items[0].id)
    }
  }, [items, selectedId])

  const selected =
    items.find((it) => it.id === selectedId) || items[0] || null
  const selectedIndex = selected
    ? items.findIndex((it) => it.id === selected.id)
    : -1

  const patch = (key, value) => {
    onChange({ [key]: value })
  }

  const patchItems = (nextItems) => {
    onChange({ items: nextItems })
  }

  const updateItem = (id, key, value) => {
    patchItems(
      items.map((it) => (it.id === id ? { ...it, [key]: value } : it)),
    )
  }

  const updateItemMany = (id, partial) => {
    patchItems(
      items.map((it) => (it.id === id ? { ...it, ...partial } : it)),
    )
  }

  const addItem = () => {
    if (items.length >= CUSTOM_BUTTON_MAX_ITEMS) return
    const next = createDefaultCustomButtonItem({
      label: `دکمه ${items.length + 1}`,
    })
    patchItems([...items, next])
    setSelectedId(next.id)
  }

  const removeItem = (id) => {
    if (items.length <= 1) return
    const next = items.filter((it) => it.id !== id)
    patchItems(next)
    if (selectedId === id) setSelectedId(next[0]?.id || null)
  }

  const moveItem = (id, dir) => {
    const idx = items.findIndex((it) => it.id === id)
    if (idx < 0) return
    const to = idx + dir
    if (to < 0 || to >= items.length) return
    const next = items.slice()
    const [row] = next.splice(idx, 1)
    next.splice(to, 0, row)
    patchItems(next)
  }

  return (
    <div className={styles.bnPanel}>
      <div className={styles.bnDeviceRow}>
        {[
          { id: 'desktop', label: 'دسکتاپ', Icon: Monitor, key: 'show_on_desktop', on: visibility.show_on_desktop },
          { id: 'mobile', label: 'موبایل', Icon: Smartphone, key: 'show_on_mobile', on: visibility.show_on_mobile },
        ].map((d) => (
          <button
            key={d.id}
            type="button"
            className={`${styles.bnDeviceBtn} ${d.on ? styles.bnDeviceOn : ''}`}
            onClick={() => patch(d.key, !d.on)}
          >
            <d.Icon size={14} strokeWidth={1.8} />
            <span className={styles.bnDeviceMeta}>
              <strong>{d.label}</strong>
              <em>{d.on ? 'نمایش روشن' : 'مخفی'}</em>
            </span>
            <span
              className={`${styles.wsSwitch} ${d.on ? styles.wsSwitchOn : ''}`}
              onClick={(e) => e.stopPropagation()}
            >
              <input
                type="checkbox"
                checked={!!d.on}
                onChange={(e) => patch(d.key, e.target.checked)}
                aria-label={`نمایش در ${d.label}`}
              />
              <i />
            </span>
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gap: 8 }}>
        <Seg
          options={[
            { id: 'desktop', label: 'پیش‌نمایش دسکتاپ' },
            { id: 'mobile', label: 'پیش‌نمایش موبایل' },
          ]}
          value={previewDevice}
          onChange={setPreviewDevice}
        />
        <Preview settings={settings} previewDevice={previewDevice} />
      </div>

      <div className={styles.bnTabs} role="tablist">
        {TABS.map(({ id, label, Icon }) => {
          const on = tab === id
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={on}
              className={`${styles.bnTab} ${on ? styles.bnTabOn : ''}`}
              onClick={() => setTab(id)}
            >
              <Icon size={14} strokeWidth={1.85} />
              <span>{label}</span>
            </button>
          )
        })}
      </div>

      <div className={styles.bnBody} role="tabpanel">
        {tab === 'content' ? (
          <div className={styles.bnStack}>
            <Section
              title={`دکمه‌ها (${items.length}/${CUSTOM_BUTTON_MAX_ITEMS})`}
              hint="هر دکمه متن، لینک و آیکن خودش را دارد"
            >
              <div className={styles.bnStack}>
                {items.map((item, index) => {
                  const on = item.id === selected?.id
                  return (
                    <div
                      key={item.id}
                      style={{
                        border: on
                          ? '1px solid #2c481e'
                          : '1px solid var(--line, #e5e5e5)',
                        borderRadius: 12,
                        padding: 8,
                        background: on ? 'rgba(44,72,30,0.04)' : 'transparent',
                        display: 'grid',
                        gap: 6,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedId(item.id)}
                          style={{
                            flex: 1,
                            textAlign: 'right',
                            background: 'transparent',
                            border: 0,
                            cursor: 'pointer',
                            fontWeight: 800,
                            fontSize: 12,
                            color: 'inherit',
                            padding: 0,
                          }}
                        >
                          دکمه {index + 1}
                          {item.label ? ` — ${item.label}` : ''}
                        </button>
                        <button
                          type="button"
                          className={styles.wsTinyBtn}
                          onClick={() => moveItem(item.id, -1)}
                          disabled={index === 0}
                          aria-label="بالا"
                        >
                          <ChevronUp size={12} />
                        </button>
                        <button
                          type="button"
                          className={styles.wsTinyBtn}
                          onClick={() => moveItem(item.id, 1)}
                          disabled={index === items.length - 1}
                          aria-label="پایین"
                        >
                          <ChevronDown size={12} />
                        </button>
                        <button
                          type="button"
                          className={styles.wsTinyBtn}
                          onClick={() => removeItem(item.id)}
                          disabled={items.length <= 1}
                          aria-label="حذف"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
              <button
                type="button"
                className={styles.wsTinyBtn}
                style={{ marginTop: 4, width: '100%', justifyContent: 'center' }}
                onClick={addItem}
                disabled={items.length >= CUSTOM_BUTTON_MAX_ITEMS}
              >
                <Plus size={13} /> افزودن دکمه
              </button>
            </Section>

            {selected ? (
              <>
                <Section title={`ویرایش دکمه ${selectedIndex + 1}`}>
                  <TextField
                    label="متن دکمه"
                    value={selected.label}
                    onChange={(v) => updateItem(selected.id, 'label', v)}
                    placeholder="مثلاً شروع کنید"
                  />
                  <TextField
                    label="لینک"
                    value={selected.href}
                    onChange={(v) => updateItem(selected.id, 'href', v)}
                    placeholder="/contact یا https://..."
                    dir="ltr"
                  />
                  <Toggle
                    checked={!!selected.open_new_tab}
                    onChange={(v) => updateItem(selected.id, 'open_new_tab', v)}
                    label="باز شدن در تب جدید"
                  />
                </Section>

                <Section title="آیکن Lucide">
                  <p className={styles.bnLabel}>جایگاه آیکن</p>
                  <Seg
                    options={CUSTOM_BUTTON_ICON_PLACES}
                    value={selected.icon_place}
                    onChange={(v) => updateItem(selected.id, 'icon_place', v)}
                  />
                  {selected.icon_place !== 'none' ? (
                    <div style={{ marginTop: 8 }}>
                      <LucideIconPicker
                        value={selected.icon || 'Sparkles'}
                        onChange={(name) => updateItem(selected.id, 'icon', name)}
                      />
                    </div>
                  ) : null}
                </Section>
              </>
            ) : null}
          </div>
        ) : null}

        {tab === 'style' ? (
          <div className={styles.bnStack}>
            {!selected ? null : (
              <>
                <Section title={`ظاهر دکمه ${selectedIndex + 1}`}>
                  <div className={styles.wsMobileStyleGrid}>
                    {CUSTOM_BUTTON_THEMES.map((theme) => {
                      const on = selected.theme_id === theme.id
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          className={`${styles.wsMobileStyleCard} ${
                            on ? styles.wsMobileStyleCardOn : ''
                          }`}
                          onClick={() =>
                            updateItemMany(
                              selected.id,
                              applyCustomButtonTheme(selected, theme),
                            )
                          }
                        >
                          <span
                            style={{
                              display: 'flex',
                              gap: 4,
                              marginBottom: 4,
                            }}
                          >
                            {(theme.swatch || []).map((c) => (
                              <i
                                key={c}
                                style={{
                                  width: 14,
                                  height: 14,
                                  borderRadius: 4,
                                  background: c,
                                  border: '1px solid rgba(0,0,0,0.08)',
                                }}
                              />
                            ))}
                          </span>
                          <strong>{theme.name}</strong>
                        </button>
                      )
                    })}
                  </div>
                </Section>

                <Section title="رنگ و گرادیان">
                  <Toggle
                    checked={!!selected.gradient}
                    onChange={(v) => updateItem(selected.id, 'gradient', v)}
                    label="گرادیان ساده"
                    hint="دو رنگ با زاویه"
                  />
                  <div className={styles.wsColorList}>
                    <ColorRow
                      label={selected.gradient ? 'رنگ ۱' : 'پس‌زمینه'}
                      value={selected.color_bg}
                      onChange={(v) => updateItem(selected.id, 'color_bg', v)}
                      allowTransparent
                    />
                    {selected.gradient ? (
                      <ColorRow
                        label="رنگ ۲"
                        value={selected.color_bg_2}
                        onChange={(v) =>
                          updateItem(selected.id, 'color_bg_2', v)
                        }
                      />
                    ) : null}
                    <ColorRow
                      label="متن"
                      value={selected.color_text}
                      onChange={(v) => updateItem(selected.id, 'color_text', v)}
                    />
                    <ColorRow
                      label="هاور"
                      value={selected.color_hover_bg}
                      onChange={(v) =>
                        updateItem(selected.id, 'color_hover_bg', v)
                      }
                      allowTransparent
                    />
                    <ColorRow
                      label="بردر"
                      value={selected.color_border}
                      onChange={(v) =>
                        updateItem(selected.id, 'color_border', v)
                      }
                      allowTransparent
                    />
                  </div>
                  {selected.gradient ? (
                    <div className={styles.wsPxGrid}>
                      <PxField
                        label="زاویه گرادیان"
                        value={selected.gradient_angle}
                        onChange={(v) =>
                          updateItem(selected.id, 'gradient_angle', v)
                        }
                        max={360}
                      />
                    </div>
                  ) : null}
                </Section>

                <Section title="اندازه">
                  <div className={styles.wsPxGrid}>
                    <PxField
                      label="فونت"
                      value={selected.font_size}
                      onChange={(v) => updateItem(selected.id, 'font_size', v)}
                      min={11}
                      max={28}
                    />
                    <PxField
                      label="گردی"
                      value={selected.radius}
                      onChange={(v) => updateItem(selected.id, 'radius', v)}
                      max={999}
                    />
                    <PxField
                      label="پدینگ افقی"
                      value={selected.padding_x}
                      onChange={(v) => updateItem(selected.id, 'padding_x', v)}
                      max={64}
                    />
                    <PxField
                      label="پدینگ عمودی"
                      value={selected.padding_y}
                      onChange={(v) => updateItem(selected.id, 'padding_y', v)}
                      max={40}
                    />
                    <PxField
                      label="ضخامت بردر"
                      value={selected.border_width}
                      onChange={(v) =>
                        updateItem(selected.id, 'border_width', v)
                      }
                      max={8}
                    />
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <Toggle
                      checked={!!selected.shadow}
                      onChange={(v) => updateItem(selected.id, 'shadow', v)}
                      label="سایه"
                    />
                  </div>
                </Section>
              </>
            )}
          </div>
        ) : null}

        {tab === 'layout' ? (
          <div className={styles.bnStack}>
            <Section
              title="چیدمان دسکتاپ"
              hint="با ۱ در ردیف، هر دکمه تمام‌عرض است؛ با ۲ یا بیشتر کنار هم می‌شوند"
            >
              <Seg
                options={CUSTOM_BUTTON_COL_OPTIONS}
                value={settings.desktop_cols}
                onChange={(v) => patch('desktop_cols', v)}
              />
            </Section>
            <Section
              title="چیدمان موبایل"
              hint="مثلاً هر دکمه در یک سطر، یا دو تا کنار هم"
            >
              <Seg
                options={CUSTOM_BUTTON_COL_OPTIONS}
                value={settings.mobile_cols}
                onChange={(v) => patch('mobile_cols', v)}
              />
            </Section>
            <Section title="فاصله بین دکمه‌ها">
              <div className={styles.wsPxGrid}>
                <PxField
                  label="فاصله (gap)"
                  value={settings.gap}
                  onChange={(v) => patch('gap', v)}
                  max={48}
                />
              </div>
            </Section>
          </div>
        ) : null}
      </div>
    </div>
  )
}
