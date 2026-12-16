/** کمک‌تابع‌های تاریخ برگزاری نمایشگاه */

export function festivalStartIso(festival) {
  return festival?.effective_start || festival?.start_date || null
}

export function festivalEndIso(festival) {
  return festival?.effective_end || festival?.end_date || null
}

function startOfLocalDay(iso) {
  if (!iso) return null
  const d = new Date(`${String(iso).slice(0, 10)}T00:00:00`)
  return Number.isNaN(d.getTime()) ? null : d
}

function endOfLocalDay(iso) {
  if (!iso) return null
  const d = new Date(`${String(iso).slice(0, 10)}T23:59:59.999`)
  return Number.isNaN(d.getTime()) ? null : d
}

/**
 * upcoming | live | past | undated
 */
export function getFestivalScheduleStatus(festival, now = new Date()) {
  const start = startOfLocalDay(festivalStartIso(festival))
  const end = endOfLocalDay(festivalEndIso(festival)) || start

  if (!start && !end) return 'undated'
  if (end && now > end) return 'past'
  if (start && now < start) return 'upcoming'
  return 'live'
}

/** نمایشگاه‌هایی که هنوز تمام نشده‌اند (پیش‌رو + در حال برگزاری) */
export function listActiveUpcomingFestivals(list = [], now = new Date()) {
  return (Array.isArray(list) ? list : [])
    .map((f) => ({
      festival: f,
      status: getFestivalScheduleStatus(f, now),
      startMs: startOfLocalDay(festivalStartIso(f))?.getTime() ?? Number.MAX_SAFE_INTEGER,
    }))
    .filter((x) => x.status === 'upcoming' || x.status === 'live' || x.status === 'undated')
    .sort((a, b) => {
      const rank = { live: 0, upcoming: 1, undated: 2 }
      const ra = rank[a.status] ?? 9
      const rb = rank[b.status] ?? 9
      if (ra !== rb) return ra - rb
      return a.startMs - b.startMs
    })
    .map((x) => x.festival)
}

export function getCountdownParts(targetDate, now = new Date()) {
  if (!targetDate) {
    return { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0, done: true }
  }
  const diff = targetDate.getTime() - now.getTime()
  if (diff <= 0) {
    return { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0, done: true }
  }
  const totalSec = Math.floor(diff / 1000)
  const days = Math.floor(totalSec / 86400)
  const hours = Math.floor((totalSec % 86400) / 3600)
  const minutes = Math.floor((totalSec % 3600) / 60)
  const seconds = totalSec % 60
  return { total: diff, days, hours, minutes, seconds, done: false }
}

export function festivalTargetDate(festival) {
  const status = getFestivalScheduleStatus(festival)
  if (status === 'upcoming') return startOfLocalDay(festivalStartIso(festival))
  if (status === 'live') return endOfLocalDay(festivalEndIso(festival))
  return null
}
