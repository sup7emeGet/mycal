import type { CalendarEvent, CalendarEventOccurrence } from '../types/mycal'

const PAD = (n: number) => String(n).padStart(2, '0')

export function toDateStr(date: Date): string {
  return `${date.getFullYear()}-${PAD(date.getMonth() + 1)}-${PAD(date.getDate())}`
}

export function parseDateStr(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function todayDateStr(): string {
  return toDateStr(new Date())
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  next.setDate(next.getDate() + days)
  return next
}

export function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1)
}

export function startOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  d.setDate(d.getDate() - d.getDay())
  return d
}

export function endOfWeek(date: Date): Date {
  return addDays(startOfWeek(date), 6)
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0)
}

export function getMonthGridDays(anchor: Date): Date[] {
  const first = startOfMonth(anchor)
  const gridStart = startOfWeek(first)
  const days: Date[] = []
  for (let i = 0; i < 42; i++) {
    days.push(addDays(gridStart, i))
  }
  return days
}

export function getWeekDays(anchor: Date): Date[] {
  const start = startOfWeek(anchor)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

export function normalizeTime(time: string | null | undefined, fallback = '09:00'): string {
  if (!time) return fallback
  const parts = time.trim().split(':')
  const hh = Number(parts[0])
  const mm = Number(parts[1] ?? 0)
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return fallback
  return `${PAD(Math.min(23, Math.max(0, hh)))}:${PAD(Math.min(59, Math.max(0, mm)))}`
}

export function timeToMinutes(time: string | null | undefined): number {
  const norm = normalizeTime(time, '00:00')
  const [hh, mm] = norm.split(':').map(Number)
  return hh * 60 + mm
}

export function minutesToTime(minutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(minutes)))
  return `${PAD(Math.floor(clamped / 60))}:${PAD(clamped % 60)}`
}

export function formatTime12h(time: string | null | undefined): string {
  const norm = normalizeTime(time, '00:00')
  const [hh, mm] = norm.split(':').map(Number)
  const suffix = hh >= 12 ? 'PM' : 'AM'
  const hour12 = hh % 12 === 0 ? 12 : hh % 12
  return mm === 0 ? `${hour12} ${suffix}` : `${hour12}:${PAD(mm)} ${suffix}`
}

export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds || 0))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${PAD(m)}:${PAD(s)}`
}

export function formatMonthYear(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

export function formatWeekRange(anchor: Date): string {
  const start = startOfWeek(anchor)
  const end = endOfWeek(anchor)
  const sameMonth = start.getMonth() === end.getMonth()
  const sameYear = start.getFullYear() === end.getFullYear()

  if (sameMonth && sameYear) {
    return `${start.toLocaleDateString('en-US', { month: 'long' })} ${start.getDate()} – ${end.getDate()}, ${start.getFullYear()}`
  }
  if (sameYear) {
    return `${start.toLocaleDateString('en-US', { month: 'short' })} ${start.getDate()} – ${end.toLocaleDateString('en-US', { month: 'short' })} ${end.getDate()}, ${start.getFullYear()}`
  }
  return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} – ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
}

export function formatFullDate(dateStr: string): string {
  const date = parseDateStr(dateStr)
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatShortDate(dateStr: string): string {
  const date = parseDateStr(dateStr)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

/**
 * Returns true if the given event occurs on `targetDate`.
 */
export function eventOccursOnDate(event: CalendarEvent, targetDateStr: string): boolean {
  if (!event.event_date) return false
  if (targetDateStr < event.event_date) return false

  if (event.recurrence === 'none' || !event.recurrence) {
    return targetDateStr === event.event_date
  }
  if (event.recurrence === 'daily') {
    return true
  }

  const origin = parseDateStr(event.event_date)
  const target = parseDateStr(targetDateStr)

  if (event.recurrence === 'weekly') {
    return origin.getDay() === target.getDay()
  }
  if (event.recurrence === 'monthly') {
    return origin.getDate() === target.getDate()
  }
  if (event.recurrence === 'yearly') {
    return origin.getMonth() === target.getMonth() && origin.getDate() === target.getDate()
  }
  return false
}

/**
 * Expand all events (including recurring ones) into occurrences across [rangeStartStr, rangeEndStr].
 */
export function expandEventsForRange(
  events: CalendarEvent[],
  rangeStartStr: string,
  rangeEndStr: string,
): CalendarEventOccurrence[] {
  const start = parseDateStr(rangeStartStr)
  const end = parseDateStr(rangeEndStr)
  const days: string[] = []
  for (let d = new Date(start.getFullYear(), start.getMonth(), start.getDate()); d <= end; d.setDate(d.getDate() + 1)) {
    days.push(toDateStr(d))
  }

  const occurrences: CalendarEventOccurrence[] = []
  for (const event of events) {
    const normalizedStart = normalizeTime(event.start_time, '09:00')
    const normalizedEnd = normalizeTime(event.end_time, '10:00')
    for (const dayStr of days) {
      if (eventOccursOnDate(event, dayStr)) {
        occurrences.push({
          ...event,
          start_time: normalizedStart,
          end_time: normalizedEnd,
          occurrence_date: dayStr,
          is_recurring_instance: event.recurrence !== 'none' && dayStr !== event.event_date,
        })
      }
    }
  }

  occurrences.sort((a, b) => {
    if (a.occurrence_date !== b.occurrence_date) {
      return a.occurrence_date.localeCompare(b.occurrence_date)
    }
    return timeToMinutes(a.start_time) - timeToMinutes(b.start_time)
  })

  return occurrences
}

export function groupOccurrencesByDate(
  occurrences: CalendarEventOccurrence[],
): Record<string, CalendarEventOccurrence[]> {
  const map: Record<string, CalendarEventOccurrence[]> = {}
  for (const occ of occurrences) {
    if (!map[occ.occurrence_date]) map[occ.occurrence_date] = []
    map[occ.occurrence_date].push(occ)
  }
  return map
}

export function isNightCheckinWindow(now: Date = new Date()): boolean {
  const hour = now.getHours()
  return hour >= 22 && hour <= 23
}

/**
 * Simple overlap column layout for timed events in Week/Day views.
 */
export interface PositionedEvent {
  event: CalendarEventOccurrence
  col: number
  totalCols: number
  topPx: number
  heightPx: number
}

export function layoutDayEvents(
  events: CalendarEventOccurrence[],
  hourHeight: number,
): PositionedEvent[] {
  const sorted = [...events].sort((a, b) => {
    const startDiff = timeToMinutes(a.start_time) - timeToMinutes(b.start_time)
    if (startDiff !== 0) return startDiff
    return timeToMinutes(b.end_time) - timeToMinutes(a.end_time)
  })

  const clusters: CalendarEventOccurrence[][] = []
  let currentCluster: CalendarEventOccurrence[] = []
  let clusterEnd = -1

  for (const ev of sorted) {
    const s = timeToMinutes(ev.start_time)
    const e = Math.max(s + 30, timeToMinutes(ev.end_time))
    if (currentCluster.length === 0 || s < clusterEnd) {
      currentCluster.push(ev)
      clusterEnd = Math.max(clusterEnd, e)
    } else {
      clusters.push(currentCluster)
      currentCluster = [ev]
      clusterEnd = e
    }
  }
  if (currentCluster.length > 0) clusters.push(currentCluster)

  const positioned: PositionedEvent[] = []
  for (const cluster of clusters) {
    const columnEnds: number[] = []
    const temp: { event: CalendarEventOccurrence; col: number; start: number; end: number }[] = []

    for (const ev of cluster) {
      const start = timeToMinutes(ev.start_time)
      const end = Math.max(start + 30, timeToMinutes(ev.end_time))
      let col = columnEnds.findIndex((colEnd) => colEnd <= start)
      if (col === -1) {
        col = columnEnds.length
        columnEnds.push(end)
      } else {
        columnEnds[col] = end
      }
      temp.push({ event: ev, col, start, end })
    }

    const totalCols = columnEnds.length || 1
    for (const item of temp) {
      positioned.push({
        event: item.event,
        col: item.col,
        totalCols,
        topPx: (item.start / 60) * hourHeight,
        heightPx: Math.max(24, ((item.end - item.start) / 60) * hourHeight - 2),
      })
    }
  }

  return positioned
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return `rgba(138, 180, 248, ${alpha})`
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}
