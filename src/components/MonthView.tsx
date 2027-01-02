import { AlertCircle, Bell, CheckSquare, Repeat } from 'lucide-react'
import {
  getHolidayPillClasses,
  getIndianHolidaysForDate,
} from '../data/indianHolidays'
import { MOOD_EMOJI_MAP } from '../lib/constants'
import {
  formatTime12h,
  getMonthGridDays,
  hexToRgba,
  todayDateStr,
  toDateStr,
} from '../lib/dates'
import type {
  CalendarEventOccurrence,
  DailyNote,
  TaskItem,
} from '../types/mycal'

interface MonthViewProps {
  currentDate: Date
  selectedDate: string
  occurrencesByDate: Record<string, CalendarEventOccurrence[]>
  notesByDate: Record<string, DailyNote>
  tasksByDate: Record<string, TaskItem[]>
  onSelectDate: (dateStr: string) => void
  onEditEvent: (occ: CalendarEventOccurrence) => void
  showIndianHolidays: boolean
  hasMediaBackground: boolean
}

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

function hasNoteContent(note: DailyNote | undefined): boolean {
  if (!note) return false
  return Boolean(
    note.summary?.trim() ||
      note.title?.trim() ||
      note.body?.trim() ||
      note.night_reflection?.trim() ||
      note.mood?.trim(),
  )
}

export function MonthView({
  currentDate,
  selectedDate,
  occurrencesByDate,
  notesByDate,
  tasksByDate,
  onSelectDate,
  onEditEvent,
  showIndianHolidays,
  hasMediaBackground,
}: MonthViewProps) {
  const days = getMonthGridDays(currentDate)
  const todayStr = todayDateStr()
  const activeMonth = currentDate.getMonth()

  return (
    <div
      className={`flex h-full min-h-0 flex-col ${
        hasMediaBackground
          ? 'bg-[#131314]/55 backdrop-blur-sm'
          : 'bg-[#131314]'
      }`}
    >
      {/* Weekday Header Row */}
      <div
        className={`grid grid-cols-7 border-b border-[#3c4043]/80 ${
          hasMediaBackground ? 'bg-[#1e1f20]/70' : 'bg-[#1e1f20]/60'
        }`}
      >
        {WEEKDAYS.map((day, idx) => {
          const isSun = idx === 0
          return (
            <div
              key={day}
              className={`py-2 text-center text-[11px] font-medium tracking-wider ${
                isSun
                  ? 'bg-rose-500/[0.09] font-semibold text-[#f28b82]'
                  : 'text-[#9aa0a6]'
              }`}
            >
              {day}
            </div>
          )
        })}
      </div>

      {/* 6-row Month Grid */}
      <div className="grid min-h-0 flex-1 grid-cols-7 grid-rows-6">
        {days.map((day, idx) => {
          const dateStr = toDateStr(day)
          const isSunday = day.getDay() === 0
          const isCurrentMonth = day.getMonth() === activeMonth
          const isToday = dateStr === todayStr
          const isSelected = dateStr === selectedDate
          const dayEvents = occurrencesByDate[dateStr] ?? []
          const holidays = showIndianHolidays
            ? getIndianHolidaysForDate(dateStr)
            : []
          const note = notesByDate[dateStr]
          const notePresent = hasNoteContent(note)
          const dayTasks = tasksByDate[dateStr] ?? []
          const tasksDone = dayTasks.filter((t) => t.completed).length
          const allTasksDone = dayTasks.length > 0 && tasksDone === dayTasks.length

          const maxHolidays = holidays.length > 0 ? Math.min(holidays.length, 2) : 0
          const visibleHolidays = holidays.slice(0, maxHolidays)
          const maxEvents = Math.max(1, 3 - visibleHolidays.length)
          const visibleEvents = dayEvents.slice(0, maxEvents)
          const overflowCount =
            holidays.length -
            visibleHolidays.length +
            (dayEvents.length - visibleEvents.length)

          const isLastCol = (idx + 1) % 7 === 0
          const isLastRow = idx >= 35

          const cellBgClass = isSelected
            ? isSunday
              ? 'bg-rose-500/[0.12] ring-1 ring-inset ring-[#8ab4f8]/65'
              : 'bg-[#8ab4f8]/10 ring-1 ring-inset ring-[#8ab4f8]/55'
            : isSunday
              ? hasMediaBackground
                ? isCurrentMonth
                  ? 'bg-rose-500/[0.10] hover:bg-rose-500/[0.16]'
                  : 'bg-rose-500/[0.06] hover:bg-rose-500/[0.12]'
                : isCurrentMonth
                  ? 'bg-[#24181b]/75 hover:bg-[#2d1d21]/90'
                  : 'bg-[#1c1315]/70 hover:bg-[#26191c]/85'
              : hasMediaBackground
                ? isCurrentMonth
                  ? 'bg-[#131314]/35 hover:bg-[#1e1f20]/65'
                  : 'bg-[#0e0f10]/45 hover:bg-[#1a1b1d]/65'
                : isCurrentMonth
                  ? 'bg-[#131314] hover:bg-[#1e1f20]/90'
                  : 'bg-[#101012] hover:bg-[#1a1b1d]'

          return (
            <div
              key={dateStr}
              role="button"
              tabIndex={0}
              onClick={() => onSelectDate(dateStr)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onSelectDate(dateStr)
                }
              }}
              className={`group relative flex min-h-[84px] cursor-pointer flex-col overflow-hidden p-1 transition sm:min-h-[104px] sm:p-1.5 ${
                !isLastCol ? 'border-r border-[#3c4043]/60' : ''
              } ${!isLastRow ? 'border-b border-[#3c4043]/60' : ''} ${cellBgClass}`}
            >
              {/* Date Header Row */}
              <div className="mb-1 flex items-center justify-between gap-1">
                <span
                  className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs font-medium transition ${
                    isToday
                      ? 'bg-[#8ab4f8] font-semibold text-[#131314]'
                      : isSunday
                        ? isCurrentMonth
                          ? 'font-semibold text-[#f28b82] group-hover:bg-rose-500/20'
                          : 'text-[#f28b82]/55 group-hover:bg-rose-500/15'
                        : isCurrentMonth
                          ? 'text-[#e3e3e3] group-hover:bg-[#282a2c]'
                          : 'text-[#6b7075]'
                  }`}
                >
                  {day.getDate() === 1 && !isToday
                    ? `${day.toLocaleDateString('en-US', { month: 'short' })} 1`
                    : day.getDate()}
                </span>

                {/* Indicators: note dot, mood, task badge */}
                <div className="flex items-center gap-1">
                  {note?.mood && MOOD_EMOJI_MAP[note.mood] && (
                    <span
                      className="hidden text-[11px] leading-none sm:inline"
                      title={`Mood: ${note.mood}`}
                    >
                      {MOOD_EMOJI_MAP[note.mood]}
                    </span>
                  )}
                  {notePresent && (
                    <span
                      className="h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_6px_rgba(252,211,77,0.65)]"
                      title="Has daily note"
                    />
                  )}
                  {dayTasks.length > 0 && (
                    <span
                      className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none ${
                        allTasksDone
                          ? 'bg-[#81c995]/20 text-[#81c995]'
                          : 'bg-[#282a2c]/90 text-[#c4c7c5]'
                      }`}
                      title={`${tasksDone} of ${dayTasks.length} tasks done`}
                    >
                      <CheckSquare className="hidden h-2.5 w-2.5 sm:inline" />
                      {tasksDone}/{dayTasks.length}
                    </span>
                  )}
                </div>
              </div>

              {/* Read-only Holiday Badges + User Event Pills */}
              <div className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-hidden">
                {visibleHolidays.map((h) => (
                  <div
                    key={`h-${h.date}-${h.name}`}
                    className={`flex w-full items-center gap-1 truncate rounded-md px-1.5 py-0.5 text-left text-[9px] font-medium leading-tight sm:text-[10px] ${getHolidayPillClasses(h.kind)}`}
                    title={`${h.emoji} ${h.name} — ${h.badge} (Read-only)`}
                  >
                    <span className="hidden shrink-0 sm:inline">{h.emoji}</span>
                    <span className="truncate">{h.name}</span>
                  </div>
                ))}

                {visibleEvents.map((ev) => {
                  const pillColor = ev.color || '#8ab4f8'
                  return (
                    <button
                      key={`${ev.id}-${ev.occurrence_date}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onEditEvent(ev)
                      }}
                      className="flex w-full items-center gap-1 truncate rounded-md px-1.5 py-0.5 text-left text-[10px] font-medium leading-tight transition hover:brightness-115 sm:text-[11px]"
                      style={{
                        backgroundColor: hexToRgba(pillColor, 0.22),
                        color: pillColor,
                        borderLeft: `2.5px solid ${pillColor}`,
                      }}
                      title={`${ev.title} (${formatTime12h(ev.start_time)} – ${formatTime12h(ev.end_time)})`}
                    >
                      {ev.event_type === 'deadline' && (
                        <AlertCircle className="h-2.5 w-2.5 shrink-0" />
                      )}
                      {ev.event_type === 'reminder' && (
                        <Bell className="h-2.5 w-2.5 shrink-0" />
                      )}
                      {ev.event_type === 'event' && (
                        <span className="hidden shrink-0 text-[9px] opacity-80 lg:inline">
                          {formatTime12h(ev.start_time).replace(':00 ', '')}
                        </span>
                      )}
                      <span className="truncate">{ev.title}</span>
                      {ev.recurrence !== 'none' && (
                        <Repeat className="ml-auto hidden h-2.5 w-2.5 shrink-0 opacity-70 sm:inline" />
                      )}
                    </button>
                  )
                })}

                {overflowCount > 0 && (
                  <div className="px-1 text-[10px] font-medium text-[#9aa0a6]">
                    +{overflowCount} more
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
