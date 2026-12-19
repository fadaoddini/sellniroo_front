'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Filter,
  RefreshCw,
  RotateCcw,
} from 'lucide-react'
import schoolService from '@/components/School/services/schoolService'
import {
  WEEKDAYS_FA,
  MONTHS_FA,
  faNum,
  toFaDigits,
  formatJalali,
  todayGregorian,
  currentJalaliMonth,
  jalaliMonthRange,
  buildJalaliMonthGrid,
  shiftJalaliMonth,
} from '@/components/School/schoolDate'
import styles from './School.module.css'

const STATUS_FILTERS = [
  { id: '', label: 'همه' },
  { id: 'absent', label: 'غایب' },
  { id: 'late', label: 'تأخیر' },
  { id: 'excused', label: 'موجه' },
  { id: 'present', label: 'حاضر' },
]

function latestDayWithData(daily) {
  return [...(daily || [])]
    .filter((d) => d?.date && (d.total || 0) > 0)
    .sort((a, b) => (a.date < b.date ? 1 : -1))[0]?.date || ''
}

function uniqueDayPeople(rows) {
  const rank = { absent: 0, late: 1, excused: 2, present: 3 }
  const map = new Map()
  ;(rows || []).forEach((row) => {
    const prev = map.get(row.student_id)
    if (!prev || (rank[row.status] ?? 9) < (rank[prev.status] ?? 9)) {
      map.set(row.student_id, row)
    }
  })
  return [...map.values()]
}

function rateTone(rate) {
  if (rate >= 85) return 'ok'
  if (rate >= 60) return 'mid'
  return 'bad'
}

export default function AdminAttendancePanel({ onNotify }) {
  const initial = currentJalaliMonth()
  const [jy, setJy] = useState(initial.jy)
  const [jm, setJm] = useState(initial.jm)
  const [date, setDate] = useState(todayGregorian())
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [classes, setClasses] = useState([])
  const [teachers, setTeachers] = useState([])
  const [subjects, setSubjects] = useState([])
  const [classId, setClassId] = useState('')
  const [teacherId, setTeacherId] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [status, setStatus] = useState('')
  const [studentQuery, setStudentQuery] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')

  const monthRange = useMemo(() => jalaliMonthRange(jy, jm), [jy, jm])
  const grid = useMemo(() => buildJalaliMonthGrid(jy, jm), [jy, jm])

  const dayMap = useMemo(() => {
    const map = {}
    ;(data?.daily || []).forEach((d) => {
      if (d?.date) map[d.date] = d
    })
    return map
  }, [data])

  const subjectOptions = useMemo(() => {
    if (!teacherId) return subjects
    return subjects.filter((s) => String(s.teacher) === String(teacherId))
  }, [subjects, teacherId])

  const overviewParams = useCallback((focusDate) => {
    const range = jalaliMonthRange(jy, jm)
    const params = {
      from: range.from,
      to: range.to,
      date: focusDate,
    }
    if (classId) params.school_class = classId
    if (teacherId) params.teacher = teacherId
    if (subjectId) params.subject = subjectId
    if (status) params.status = status
    if (appliedQuery) params.q = appliedQuery
    return params
  }, [jy, jm, classId, teacherId, subjectId, status, appliedQuery])

  const loadLookups = useCallback(async () => {
    const [cl, ts, sj] = await Promise.all([
      schoolService.classes(),
      schoolService.listTeachers(),
      schoolService.listSubjects(),
    ])
    if (cl.success) setClasses(cl.data || [])
    if (ts.success) setTeachers((ts.data || []).filter((t) => t.is_active !== false))
    if (sj.success) setSubjects(sj.data || [])
  }, [])

  const fetchOverview = useCallback(async (focusDate) => {
    const res = await schoolService.attendanceOverview(overviewParams(focusDate))
    if (!res.success) {
      onNotify?.(res.error || 'خطا در دریافت حضور و غیاب', true)
      return null
    }
    return res.data
  }, [onNotify, overviewParams])

  const loadMonth = useCallback(async (focusDate) => {
    setLoading(true)
    const range = jalaliMonthRange(jy, jm)
    const today = todayGregorian()
    const fallback = today >= range.from && today <= range.to ? today : range.from
    const firstFocus = focusDate || fallback
    const first = await fetchOverview(firstFocus)
    if (!first) {
      setLoading(false)
      return
    }
    const latest = latestDayWithData(first.daily)
    const firstHasData = (first.daily || []).some((d) => d.date === firstFocus && (d.total || 0) > 0)
    if (!focusDate && latest && !firstHasData) {
      const second = await fetchOverview(latest)
      setLoading(false)
      if (!second) return
      setData(second)
      setDate(second.date || latest)
      return
    }
    setLoading(false)
    setData(first)
    setDate(first.date || firstFocus)
  }, [fetchOverview, jy, jm])

  useEffect(() => {
    loadLookups()
  }, [loadLookups])

  useEffect(() => {
    const t = window.setTimeout(() => setAppliedQuery(studentQuery.trim()), 350)
    return () => window.clearTimeout(t)
  }, [studentQuery])

  useEffect(() => {
    loadMonth()
  }, [loadMonth])

  useEffect(() => {
    if (!subjectId) return
    const stillValid = subjectOptions.some((s) => String(s.id) === String(subjectId))
    if (!stillValid) setSubjectId('')
  }, [subjectId, subjectOptions])

  const selectDay = async (gDate) => {
    setDate(gDate)
    setLoading(true)
    const next = await fetchOverview(gDate)
    setLoading(false)
    if (next) setData(next)
  }

  const goMonth = (delta) => {
    const next = shiftJalaliMonth(jy, jm, delta)
    setJy(next.jy)
    setJm(next.jm)
  }

  const resetFilters = () => {
    setClassId('')
    setTeacherId('')
    setSubjectId('')
    setStatus('')
    setStudentQuery('')
    setAppliedQuery('')
  }

  const monthStats = data?.month_stats || {}
  const dayStats = data?.stats || {}
  const dayInfo = dayMap[date]
  const selectedClass = classes.find((c) => String(c.id) === String(classId))
  const selectedTeacher = teachers.find((t) => String(t.id) === String(teacherId))
  const selectedSubject = subjects.find((s) => String(s.id) === String(subjectId))
  const selectedStatus = STATUS_FILTERS.find((s) => s.id === status)
  const hasFilters = Boolean(classId || teacherId || subjectId || status || appliedQuery)
  const scopeLabel = selectedClass
    ? (selectedClass.display_title || selectedClass.title)
    : 'کل مدرسه'
  const monthRate = Number(monthStats.attendance_rate) || 0
  const dayPeople = useMemo(() => uniqueDayPeople(data?.day_students), [data])
  const dayFocusPeople = useMemo(() => {
    if (status) return dayPeople.filter((p) => p.status === status)
    return dayPeople.filter((p) => p.status === 'absent' || p.status === 'late' || p.status === 'excused')
  }, [dayPeople, status])
  const attentionStudents = useMemo(() => {
    const rows = data?.students || []
    if (status === 'present' || appliedQuery) return rows
    if (status) return rows
    return rows.filter((s) => (s.absent || 0) > 0 || (s.late || 0) > 0)
  }, [data, status, appliedQuery])
  const classRows = data?.by_class || []
  const teacherRows = data?.by_teacher || []
  const hasMonthData = (monthStats.sessions || 0) > 0 || (monthStats.total || 0) > 0

  const monthSentence = hasMonthData
    ? `در ${monthRange.label}، حضور ${scopeLabel} ${faNum(monthRate)} درصد بوده است.`
    : `در ${monthRange.label} هنوز حضور و غیابی برای این انتخاب ثبت نشده است.`
  const monthDetail = hasMonthData
    ? `${faNum(monthStats.absent)} غیبت و ${faNum(monthStats.late)} تأخیر ثبت شده.`
    : 'کلاس یا ماه دیگری را انتخاب کنید.'

  const daySentence = dayInfo && dayInfo.total > 0
    ? `در ${formatJalali(date)} حضور ${faNum(dayInfo.attendance_rate ?? dayInfo.rate)} درصد بود.`
    : `در ${formatJalali(date)} حضور و غیابی ثبت نشده. یک روز رنگی در تقویم را بزنید.`

  return (
    <div className={styles.attPanel}>
      <div className={styles.panelHead}>
        <h2 className={styles.panelTitle}>
          <CalendarCheck size={16} style={{ verticalAlign: 'middle', marginLeft: 6 }} />
          گزارش حضور و غیاب
        </h2>
        <button type="button" className={styles.btnGhost} onClick={() => loadMonth(date)} disabled={loading}>
          <RefreshCw size={13} /> بروزرسانی
        </button>
      </div>

      <div className={styles.attAdminLayout}>
        <aside className={styles.attFilterCol}>
          <div className={styles.attFilterCard}>
            <div className={styles.attFilterHead}>
              <h3>
                <Filter size={14} />
                انتخاب گزارش
              </h3>
              <p>کلاس را انتخاب کنید تا گزارش ساده‌تر شود.</p>
            </div>

            <div className={styles.attMonthNav}>
              <button type="button" className={styles.btnGhost} onClick={() => goMonth(-1)} aria-label="ماه قبل">
                <ChevronRight size={16} />
              </button>
              <strong className={styles.attMonthLabel}>
                {MONTHS_FA[jm - 1]} {toFaDigits(jy)}
              </strong>
              <button type="button" className={styles.btnGhost} onClick={() => goMonth(1)} aria-label="ماه بعد">
                <ChevronLeft size={16} />
              </button>
            </div>

            <label className={styles.field}>
              <span>کلاس</span>
              <select value={classId} onChange={(e) => setClassId(e.target.value)}>
                <option value="">همه کلاس‌ها</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.display_title || c.title || `${c.grade_label || ''} · ${c.section || ''}`}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.field}>
              <span>معلم</span>
              <select value={teacherId} onChange={(e) => setTeacherId(e.target.value)}>
                <option value="">همه معلمان</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>{t.display_name}</option>
                ))}
              </select>
            </label>

            <label className={styles.field}>
              <span>درس</span>
              <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                <option value="">همه دروس</option>
                {subjectOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}{s.teacher_name ? ` · ${s.teacher_name}` : ''}
                  </option>
                ))}
              </select>
            </label>

            <div className={styles.field}>
              <span>چه کسانی را ببینم؟</span>
              <div className={styles.attFilterChips}>
                {STATUS_FILTERS.map((item) => (
                  <button
                    key={item.id || 'all'}
                    type="button"
                    className={`${styles.attFilterChip} ${status === item.id ? styles.attFilterChipOn : ''}`}
                    onClick={() => setStatus(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <label className={styles.field}>
              <span>جستجوی دانش‌آموز</span>
              <input
                type="search"
                value={studentQuery}
                onChange={(e) => setStudentQuery(e.target.value)}
                placeholder="نام یا موبایل…"
              />
            </label>

            <button
              type="button"
              className={styles.btnGhost}
              onClick={resetFilters}
              disabled={!hasFilters}
            >
              <RotateCcw size={13} /> پاک کردن انتخاب‌ها
            </button>
          </div>
        </aside>

        <section className={styles.attReportCol}>
          <div className={`${styles.attSimpleHero} ${styles[`attSimpleHero_${rateTone(monthRate)}`] || ''}`}>
            <p className={styles.attSimpleKicker}>
              {monthRange.label}
              {selectedTeacher ? ` · ${selectedTeacher.display_name}` : ''}
              {selectedSubject ? ` · ${selectedSubject.title}` : ''}
              {status ? ` · ${selectedStatus?.label}` : ''}
              {appliedQuery ? ` · ${appliedQuery}` : ''}
            </p>
            <strong className={styles.attSimpleRate}>
              {hasMonthData ? `${faNum(monthRate)}٪` : '—'}
            </strong>
            <p className={styles.attSimpleLead}>{monthSentence}</p>
            <p className={styles.attSimpleSub}>{monthDetail}</p>
            {loading ? <span className={styles.attReportBusy}>در حال به‌روزرسانی…</span> : null}
          </div>

          <div className={styles.attSimpleStats}>
            <div className={styles.attSimpleStat}>
              <span>حاضر</span>
              <strong>{faNum(monthStats.present)}</strong>
            </div>
            <div className={`${styles.attSimpleStat} ${styles.attSimpleStatBad}`}>
              <span>غایب</span>
              <strong>{faNum(monthStats.absent)}</strong>
            </div>
            <div className={`${styles.attSimpleStat} ${styles.attSimpleStatWarn}`}>
              <span>تأخیر</span>
              <strong>{faNum(monthStats.late)}</strong>
            </div>
          </div>

          {classRows.length > 1 || (!classId && classRows.length) ? (
            <div className={styles.attSimpleBlock}>
              <h3>وضعیت کلاس‌ها</h3>
              <p>روی هر کلاس بزنید تا فقط همان کلاس را ببینید.</p>
              <div className={styles.attSimpleClassGrid}>
                {classRows.map((c) => (
                  <button
                    key={c.school_class || c.title}
                    type="button"
                    className={`${styles.attSimpleClass} ${styles[`attSimpleClass_${rateTone(c.attendance_rate)}`] || ''} ${String(c.school_class || '') === String(classId) ? styles.attSimpleClassOn : ''}`}
                    onClick={() => c.school_class && setClassId(String(c.school_class))}
                  >
                    <strong>{c.title}</strong>
                    <span>حضور {faNum(c.attendance_rate)}٪</span>
                    <em>{faNum(c.absent)} غیبت</em>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className={styles.attSimpleBlock}>
            <h3>روز را از تقویم انتخاب کنید</h3>
            <p>روزهای رنگی یعنی در آن روز حضور ثبت شده است.</p>
            <div className={styles.attCal}>
              <div className={styles.attCalHead}>
                {WEEKDAYS_FA.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
              <div className={styles.attCalGrid}>
                {grid.map((cell) => {
                  if (cell.empty) return <div key={cell.key} className={styles.attCalPad} />
                  const info = dayMap[cell.gDate]
                  const on = cell.gDate === date
                  const rate = info?.attendance_rate ?? info?.rate
                  let tone = ''
                  if (info && info.total > 0) {
                    if (rate >= 85) tone = styles.attCalGood
                    else if (rate >= 60) tone = styles.attCalMid
                    else tone = styles.attCalBad
                  }
                  return (
                    <button
                      key={cell.key}
                      type="button"
                      className={[
                        styles.attCalDay,
                        on ? styles.attCalDayOn : '',
                        cell.isToday ? styles.attCalToday : '',
                        cell.isFriday ? styles.attCalFri : '',
                        tone,
                      ].filter(Boolean).join(' ')}
                      onClick={() => selectDay(cell.gDate)}
                    >
                      <span className={styles.attCalNum}>{faNum(cell.jDay)}</span>
                      <span className={info ? styles.attCalRate : styles.attCalRateMuted}>
                        {info && info.total > 0 ? `${faNum(rate)}٪` : '—'}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className={styles.attSimpleBlock}>
            <h3>{formatJalali(date, true)}</h3>
            <p>{daySentence}</p>
            {dayInfo && dayInfo.total > 0 ? (
              <div className={styles.attSimpleDayPills}>
                <span>حاضر {faNum(dayStats.present)}</span>
                <span>غایب {faNum(dayStats.absent)}</span>
                <span>تأخیر {faNum(dayStats.late)}</span>
              </div>
            ) : null}

            {dayFocusPeople.length ? (
              <ul className={styles.attSimpleList}>
                {dayFocusPeople.map((row) => (
                  <li key={`${row.student_id}-${row.status}`}>
                    <div>
                      <strong>{row.display_name}</strong>
                      <span>{row.school_class_title || 'بدون کلاس'}</span>
                    </div>
                    <em className={
                      row.status === 'absent' ? styles.attAbsentSoft
                        : row.status === 'late' ? styles.attLateSoft
                          : styles.attPresentSoft
                    }
                    >
                      {row.status_label}
                    </em>
                  </li>
                ))}
              </ul>
            ) : dayInfo && dayInfo.total > 0 ? (
              <p className={styles.attSimpleEmptyNote}>
                {status
                  ? `در این روز کسی با وضعیت «${selectedStatus?.label}» نیست.`
                  : 'در این روز همه حاضر بوده‌اند.'}
              </p>
            ) : null}
          </div>

          {attentionStudents.length ? (
            <div className={styles.attSimpleBlock}>
              <h3>
                {status || appliedQuery
                  ? 'دانش‌آموزان این گزارش'
                  : 'دانش‌آموزانی که غیبت یا تأخیر دارند'}
              </h3>
              <p>
                {status || appliedQuery
                  ? 'فهرست بر اساس انتخاب‌های شماست.'
                  : 'اول کسانی آمده‌اند که غیبت بیشتری دارند.'}
              </p>
              <ul className={styles.attSimpleList}>
                {attentionStudents.map((s) => (
                  <li key={s.student_id}>
                    <div>
                      <strong>{s.display_name}</strong>
                      <span>{s.school_class_title || s.grade || 'بدون کلاس'}</span>
                    </div>
                    <em>
                      {s.absent ? `${faNum(s.absent)} غیبت` : null}
                      {s.absent && s.late ? ' · ' : null}
                      {s.late ? `${faNum(s.late)} تأخیر` : null}
                      {!s.absent && !s.late ? `حضور ${faNum(s.attendance_rate)}٪` : null}
                    </em>
                  </li>
                ))}
              </ul>
            </div>
          ) : hasMonthData ? (
            <div className={styles.attSimpleBlock}>
              <h3>دانش‌آموزان</h3>
              <p className={styles.attSimpleEmptyNote}>در این ماه غیبت یا تأخیری ثبت نشده است.</p>
            </div>
          ) : (
            <div className={styles.attEmpty}>
              <p>برای این انتخاب هنوز گزارشی نیست.</p>
            </div>
          )}

          {teacherRows.length > 1 ? (
            <div className={styles.attSimpleBlock}>
              <h3>معلمان</h3>
              <ul className={styles.attSimpleList}>
                {teacherRows.map((t) => (
                  <li key={t.teacher_id}>
                    <button
                      type="button"
                      className={styles.attSimpleTeacherBtn}
                      onClick={() => setTeacherId(String(t.teacher_id))}
                    >
                      <div>
                        <strong>{t.display_name}</strong>
                        <span>{faNum(t.sessions)} جلسه</span>
                      </div>
                      <em>حضور {faNum(t.rate)}٪ · {faNum(t.absent)} غیبت</em>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  )
}
