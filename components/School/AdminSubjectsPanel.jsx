'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  BookOpen, Check, ChevronDown, FileText, Loader2, Plus, Save, Trash2, UserRound, X,
} from 'lucide-react'
import schoolService from '@/components/School/services/schoolService'
import LessonVideoPlayer from '@/components/School/LessonVideoPlayer'
import { lessonAudioItems, lessonFileItems } from '@/components/School/lessonAudio'
import { faNum } from '@/components/School/schoolDate'
import styles from './School.module.css'

const COLORS = ['#2d5a45', '#0ea5e9', '#7c3aed', '#b45309', '#be123c', '#0f766e']

function hasLessonText(html) {
  if (!html) return false
  const text = String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return text.length > 0
}

function aparatEmbedSrc(url) {
  const raw = (url || '').trim()
  if (!raw) return null
  try {
    const u = new URL(raw)
    const host = u.hostname.toLowerCase()
    if (host !== 'aparat.com' && !host.endsWith('.aparat.com')) return null
    const hash = u.pathname.match(/\/v\/([^/?#]+)/)?.[1]
      || u.pathname.match(/videohash\/([^/?#]+)/)?.[1]
    if (!hash) return null
    return `https://www.aparat.com/video/video/embed/videohash/${hash}/vt/frame`
  } catch {
    return null
  }
}

function lessonCountOf(subject) {
  return (subject?.chapters || []).reduce((n, ch) => n + ((ch.lessons || []).length), 0)
}

function TeacherPickerDialog({ open, teachers, value, onPick, onClose }) {
  if (!open) return null
  return (
    <div className={styles.rcDlgBackdrop} role="presentation" onClick={onClose}>
      <div
        className={styles.rcDlg}
        role="dialog"
        aria-modal="true"
        aria-label="انتخاب معلم"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.rcDlgHead}>
          <div className={styles.rcDlgTitle}>
            <UserRound size={15} />
            <h3>تخصیص به معلم</h3>
          </div>
          <button type="button" className={styles.rcDlgClose} onClick={onClose} aria-label="بستن">
            <X size={14} />
          </button>
        </div>
        <div className={styles.rcDlgBody}>
          <div className={styles.rcOptList}>
            {teachers.map((t) => {
              const on = Number(t.id) === Number(value)
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`${styles.rcOpt} ${on ? styles.rcOptOn : ''}`}
                  onClick={() => onPick(t.id)}
                >
                  <span className={styles.rcOptDot} style={{ background: '#2d5a45' }} />
                  <span className={styles.rcOptLabel}>
                    {t.display_name || t.mobile || `معلم ${t.id}`}
                    {t.specialty ? ` · ${t.specialty}` : ''}
                  </span>
                  {on ? <Check size={14} /> : null}
                </button>
              )
            })}
            {!teachers.length ? <p className={styles.rcDlgEmpty}>معلمی ثبت نشده</p> : null}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AdminSubjectsPanel({ teachers = [], onNotify }) {
  const [subjects, setSubjects] = useState([])
  const [tree, setTree] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ title: '', teacher: '', color: COLORS[0] })
  const [pickerFor, setPickerFor] = useState(null)
  const [filterTeacher, setFilterTeacher] = useState('')
  const [openLessonId, setOpenLessonId] = useState(null)
  const [lesson, setLesson] = useState(null)
  const [lessonBusy, setLessonBusy] = useState(false)
  const [exercises, setExercises] = useState([])

  const activeTeachers = useMemo(
    () => (teachers || []).filter((t) => t.is_active !== false),
    [teachers],
  )

  const load = useCallback(async () => {
    setLoading(true)
    const [subRes, treeRes] = await Promise.all([
      schoolService.listSubjects({ include_inactive: '1' }),
      schoolService.tree(),
    ])
    setLoading(false)
    if (!subRes.success) {
      onNotify?.(subRes.error || 'خطا در دریافت دروس', true)
      return
    }
    setSubjects(subRes.data || [])
    if (treeRes.success) setTree(treeRes.data || [])
    else onNotify?.(treeRes.error || 'خطا در دریافت محتوای دروس', true)
  }, [onNotify])

  useEffect(() => { load() }, [load])

  const teacherName = (id) => {
    const t = activeTeachers.find((x) => Number(x.id) === Number(id))
    return t?.display_name || t?.mobile || '—'
  }

  const treeByTeacher = useMemo(() => {
    const map = {}
    ;(tree || []).forEach((subject) => {
      const tid = String(subject.teacher || '')
      if (!map[tid]) map[tid] = []
      map[tid].push(subject)
    })
    return map
  }, [tree])

  const teacherCards = useMemo(() => (
    activeTeachers.map((t) => {
      const list = treeByTeacher[String(t.id)] || []
      const lessons = list.reduce((n, s) => n + lessonCountOf(s), 0)
      return {
        ...t,
        subjectCount: list.length,
        lessonCount: lessons,
      }
    })
  ), [activeTeachers, treeByTeacher])

  const visibleSubjects = useMemo(() => {
    if (!filterTeacher) return tree
    return (tree || []).filter((s) => String(s.teacher) === String(filterTeacher))
  }, [tree, filterTeacher])

  const assignedRows = useMemo(() => {
    let list = subjects
    if (filterTeacher) list = list.filter((s) => String(s.teacher) === String(filterTeacher))
    return list
  }, [subjects, filterTeacher])

  const selectedTeacher = activeTeachers.find((t) => String(t.id) === String(filterTeacher))
  const visibleLessonCount = visibleSubjects.reduce((n, s) => n + lessonCountOf(s), 0)

  const create = async () => {
    if (!form.title.trim()) {
      onNotify?.('عنوان درس الزامی است', true)
      return
    }
    if (!form.teacher) {
      onNotify?.('معلم را انتخاب کنید', true)
      return
    }
    setSaving(true)
    const res = await schoolService.createSubject({
      title: form.title.trim(),
      teacher: Number(form.teacher),
      color: form.color || COLORS[0],
      is_active: true,
    })
    setSaving(false)
    if (!res.success) {
      onNotify?.(res.error || 'ثبت ناموفق', true)
      return
    }
    setForm({ title: '', teacher: '', color: COLORS[0] })
    onNotify?.('درس به معلم اختصاص داده شد', false)
    load()
  }

  const reassign = async (subjectId, teacherId) => {
    const res = await schoolService.updateSubject(subjectId, { teacher: Number(teacherId) })
    if (!res.success) {
      onNotify?.(res.error || 'تغییر معلم ناموفق', true)
      return
    }
    onNotify?.('معلم درس به‌روز شد', false)
    setPickerFor(null)
    load()
  }

  const toggleActive = async (s) => {
    const res = await schoolService.updateSubject(s.id, { is_active: !s.is_active })
    if (!res.success) {
      onNotify?.(res.error || 'خطا', true)
      return
    }
    load()
  }

  const remove = async (s) => {
    if (!window.confirm(`حذف درس «${s.title}» و تمام فصول/دروس آن؟`)) return
    const res = await schoolService.deleteSubject(s.id)
    if (!res.success) {
      onNotify?.(res.error || 'حذف ناموفق', true)
      return
    }
    onNotify?.('حذف شد', false)
    if (lesson?.subject_id === s.id) {
      setLesson(null)
      setOpenLessonId(null)
    }
    load()
  }

  const openLesson = async (lessonId) => {
    setOpenLessonId(lessonId)
    setLessonBusy(true)
    const [res, ex] = await Promise.all([
      schoolService.getLesson(lessonId),
      schoolService.listExercises({ lesson: lessonId }),
    ])
    setLessonBusy(false)
    if (!res.success) {
      onNotify?.(res.error || 'درس باز نشد', true)
      return
    }
    setLesson(res.data)
    setExercises(ex.success ? (ex.data || []) : [])
  }

  const createTeacherLabel = form.teacher
    ? teacherName(form.teacher)
    : 'انتخاب معلم…'

  const hasFileVideo = Boolean(lesson?.video_file_url)
  const aparatSrc = !hasFileVideo ? aparatEmbedSrc(lesson?.video_url) : null
  const showText = hasLessonText(lesson?.content_html)

  return (
    <div className={styles.asPanel}>
      <div className={styles.asHead}>
        <div className={styles.rcTopTitle}>
          <span className={styles.rcTopIcon}><BookOpen size={14} /></span>
          <div>
            <h2>دروس معلمان</h2>
            <p>معلم را انتخاب کنید تا ببینید چه فصل‌ها و درس‌هایی تدریس کرده است</p>
          </div>
        </div>
      </div>

      <div className={styles.asTeachLayout}>
        <aside className={styles.asTeachCol}>
          <div className={styles.asTeachCard}>
            <h3>معلمان</h3>
            <p>برای دیدن محتوای تدریس، یک معلم را بزنید.</p>
            <button
              type="button"
              className={`${styles.asTeachItem} ${!filterTeacher ? styles.asTeachItemOn : ''}`}
              onClick={() => { setFilterTeacher(''); setLesson(null); setOpenLessonId(null) }}
            >
              <strong>همه معلمان</strong>
              <span>{faNum(tree.length)} درس · {faNum(tree.reduce((n, s) => n + lessonCountOf(s), 0))} جلسه</span>
            </button>
            {teacherCards.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`${styles.asTeachItem} ${String(filterTeacher) === String(t.id) ? styles.asTeachItemOn : ''}`}
                onClick={() => { setFilterTeacher(String(t.id)); setLesson(null); setOpenLessonId(null) }}
              >
                <strong>{t.display_name || t.mobile}</strong>
                <span>
                  {faNum(t.subjectCount)} درس
                  {' · '}
                  {t.lessonCount ? `${faNum(t.lessonCount)} جلسه تدریس‌شده` : 'هنوز درسی نگذاشته'}
                </span>
              </button>
            ))}
          </div>
        </aside>

        <section className={styles.asTeachMain}>
          <div className={styles.asTeachHead}>
            <div>
              <strong>{selectedTeacher ? selectedTeacher.display_name : 'محتوای تدریس همه معلمان'}</strong>
              <p>
                {loading
                  ? 'در حال بارگذاری…'
                  : `${faNum(visibleSubjects.length)} درس · ${faNum(visibleLessonCount)} جلسه`}
              </p>
            </div>
          </div>

          {!visibleSubjects.length && !loading ? (
            <div className={styles.rcEmpty}>
              <BookOpen size={20} />
              <p>
                {selectedTeacher
                  ? 'این معلم هنوز فصل یا درسی نساخته است.'
                  : 'هنوز محتوای تدریسی ثبت نشده است.'}
              </p>
            </div>
          ) : (
            <div className={styles.asCurrList}>
              {visibleSubjects.map((subject) => (
                <article key={subject.id} className={styles.asCurrSubject}>
                  <header>
                    <span className={styles.asCardDot} style={{ background: subject.color || '#2d5a45' }} />
                    <div>
                      <strong>{subject.title}</strong>
                      <span>
                        {subject.teacher_name || teacherName(subject.teacher)}
                        {' · '}
                        {faNum((subject.chapters || []).length)} فصل
                        {' · '}
                        {faNum(lessonCountOf(subject))} درس
                      </span>
                    </div>
                  </header>
                  {(subject.chapters || []).length ? (
                    (subject.chapters || []).map((chapter) => (
                      <div key={chapter.id} className={styles.asCurrChapter}>
                        <h4>{chapter.title}</h4>
                        {(chapter.lessons || []).length ? (
                          <ul>
                            {(chapter.lessons || []).map((item) => (
                              <li key={item.id}>
                                <button
                                  type="button"
                                  className={`${styles.asCurrLesson} ${openLessonId === item.id ? styles.asCurrLessonOn : ''}`}
                                  onClick={() => openLesson(item.id)}
                                >
                                  <FileText size={13} />
                                  <span>{item.title}</span>
                                  <em>
                                    {item.estimated_minutes ? `${faNum(item.estimated_minutes)} دقیقه` : 'مشاهده'}
                                  </em>
                                </button>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className={styles.asCurrEmpty}>در این فصل هنوز درسی گذاشته نشده</p>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className={styles.asCurrEmpty}>هنوز فصلی برای این درس ساخته نشده</p>
                  )}
                </article>
              ))}
            </div>
          )}

          {openLessonId ? (
            <div className={styles.asLessonPreview}>
              <div className={styles.asLessonPreviewHead}>
                <div>
                  <strong>{lesson?.title || 'درس'}</strong>
                  <p>
                    {[lesson?.subject_title, lesson?.chapter_title].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <button
                  type="button"
                  className={styles.btnGhost}
                  onClick={() => { setLesson(null); setOpenLessonId(null); setExercises([]) }}
                >
                  بستن
                </button>
              </div>
              {lessonBusy ? (
                <p className={styles.asCurrEmpty}>در حال باز کردن درس…</p>
              ) : lesson ? (
                <>
                  {hasFileVideo ? (
                    <LessonVideoPlayer
                      src={lesson.video_file_url}
                      poster={lesson.cover_url || undefined}
                      title={lesson.title}
                    />
                  ) : aparatSrc ? (
                    <div className={styles.asLessonFrame}>
                      <iframe src={aparatSrc} title={lesson.title} allowFullScreen />
                    </div>
                  ) : lesson.cover_url ? (
                    <img className={styles.asLessonCover} src={lesson.cover_url} alt="" />
                  ) : null}

                  {showText ? (
                    <div
                      className={styles.asLessonHtml}
                      dangerouslySetInnerHTML={{ __html: lesson.content_html }}
                    />
                  ) : (
                    <p className={styles.asCurrEmpty}>برای این درس هنوز متنی نوشته نشده است.</p>
                  )}

                  {lessonAudioItems(lesson.attachments).length ? (
                    <div className={styles.asLessonFiles}>
                      <h4>صدای درس</h4>
                      <div className={styles.lessonStudentAudioList}>
                        {lessonAudioItems(lesson.attachments).map((a, idx) => (
                          <article key={a.id} className={styles.lessonStudentAudioCard}>
                            <div className={styles.lessonStudentAudioHead}>
                              <strong>{a.title || `صدای درس ${faNum(idx + 1)}`}</strong>
                            </div>
                            <audio controls preload="metadata" src={a.file_url} />
                          </article>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {lessonFileItems(lesson.attachments).length ? (
                    <div className={styles.asLessonFiles}>
                      <h4>فایل‌های درس</h4>
                      {lessonFileItems(lesson.attachments).map((a) => (
                        <a key={a.id} href={a.file_url} target="_blank" rel="noreferrer">
                          {a.title || 'دانلود فایل'}
                        </a>
                      ))}
                    </div>
                  ) : null}

                  {exercises.length ? (
                    <div className={styles.asLessonFiles}>
                      <h4>تکالیف این درس</h4>
                      {exercises.map((ex) => (
                        <span key={ex.id}>{ex.title}</span>
                      ))}
                    </div>
                  ) : null}
                </>
              ) : null}
            </div>
          ) : null}

        </section>

        <aside className={styles.asManageCol}>
          <div className={styles.asManageBlock}>
            <h3>مدیریت اختصاص درس</h3>
            <p>اگر لازم است درس را به معلم دیگری بدهید یا غیرفعال کنید.</p>

            <div className={styles.asManageCreate}>
              <input
                className={styles.asInput}
                placeholder="عنوان درس جدید (مثلاً ریاضی)"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                onKeyDown={(e) => e.key === 'Enter' && create()}
              />
              <button
                type="button"
                className={styles.asTeacherBtn}
                onClick={() => setPickerFor('create')}
              >
                <UserRound size={13} />
                <span>{createTeacherLabel}</span>
                <ChevronDown size={13} />
              </button>
              <div className={styles.asColors}>
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`${styles.asColor} ${form.color === c ? styles.asColorOn : ''}`}
                    style={{ background: c }}
                    onClick={() => setForm((p) => ({ ...p, color: c }))}
                    aria-label={c}
                  />
                ))}
              </div>
              <button type="button" className={styles.rcSaveBtn} disabled={saving} onClick={create}>
                {saving ? <Loader2 size={13} className={styles.rcSpin} /> : <Plus size={13} />}
                اختصاص درس
              </button>
            </div>

            {assignedRows.length ? (
              <div className={styles.asManageList}>
                {assignedRows.map((s) => (
                  <article
                    key={s.id}
                    className={`${styles.asCard} ${s.is_active ? '' : styles.asCardOff}`}
                  >
                    <div className={styles.asCardTop}>
                      <span className={styles.asCardDot} style={{ background: s.color || '#2d5a45' }} />
                      <div className={styles.asCardBody}>
                        <strong>{s.title}</strong>
                        <span>{s.chapter_count ?? 0} فصل · {s.teacher_name || teacherName(s.teacher)}</span>
                      </div>
                    </div>
                    <div className={styles.asCardActs}>
                      <button type="button" className={styles.asAct} onClick={() => setPickerFor(s.id)}>
                        <UserRound size={12} />
                        تغییر معلم
                      </button>
                      <button type="button" className={styles.asAct} onClick={() => toggleActive(s)}>
                        <Save size={12} />
                        {s.is_active ? 'فعال' : 'غیرفعال'}
                      </button>
                      <button
                        type="button"
                        className={`${styles.asAct} ${styles.asActDanger}`}
                        onClick={() => remove(s)}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className={styles.asCurrEmpty}>هنوز درسی برای مدیریت اختصاص داده نشده</p>
            )}
          </div>
        </aside>
      </div>

      <TeacherPickerDialog
        open={pickerFor != null}
        teachers={activeTeachers}
        value={pickerFor === 'create' ? form.teacher : subjects.find((s) => s.id === pickerFor)?.teacher}
        onClose={() => setPickerFor(null)}
        onPick={(tid) => {
          if (pickerFor === 'create') {
            setForm((p) => ({ ...p, teacher: tid }))
            setPickerFor(null)
          } else if (pickerFor) {
            reassign(pickerFor, tid)
          }
        }}
      />
    </div>
  )
}
