'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Mic, Square, Trash2, Upload, Volume2 } from 'lucide-react'
import {
  LESSON_AUDIO_ACCEPT,
  LESSON_AUDIO_MAX_BYTES,
  isAllowedLessonAudioFile,
  lessonAudioItems,
} from '@/components/School/lessonAudio'
import styles from './School.module.css'

function formatClock(total) {
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function LessonAudioPanel({
  attachments = [],
  onAdd,
  onDelete,
}) {
  const audios = lessonAudioItems(attachments)
  const [recording, setRecording] = useState(false)
  const [recordSeconds, setRecordSeconds] = useState(0)
  const [pending, setPending] = useState(null)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const streamRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)
  const pendingUrlRef = useRef('')

  const clearPending = () => {
    if (pendingUrlRef.current) {
      URL.revokeObjectURL(pendingUrlRef.current)
      pendingUrlRef.current = ''
    }
    setPending(null)
  }

  const stopTracks = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  useEffect(() => () => {
    stopTimer()
    stopTracks()
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try { mediaRecorderRef.current.stop() } catch { /* ignore */ }
    }
    if (pendingUrlRef.current) URL.revokeObjectURL(pendingUrlRef.current)
  }, [])

  const nextTitle = (indexOffset = 0) => `صدای درس ${audios.length + indexOffset + 1}`

  const sendFile = async (file, title) => {
    if (!file) return false
    if (!isAllowedLessonAudioFile(file)) {
      setError('فقط فایل صوتی مثل MP3 مجاز است')
      return false
    }
    if (file.size > LESSON_AUDIO_MAX_BYTES) {
      setError('حجم هر صدا حداکثر ۲۵ مگابایت است')
      return false
    }
    setSending(true)
    setError('')
    try {
      const ok = await onAdd?.(file, title)
      return ok !== false
    } catch (e) {
      setError(e?.message || 'ارسال صدا انجام نشد')
      return false
    } finally {
      setSending(false)
    }
  }

  const startRecording = async () => {
    setError('')
    clearPending()
    if (!navigator?.mediaDevices?.getUserMedia) {
      setError('مرورگر شما ضبط صدا را پشتیبانی نمی‌کند')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const mime = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : ''
      const recorder = mime
        ? new MediaRecorder(stream, { mimeType: mime })
        : new MediaRecorder(stream)
      mediaRecorderRef.current = recorder
      chunksRef.current = []
      recorder.ondataavailable = (e) => {
        if (e.data?.size) chunksRef.current.push(e.data)
      }
      recorder.onstop = () => {
        const blobType = recorder.mimeType || 'audio/webm'
        const ext = blobType.includes('mp4') ? 'm4a' : 'webm'
        const blob = new Blob(chunksRef.current, { type: blobType })
        stopTracks()
        mediaRecorderRef.current = null
        chunksRef.current = []
        setRecording(false)
        setRecordSeconds(0)
        stopTimer()
        if (!blob.size) {
          setError('ضبط خالی بود')
          return
        }
        const file = new File([blob], `lesson-voice-${Date.now()}.${ext}`, { type: blobType })
        const url = URL.createObjectURL(blob)
        pendingUrlRef.current = url
        setPending({ file, url, title: nextTitle() })
      }
      recorder.start()
      setRecording(true)
      setRecordSeconds(0)
      timerRef.current = setInterval(() => {
        setRecordSeconds((n) => n + 1)
      }, 1000)
    } catch {
      stopTracks()
      setError('دسترسی به میکروفون داده نشد')
    }
  }

  const stopRecording = () => {
    const recorder = mediaRecorderRef.current
    if (recorder && recorder.state !== 'inactive') recorder.stop()
    else {
      stopTracks()
      setRecording(false)
      stopTimer()
    }
  }

  const sendPending = async () => {
    if (!pending?.file) return
    const ok = await sendFile(pending.file, pending.title || nextTitle())
    if (ok) clearPending()
  }

  const onPickFiles = async (fileList) => {
    const files = Array.from(fileList || [])
    if (!files.length) return
    for (let i = 0; i < files.length; i += 1) {
      const file = files[i]
      const title = files.length === 1
        ? (file.name.replace(/\.[^.]+$/, '') || nextTitle(i))
        : nextTitle(i)
      const ok = await sendFile(file, title)
      if (!ok) break
    }
  }

  return (
    <div className={styles.sideBlock} data-tour="st-lesson-audio">
      <div className={styles.sideBlockHead}>
        <div className={styles.sideBlockTitle}>
          <span className={styles.sideBlockIcon}><Volume2 size={14} /></span>
          <div>
            <strong>صدای درس</strong>
            <p>هر تعداد صدا که لازم است ضبط کنید یا فایل MP3 بگذارید</p>
          </div>
        </div>
        <span className={styles.pill}>{audios.length} صدا</span>
      </div>

      <div className={styles.lessonAudioActions}>
        {recording ? (
          <button type="button" className={styles.lessonAudioStop} onClick={stopRecording}>
            <Square size={14} />
            توقف ضبط {formatClock(recordSeconds)}
          </button>
        ) : (
          <button
            type="button"
            className={styles.lessonAudioRecord}
            onClick={startRecording}
            disabled={sending}
          >
            <Mic size={15} />
            شروع ضبط صدا
          </button>
        )}

        <label className={`${styles.lessonAudioUpload} ${sending || recording ? styles.lessonAudioDisabled : ''}`}>
          <Upload size={15} />
          آپلود MP3
          <input
            type="file"
            accept={LESSON_AUDIO_ACCEPT}
            multiple
            hidden
            disabled={sending || recording}
            onChange={(e) => {
              onPickFiles(e.target.files)
              e.target.value = ''
            }}
          />
        </label>
      </div>

      {recording ? (
        <p className={styles.lessonAudioLive}>در حال ضبط… پس از توقف می‌توانید گوش کنید و ارسال کنید.</p>
      ) : null}

      {pending ? (
        <div className={styles.lessonAudioPending}>
          <strong>پیش‌نمایش ضبط</strong>
          <audio controls src={pending.url} />
          <input
            className={styles.input}
            value={pending.title}
            onChange={(e) => setPending((prev) => (prev ? { ...prev, title: e.target.value } : prev))}
            placeholder="عنوان صدا"
          />
          <div className={styles.lessonAudioPendingActions}>
            <button type="button" className={styles.btnAccent} onClick={sendPending} disabled={sending}>
              {sending ? 'در حال ارسال…' : 'ارسال صدا'}
            </button>
            <button type="button" className={styles.btnGhost} onClick={clearPending} disabled={sending}>
              حذف این ضبط
            </button>
          </div>
        </div>
      ) : null}

      {error ? <p className={styles.lessonAudioError}>{error}</p> : null}

      {audios.length ? (
        <div className={styles.lessonAudioList}>
          {audios.map((a, idx) => (
            <article key={a.id} className={styles.lessonAudioCard}>
              <div className={styles.lessonAudioCardHead}>
                <span className={styles.lessonAudioIndex}>{idx + 1}</span>
                <strong>{a.title || `صدای درس ${idx + 1}`}</strong>
                <button
                  type="button"
                  className={styles.iconBtn}
                  title="حذف صدا"
                  onClick={() => onDelete?.(a.id)}
                >
                  <Trash2 size={12} />
                </button>
              </div>
              <audio controls preload="metadata" src={a.file_url} />
            </article>
          ))}
        </div>
      ) : (
        <div className={styles.sideBlockEmptyBox}>
          <Volume2 size={18} />
          <strong>هنوز صدایی برای این درس نیست</strong>
          <p>اگر لازم نیست خالی بماند. برای بعضی درس‌ها می‌توانید ۳ یا ۵ صدا هم بگذارید.</p>
        </div>
      )}
    </div>
  )
}
