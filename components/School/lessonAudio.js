const CLEAR_AUDIO_TYPES = new Set(['mp3', 'm4a', 'aac', 'wav', 'ogg', 'oga', 'mpga', 'mpeg'])

export const LESSON_AUDIO_ACCEPT = 'audio/mpeg,audio/mp3,.mp3,audio/mp4,audio/x-m4a,.m4a,audio/wav,.wav,audio/ogg,.ogg,audio/aac,.aac,audio/webm,.webm'
export const LESSON_AUDIO_MAX_BYTES = 25 * 1024 * 1024

export function isLessonAudio(att) {
  if (!att) return false
  if (String(att.kind || '').toLowerCase() === 'audio') return true
  const type = String(att.file_type || '').toLowerCase().replace(/^\./, '')
  if (CLEAR_AUDIO_TYPES.has(type)) return true
  const name = `${att.title || ''} ${att.file_url || ''}`
  return /\.(mp3|m4a|aac|wav|ogg|oga)(\?|#|$)/i.test(name)
}

export function lessonAudioItems(attachments) {
  return (attachments || []).filter(isLessonAudio)
}

export function lessonFileItems(attachments) {
  return (attachments || []).filter((a) => !isLessonAudio(a))
}

export function isAllowedLessonAudioFile(file) {
  if (!file) return false
  const name = String(file.name || '')
  const type = String(file.type || '').toLowerCase()
  if (type.startsWith('audio/')) return true
  return /\.(mp3|m4a|aac|wav|ogg|oga|webm|mp4)$/i.test(name)
}
