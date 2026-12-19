'use client'

import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Check, ChevronLeft, ChevronRight, ImagePlus, Mic, Square, Trash2, Upload, X,
} from 'lucide-react'
import DropZone from '@/components/School/DropZone'
import {
  LESSON_AUDIO_ACCEPT,
  LESSON_AUDIO_MAX_BYTES,
  isAllowedLessonAudioFile,
} from '@/components/School/lessonAudio'
import styles from './School.module.css'

const STEPS = [
  { id: 1, title: 'تصویر', hint: 'عکس تکلیف را بگذارید' },
  { id: 2, title: 'صدا', hint: 'در صورت نیاز ضبط کنید' },
  { id: 3, title: 'تأیید', hint: 'قبل از ارسال مطمئن شوید' },
]

function formatClock(total) {
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function HomeworkProofDialog({
  exercise,
  busy = false,
  error = '',
  onClose,
  onSubmit,
}) {
  const [step, setStep] = useState(1)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [audioFile, setAudioFile] = useState(null)
  const [audioPreview, setAudioPreview] = useState('')
  const [recording, setRecording] = useState(false)
  const [recordSeconds, setRecordSeconds] = useState(0)
  const [localError, setLocalError] = useState('')
  const streamRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)
  const imageUrlRef = useRef('')
  const audioUrlRef = useRef('')
  const onCloseRef = useRef(onClose)
  const busyRef = useRef(busy)
  onCloseRef.current = onClose
  busyRef.current = busy

  const previousImage = exercise?.my_submission?.proof_url || ''
  const previousAudio = exercise?.my_submission?.proof_audio_url || ''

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

  const revokeImage = () => {
    if (imageUrlRef.current) {
      URL.revokeObjectURL(imageUrlRef.current)
      imageUrlRef.current = ''
    }
  }

  const revokeAudio = () => {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current)
      audioUrlRef.current = ''
    }
  }

  const clearAudio = () => {
    revokeAudio()
    setAudioFile(null)
    setAudioPreview('')
  }

  useEffect(() => {
    setStep(1)
    setLocalError('')
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape' && !busyRef.current) onCloseRef.current?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [exercise?.id])

  useEffect(() => () => {
    stopTimer()
    stopTracks()
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try { mediaRecorderRef.current.stop() } catch { /* ignore */ }
    }
    revokeImage()
    revokeAudio()
  }, [])

  const pickImage = (file) => {
    if (!file || busy) return
    if (!String(file.type || '').startsWith('image/')) {
      setLocalError('فقط تصویر مجاز است')
      return
    }
    revokeImage()
    const url = URL.createObjectURL(file)
    imageUrlRef.current = url
    setImageFile(file)
    setImagePreview(url)
    setLocalError('')
  }

  const pickAudio = (file) => {
    if (!file || busy) return
    if (!isAllowedLessonAudioFile(file)) {
      setLocalError('فقط فایل صوتی مثل MP3 یا ضبط صدا مجاز است')
      return
    }
    if (file.size > LESSON_AUDIO_MAX_BYTES) {
      setLocalError('حجم صدا حداکثر ۲۵ مگابایت است')
      return
    }
    revokeAudio()
    const url = URL.createObjectURL(file)
    audioUrlRef.current = url
    setAudioFile(file)
    setAudioPreview(url)
    setLocalError('')
  }

  const startRecording = async () => {
    setLocalError('')
    clearAudio()
    if (!navigator?.mediaDevices?.getUserMedia) {
      setLocalError('مرورگر شما ضبط صدا را پشتیبانی نمی‌کند')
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
          setLocalError('ضبط خالی بود')
          return
        }
        pickAudio(new File([blob], `homework-voice-${Date.now()}.${ext}`, { type: blobType }))
      }
      recorder.start()
      setRecording(true)
      setRecordSeconds(0)
      timerRef.current = setInterval(() => {
        setRecordSeconds((n) => n + 1)
      }, 1000)
    } catch {
      stopTracks()
      setLocalError('دسترسی به میکروفون داده نشد')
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

  const hasProof = !!(imageFile || audioFile)

  const goNext = () => {
    if (recording) {
      setLocalError('ابتدا ضبط را متوقف کنید')
      return
    }
    if (step === 2 && !hasProof) {
      setLocalError('حداقل یک تصویر یا یک صدا برای ارسال لازم است')
      return
    }
    setLocalError('')
    setStep((n) => Math.min(3, n + 1))
  }

  const goBack = () => {
    if (recording) return
    setLocalError('')
    setStep((n) => Math.max(1, n - 1))
  }

  const submit = () => {
    if (!hasProof || busy || recording) {
      setLocalError('حداقل یک تصویر یا یک صدا برای ارسال لازم است')
      return
    }
    onSubmit?.({ image: imageFile, audio: audioFile })
  }

  if (!exercise || typeof document === 'undefined') return null

  const shownError = localError || error

  const dialog = (
    <div
      className={styles.hwModalBackdrop}
      role="presentation"
      onClick={() => !busy && !recording && onClose?.()}
    >
      <div
        className={`${styles.hwStudentModal} ${styles.hwProofDialog}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="hw-proof-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.hwStudentModalHead}>
          <div>
            <h3 id="hw-proof-title">ارسال مدرک تمرین</h3>
            <p>
              {[exercise.subject_title, exercise.title].filter(Boolean).join(' · ')}
            </p>
          </div>
          <button
            type="button"
            className={styles.hwModalClose}
            disabled={busy || recording}
            onClick={() => onClose?.()}
            aria-label="بستن"
          >
            <X size={16} />
          </button>
        </div>

        <ol className={styles.hwProofSteps}>
          {STEPS.map((item) => {
            const done = step > item.id
            const on = step === item.id
            return (
              <li
                key={item.id}
                className={`${styles.hwProofStep} ${on ? styles.hwProofStepOn : ''} ${done ? styles.hwProofStepDone : ''}`}
              >
                <span>{done ? <Check size={12} /> : item.id.toLocaleString('fa-IR')}</span>
                <div>
                  <strong>{item.title}</strong>
                  <small>{item.hint}</small>
                </div>
              </li>
            )
          })}
        </ol>

        {step === 1 ? (
          <section className={styles.hwProofSection}>
            <div className={styles.hwProofSectionHead}>
              <ImagePlus size={15} />
              <strong>تصویر تکلیف</strong>
            </div>
            <p className={styles.hwProofSectionHint}>
              اگر تمرین تصویری است، عکس را انتخاب کنید. اگر فقط صدا می‌فرستید، این مرحله را رد کنید.
            </p>
            <DropZone
              accept="image/*"
              preview={imagePreview || previousImage || undefined}
              previewFile={imageFile}
              label="تصویر را اینجا رها کنید یا انتخاب کنید"
              onFile={pickImage}
            />
          </section>
        ) : null}

        {step === 2 ? (
          <section className={styles.hwProofSection}>
            <div className={styles.hwProofSectionHead}>
              <Mic size={15} />
              <strong>صدای تکلیف</strong>
            </div>
            <p className={styles.hwProofSectionHint}>
              برای تمرین‌هایی مثل بلندخوانی، صدا را ضبط کنید یا فایل آماده بگذارید. اگر فقط تصویر دارید، این مرحله را رد کنید.
            </p>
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
                  disabled={busy}
                >
                  <Mic size={15} />
                  شروع ضبط صدا
                </button>
              )}
              <label className={`${styles.lessonAudioUpload} ${busy || recording ? styles.lessonAudioDisabled : ''}`}>
                <Upload size={15} />
                آپلود صدا
                <input
                  type="file"
                  accept={LESSON_AUDIO_ACCEPT}
                  hidden
                  disabled={busy || recording}
                  onChange={(e) => {
                    pickAudio(e.target.files?.[0])
                    e.target.value = ''
                  }}
                />
              </label>
            </div>
            {recording ? (
              <p className={styles.lessonAudioLive}>در حال ضبط… پس از توقف می‌توانید گوش کنید.</p>
            ) : null}
            {audioPreview ? (
              <div className={styles.lessonAudioPending}>
                <strong>پیش‌نمایش صدا</strong>
                <audio controls src={audioPreview} />
                <button
                  type="button"
                  className={styles.btnGhost}
                  disabled={busy}
                  onClick={clearAudio}
                >
                  <Trash2 size={13} />
                  حذف این صدا
                </button>
              </div>
            ) : previousAudio ? (
              <div className={styles.lessonAudioPending}>
                <strong>صدای قبلی</strong>
                <audio controls src={previousAudio} />
              </div>
            ) : null}
          </section>
        ) : null}

        {step === 3 ? (
          <div className={styles.hwProofConfirm}>
            <strong>بازبینی مدرک</strong>
            <ul>
              <li>
                <span>تصویر</span>
                <em>{imageFile ? 'آماده ارسال' : 'ارسال نمی‌شود'}</em>
              </li>
              <li>
                <span>صدا</span>
                <em>{audioFile ? 'آماده ارسال' : 'ارسال نمی‌شود'}</em>
              </li>
            </ul>
            {imagePreview ? (
              <img src={imagePreview} alt="" className={styles.hwProofConfirmImage} />
            ) : null}
            {audioPreview ? <audio controls src={audioPreview} /> : null}
            <p>آیا از ارسال تکلیف اطمینان دارید؟</p>
          </div>
        ) : null}

        {shownError ? <div className={styles.err}>{shownError}</div> : null}

        <div className={styles.hwStudentModalActions}>
          {step > 1 ? (
            <button
              type="button"
              className={styles.btnGhost}
              disabled={busy || recording}
              onClick={goBack}
            >
              <ChevronRight size={14} />
              قبلی
            </button>
          ) : (
            <button
              type="button"
              className={styles.btnGhost}
              disabled={busy || recording}
              onClick={() => onClose?.()}
            >
              انصراف
            </button>
          )}
          {step < 3 ? (
            <button
              type="button"
              className={styles.btnAccent}
              disabled={busy || recording}
              onClick={goNext}
            >
              بعدی
              <ChevronLeft size={14} />
            </button>
          ) : (
            <button
              type="button"
              className={styles.btnAccent}
              disabled={busy || !hasProof}
              onClick={submit}
            >
              {busy ? 'در حال ارسال…' : 'ارسال'}
            </button>
          )}
        </div>
      </div>
    </div>
  )

  return createPortal(dialog, document.body)
}
