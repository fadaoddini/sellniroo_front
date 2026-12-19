'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { BookOpen, CircleCheck, ClipboardList, Timer } from 'lucide-react'
import styles from './School.module.css'

function faNum(n) {
  if (n == null || Number.isNaN(Number(n))) return '—'
  return Number(n).toLocaleString('fa-IR')
}

export function homeworkRemain(dueAt, now = Date.now()) {
  if (!dueAt) return { kind: 'none', label: 'بدون مهلت', ms: null }
  const ms = new Date(dueAt).getTime() - now
  if (!Number.isFinite(ms)) return { kind: 'none', label: 'بدون مهلت', ms: null }
  if (ms <= 0) return { kind: 'expired', label: 'مهلت تمام شد', ms }
  const totalMin = Math.max(1, Math.ceil(ms / 60000))
  const days = Math.floor(totalMin / (60 * 24))
  const hours = Math.floor((totalMin % (60 * 24)) / 60)
  const mins = totalMin % 60
  let label = ''
  if (days) label = hours ? `${faNum(days)} روز و ${faNum(hours)} ساعت مانده` : `${faNum(days)} روز مانده`
  else if (hours) label = mins ? `${faNum(hours)} ساعت و ${faNum(mins)} دقیقه مانده` : `${faNum(hours)} ساعت مانده`
  else label = `${faNum(mins)} دقیقه مانده`
  const kind = ms <= 3 * 60 * 60 * 1000 ? 'urgent' : ms <= 24 * 60 * 60 * 1000 ? 'soon' : 'ok'
  return { kind, label, ms }
}

function formatScore(score) {
  const n = Number(score)
  if (!Number.isFinite(n)) return ''
  if (n >= 0 && n <= 20) return `${faNum(n)} از ۲۰`
  return n > 0 ? `+${faNum(n)}` : faNum(n)
}

function statusText(ex) {
  const sub = ex.my_submission
  if (!sub) return 'انجام نشده'
  if (sub.missed) return 'مهلت تمام شد'
  if (sub.status === 'approved') return sub.score != null ? `تأیید · ${formatScore(sub.score)}` : 'تأیید شده'
  if (sub.status === 'rejected') return 'رد شده · ارسال مجدد'
  if (sub.is_done) return 'در انتظار بررسی'
  return 'انجام نشده'
}

function HomeworkCard({
  ex,
  now,
  mode,
  onOpenLesson,
  onProof,
}) {
  const remain = homeworkRemain(ex.due_at, now)
  const expired = remain.kind === 'expired' || !!ex.my_submission?.missed
  const canAct = mode === 'open' && !expired
  const color = ex.subject_color || '#e8b800'

  return (
    <article className={`${styles.hwCard} ${styles.hwBoardCard}`}>
      <div className={styles.hwCardAccent} style={{ background: color }} aria-hidden />
      <div className={styles.hwCardInner}>
        <div className={styles.hwCardTop}>
          <strong className={styles.hwCardTitle}>{ex.title}</strong>
          {ex.lesson_title ? (
            <button
              type="button"
              className={styles.hwCardLesson}
              onClick={() => ex.lesson && onOpenLesson?.(ex.lesson)}
            >
              <BookOpen size={12} />
              {ex.lesson_title}
            </button>
          ) : null}
        </div>
        <p className={styles.hwBoardMeta}>
          {[ex.subject_title, statusText(ex)].filter(Boolean).join(' · ')}
        </p>
        {ex.description ? (
          <p className={styles.hwCardDesc}>{ex.description}</p>
        ) : (
          <p className={styles.hwCardDescMuted}>بدون توضیح</p>
        )}
        <div className={`${styles.hwDueChip} ${styles[`hwDue_${remain.kind}`] || ''}`}>
          <Timer size={12} />
          <span>{remain.label}</span>
        </div>
        {ex.my_submission?.status === 'rejected' && ex.my_submission?.teacher_note ? (
          <p className={`${styles.teacherFeedback} ${styles.teacherFeedbackReject}`}>
            پیام معلم: {ex.my_submission.teacher_note}
          </p>
        ) : null}
        {ex.my_submission?.missed && ex.my_submission?.teacher_note ? (
          <p className={`${styles.teacherFeedback} ${styles.teacherFeedbackReject}`}>
            {ex.my_submission.teacher_note}
          </p>
        ) : null}
        {ex.my_submission?.proof_audio_url ? (
          <audio
            className={styles.hwStudentProofAudio}
            controls
            preload="metadata"
            src={ex.my_submission.proof_audio_url}
          />
        ) : null}
        {canAct ? (
          <div className={`${styles.hwCardActions} ${styles.hwCardActionsSingle}`}>
            <button type="button" className={styles.hwProofBtn} onClick={() => onProof?.(ex)}>
              <ClipboardList size={15} />
              ارسال مدرک تمرین
            </button>
          </div>
        ) : null}
        {mode === 'open' && expired ? (
          <p className={styles.hwDueClosed}>مهلت تمام شده و دیگر نمی‌توانید ارسال کنید.</p>
        ) : null}
      </div>
    </article>
  )
}

function Column({ title, hint, items, empty, mode, now, onOpenLesson, onProof }) {
  return (
    <section className={styles.hwStudentCol}>
      <header className={styles.hwStudentColHead}>
        <div>
          <strong>{title}</strong>
          <p>{hint}</p>
        </div>
        <em>{faNum(items.length)}</em>
      </header>
      <div className={styles.hwStudentColBody}>
        {items.length ? items.map((ex) => (
          <HomeworkCard
            key={ex.id}
            ex={ex}
            now={now}
            mode={mode}
            onOpenLesson={onOpenLesson}
            onProof={onProof}
          />
        )) : (
          <div className={styles.hwStudentColEmpty}>
            <CircleCheck size={18} />
            <span>{empty}</span>
          </div>
        )}
      </div>
    </section>
  )
}

export default function StudentHomeworkBoard({
  board,
  onOpenLesson,
  onProof,
  onExpired,
}) {
  const [now, setNow] = useState(() => Date.now())
  const open = board?.open || []
  const submitted = board?.submitted || []
  const archived = board?.archived || []

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30000)
    return () => window.clearInterval(id)
  }, [])

  const warnings = useMemo(() => {
    return open
      .map((ex) => ({ ex, remain: homeworkRemain(ex.due_at, now) }))
      .filter((row) => row.remain.kind === 'soon' || row.remain.kind === 'urgent')
  }, [open, now])

  const expiredKey = useMemo(
    () => open
      .filter((ex) => homeworkRemain(ex.due_at, now).kind === 'expired')
      .map((ex) => ex.id)
      .join(','),
    [open, now],
  )
  const expiredAskedRef = useRef('')

  useEffect(() => {
    if (!expiredKey || expiredAskedRef.current === expiredKey) return
    expiredAskedRef.current = expiredKey
    onExpired?.()
  }, [expiredKey, onExpired])

  const missedCount = archived.filter((ex) => ex.my_submission?.missed).length

  return (
    <div className={styles.hwStudentBoard}>
      {warnings.length ? (
        <div className={`${styles.hwDueWarn} ${warnings.some((w) => w.remain.kind === 'urgent') ? styles.hwDueWarnUrgent : ''}`}>
          <strong>هشدار مهلت تکلیف</strong>
          <p>
            {faNum(warnings.length)} تکلیف تا کمتر از ۲۴ ساعت مهلت دارد. اگر تا پایان مهلت ارسال نکنید، دیگر نمی‌توانید بفرستید و نمره ۰ ثبت می‌شود.
          </p>
          <ul>
            {warnings.slice(0, 4).map(({ ex, remain }) => (
              <li key={ex.id}>
                <span>{ex.title}</span>
                <em>{remain.label}</em>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {missedCount ? (
        <p className={styles.hwDueMissedNote}>
          برای {faNum(missedCount)} تکلیف که مهلتش تمام شده، نمره ۰ ثبت شده است.
        </p>
      ) : null}

      <div className={styles.hwStudentCols}>
        <Column
          title="تکالیف انجام‌نشده"
          hint="نزدیک‌ترین مهلت بالاتر است"
          items={open}
          empty="تکلیف انجام‌نشده‌ای نیست"
          mode="open"
          now={now}
          onOpenLesson={onOpenLesson}
          onProof={onProof}
        />
        <Column
          title="تکالیف ارسال‌شده"
          hint="تازه‌ترین ارسال بالاتر است"
          items={submitted}
          empty="هنوز تکلیفی ارسال نشده"
          mode="sent"
          now={now}
          onOpenLesson={onOpenLesson}
        />
        <Column
          title="تکالیف آرشیو"
          hint="تازه‌ترین آرشیو بالاتر است"
          items={archived}
          empty="آرشیو خالی است"
          mode="archive"
          now={now}
          onOpenLesson={onOpenLesson}
        />
      </div>
    </div>
  )
}
