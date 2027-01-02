import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertCircle, Bell, FileText, Repeat } from 'lucide-react'
import {
  getHolidayPillClasses,
  getIndianHolidaysForDate,
} from '../data/indianHolidays'
import {
  formatTime12h,
  getWeekDays,
  hexToRgba,
  layoutDayEvents,
  minutesToTime,
  todayDateStr,
  toDateStr,
} from '../lib/dates'
import type {
  CalendarEventOccurrence,
  DailyNote,
  TaskItem,
} from '../types/mycal'

interface TimeGridViewProps {
  mode: 'week' | 'day'
  currentDate: Date
  selectedDate: string
  occurrencesByDate: Record<string, CalendarEventOccurrence[]>
  notesByDate: Record<string, DailyNote>
  tasksByDate: Record<string, TaskItem[]>
  onSelectDate: (dateStr: string) => void
  onSlotClick: (dateStr: string, startTime: string, endTime: string) => void
  onEditEvent: (occ: CalendarEventOccurrence) => void
  showIndianHolidays: boolean
  hasMediaBackground: boolean
}

const HOUR_HEIGHT = 60
const HOURS = Array.from({ length: 24 }, (_, i) => i)

function formatHourLabel(hour: number): string {
  if (hour === 0) return '12 AM'
  if (hour === 12) return '12 PM'
  return hour < 12 ? `${hour} AM` : `${hour - 12} PM`
}

export function TimeGridView({
  mode,
  currentDate,
  selectedDate,
  occurrencesByDate,
  notesByDate,
  tasksByDate,
  onSelectDate,
  onSlotClick,
  onEditEvent,
  showIndianHolidays,
  hasMediaBackground,
}: TimeGridViewProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const [now, setNow] = useState(() => new Date())

  const days = useMemo(
    () => (mode === 'week' ? getWeekDays(currentDate) : [currentDate]),
    [mode, currentDate],
  )

  const todayStr = todayDateStr()
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const nowTopPx = (nowMinutes / 60) * HOUR_HEIGHT

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (!scrollRef.current) return
    const targetHour = Math.max(0, new Date().getHours() - 2)
    scrollRef.current.scrollTop = targetHour * HOUR_HEIGHT
  }, [mode])

  return (
    <div
      className={`flex h-full min-h-0 flex-col ${
        hasMediaBackground
          ? 'bg-[#131314]/55 backdrop-blur-sm'
          : 'bg-[#131314]'
      }`}
    >
      {/* Day Header Row */}
      <div
        className={`flex border-b border-[#3c4043]/80 ${
          hasMediaBackground ? 'bg-[#1e1f20]/70' : 'bg-[#1e1f20]/70'
        }`}
      >
        {/* Gutter for time labels */}
        <div className="w-14 shrink-0 border-r border-[#3c4043]/50 sm:w-16" />

        <div
          className={`grid flex-1 ${
            mode === 'week' ? 'grid-cols-7' : 'grid-cols-1'
          }`}
        >
          {days.map((day) => {
            const dateStr = toDateStr(day)
            const isSunday = day.getDay() === 0
            const isToday = dateStr === todayStr
            const isSelected = dateStr === selectedDate
            const holidays = showIndianHolidays
              ? getIndianHolidaysForDate(dateStr)
              : []
            const note = notesByDate[dateStr]
            const hasNote = Boolean(
              note?.summary?.trim() ||
                note?.title?.trim() ||
                note?.body?.trim() ||
                note?.night_reflection?.trim(),
            )
            const dayTasks = tasksByDate[dateStr] ?? []
            const doneCount = dayTasks.filter((t) => t.completed).length

            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => onSelectDate(dateStr)}
                className={`flex flex-col items-center justify-center gap-0.5 border-r border-[#3c4043]/40 px-1 py-2 text-center transition last:border-r-0 ${
                  isSelected
                    ? 'bg-[#8ab4f8]/10'
                    : isSunday
                      ? 'bg-rose-500/[0.09] hover:bg-rose-500/[0.15]'
                      : 'hover:bg-[#282a2c]/80'
                }`}
                title="Open daily notes & summary"
              >
                <span
                  className={`text-[10px] font-medium uppercase tracking-wider sm:text-[11px] ${
                    isToday
                      ? 'text-[#8ab4f8]'
                      : isSunday
                        ? 'font-semibold text-[#f28b82]'
                        : 'text-[#9aa0a6]'
                  }`}
                >
                  {day.toLocaleDateString('en-US', {
                    weekday: mode === 'day' ? 'long' : 'short',
                  })}
                </span>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium sm:h-8 sm:w-8 sm:text-base ${
                      isToday
                        ? 'bg-[#8ab4f8] font-semibold text-[#131314]'
                        : isSunday
                          ? 'font-semibold text-[#f28b82]'
                          : 'text-[#e3e3e3]'
                    }`}
                  >
                    {day.getDate()}
                  </span>
                  {hasNote && (
                    <span
                      className="h-2 w-2 rounded-full bg-amber-300"
                      title="Has daily note"
                    />
                  )}
                </div>

                {/* Read-only Holiday Pills in Week / Day Header */}
                {holidays.length > 0 && (
                  <div className="mt-0.5 flex max-w-full flex-wrap items-center justify-center gap-1 px-0.5">
                    {holidays.slice(0, mode === 'day' ? 4 : 1).map((h) => (
                      <span
                        key={`hd-${h.date}-${h.name}`}
                        className={`max-w-full truncate rounded-md px-1.5 py-0.5 text-[9px] font-medium leading-none sm:text-[10px] ${getHolidayPillClasses(h.kind)}`}
                        title={`${h.emoji} ${h.name} — ${h.badge}`}
                      >
                        {h.emoji} {h.name}
                        {mode === 'day' ? ` · ${h.badge}` : ''}
                      </span>
                    ))}
                    {mode === 'week' && holidays.length > 1 && (
                      <span className="text-[9px] text-[#9aa0a6]">
                        +{holidays.length - 1}
                      </span>
                    )}
                  </div>
                )}

                {mode === 'day' && (
                  <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#9aa0a6]">
                    <FileText className="h-3 w-3 text-amber-300" />
                    Open workspace drawer
                    {dayTasks.length > 0 && ` • ${doneCount}/${dayTasks.length} tasks`}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Scrollable Hourly Grid */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-auto">
        <div
          className="relative flex min-w-[520px] sm:min-w-0"
          style={{ height: `${HOUR_HEIGHT * 24}px` }}
        >
          {/* Time Labels Column */}
          <div
            className={`relative w-14 shrink-0 border-r border-[#3c4043]/60 sm:w-16 ${
              hasMediaBackground ? 'bg-[#131314]/50' : 'bg-[#131314]'
            }`}
          >
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="relative pr-2 text-right text-[10px] text-[#9aa0a6] sm:text-[11px]"
                style={{ height: `${HOUR_HEIGHT}px` }}
              >
                {hour > 0 && (
                  <span className="relative -top-2 inline-block">
                    {formatHourLabel(hour)}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Day Columns */}
          <div
            className={`relative grid flex-1 ${
              mode === 'week' ? 'grid-cols-7' : 'grid-cols-1'
            }`}
          >
            {days.map((day) => {
              const dateStr = toDateStr(day)
              const isSunday = day.getDay() === 0
              const isToday = dateStr === todayStr
              const dayEvents = occurrencesByDate[dateStr] ?? []
              const positioned = layoutDayEvents(dayEvents, HOUR_HEIGHT)

              return (
                <div
                  key={dateStr}
                  className={`relative border-r border-[#3c4043]/50 last:border-r-0 ${
                    isSunday
                      ? hasMediaBackground
                        ? 'bg-rose-500/[0.08]'
                        : 'bg-rose-500/[0.05]'
                      : ''
                  }`}
                >
                  {/* Clickable Hour Slots */}
                  {HOURS.map((hour) => (
                    <div
                      key={hour}
                      role="button"
                      tabIndex={-1}
                      onClick={() =>
                        onSlotClick(
                          dateStr,
                          minutesToTime(hour * 60),
                          minutesToTime(Math.min(23 * 60 + 59, (hour + 1) * 60)),
                        )
                      }
                      className={`border-b border-[#3c4043]/40 transition ${
                        isSunday
                          ? 'hover:bg-rose-500/[0.12]'
                          : 'hover:bg-[#282a2c]/50'
                      }`}
                      style={{ height: `${HOUR_HEIGHT}px` }}
                    />
                  ))}

                  {/* Live Red Current-Time Line */}
                  {isToday && (
                    <div
                      className="pointer-events-none absolute left-0 right-0 z-20 flex items-center"
                      style={{ top: `${nowTopPx}px` }}
                    >
                      <span className="-ml-1.5 h-3 w-3 rounded-full bg-[#ea4335] shadow-[0_0_8px_rgba(234,67,53,0.8)]" />
                      <div className="h-[2px] flex-1 bg-[#ea4335]" />
                    </div>
                  )}

                  {/* Event Blocks */}
                  {positioned.map(({ event, col, totalCols, topPx, heightPx }) => {
                    const color = event.color || '#8ab4f8'
                    const widthPct = 100 / totalCols
                    const leftPct = col * widthPct

                    return (
                      <button
                        key={`${event.id}-${event.occurrence_date}`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onEditEvent(event)
                        }}
                        className="absolute z-10 flex flex-col overflow-hidden rounded-lg px-2 py-1 text-left shadow-md transition hover:z-30 hover:brightness-115"
                        style={{
                          top: `${topPx}px`,
                          height: `${heightPx}px`,
                          left: `calc(${leftPct}% + 2px)`,
                          width: `calc(${widthPct}% - 4px)`,
                          backgroundColor: hexToRgba(color, 0.26),
                          borderLeft: `3px solid ${color}`,
                          color: '#e3e3e3',
                        }}
                      >
                        <div className="flex items-center gap-1">
                          {event.event_type === 'deadline' && (
                            <AlertCircle
                              className="h-3 w-3 shrink-0"
                              style={{ color }}
                            />
                          )}
                          {event.event_type === 'reminder' && (
                            <Bell
                              className="h-3 w-3 shrink-0"
                              style={{ color }}
                            />
                          )}
                          <span
                            className="truncate text-xs font-semibold leading-tight"
                            style={{ color }}
                          >
                            {event.title}
                          </span>
                          {event.recurrence !== 'none' && (
                            <Repeat
                              className="ml-auto h-3 w-3 shrink-0 opacity-75"
                              style={{ color }}
                            />
                          )}
                        </div>
                        {heightPx >= 38 && (
                          <div className="mt-0.5 truncate text-[10px] text-[#c4c7c5]">
                            {formatTime12h(event.start_time)} –{' '}
                            {formatTime12h(event.end_time)}
                            {mode === 'day' && event.category
                              ? ` • ${event.category}`
                              : ''}
                          </div>
                        )}
                        {mode === 'day' && heightPx >= 64 && event.description && (
                          <div className="mt-1 line-clamp-2 text-[11px] text-[#9aa0a6]">
                            {event.description}
                          </div>
                        )}
                      </button>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
