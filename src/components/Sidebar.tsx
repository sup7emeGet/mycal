import { useMemo, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Plus, X } from 'lucide-react'
import { getIndianHolidaysForDate } from '../data/indianHolidays'
import { CATEGORIES } from '../lib/constants'
import {
  addMonths,
  getMonthGridDays,
  todayDateStr,
  toDateStr,
} from '../lib/dates'

interface SidebarProps {
  open: boolean
  onCloseMobile: () => void
  selectedDate: string
  onSelectDate: (dateStr: string) => void
  onCreateEvent: () => void
  visibleCategories: Record<string, boolean>
  onToggleCategory: (category: string) => void
  eventDates: Set<string>
  noteDates: Set<string>
  todaySummary: {
    events: number
    tasksDone: number
    tasksTotal: number
  }
  showIndianHolidays: boolean
  hasMediaBackground: boolean
}

const WEEKDAY_INITIALS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export function Sidebar({
  open,
  onCloseMobile,
  selectedDate,
  onSelectDate,
  onCreateEvent,
  visibleCategories,
  onToggleCategory,
  eventDates,
  noteDates,
  todaySummary,
  showIndianHolidays,
  hasMediaBackground,
}: SidebarProps) {
  const [miniMonth, setMiniMonth] = useState<Date>(() => new Date())
  const todayStr = todayDateStr()

  const miniDays = useMemo(() => getMonthGridDays(miniMonth), [miniMonth])
  const miniMonthLabel = miniMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  const content = (
    <aside
      className={`flex h-full w-64 shrink-0 flex-col border-r border-[#3c4043]/60 px-3 py-4 text-[#e3e3e3] ${
        hasMediaBackground
          ? 'bg-[#1e1f20]/75 backdrop-blur-md'
          : 'bg-[#1e1f20]'
      }`}
    >
      {/* Mobile close row */}
      <div className="mb-3 flex items-center justify-between md:hidden">
        <div className="flex items-center gap-2">
          <img
            src="/icon-192.png"
            alt="MyCal"
            className="h-7 w-7 rounded-lg bg-black object-cover"
          />
          <span className="font-medium">MyCal</span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="rounded-full p-1.5 text-[#9aa0a6] hover:bg-[#282a2c] hover:text-[#e3e3e3]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* + Create button */}
      <button
        type="button"
        onClick={() => {
          onCreateEvent()
          onCloseMobile()
        }}
        className="mb-5 flex w-fit items-center gap-3 rounded-2xl border border-[#3c4043]/80 bg-[#282a2c] px-5 py-3 text-sm font-medium text-[#e3e3e3] shadow-lg shadow-black/30 transition hover:bg-[#333639] active:scale-[0.98]"
      >
        <Plus className="h-5 w-5 text-[#8ab4f8]" />
        <span>Create</span>
      </button>

      {/* Mini Month Calendar */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="text-sm font-medium text-[#e3e3e3]">
            {miniMonthLabel}
          </span>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => setMiniMonth((m) => addMonths(m, -1))}
              aria-label="Previous month"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#9aa0a6] hover:bg-[#282a2c] hover:text-[#e3e3e3]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMiniMonth((m) => addMonths(m, 1))}
              aria-label="Next month"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#9aa0a6] hover:bg-[#282a2c] hover:text-[#e3e3e3]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-y-0.5 text-center">
          {WEEKDAY_INITIALS.map((label, i) => (
            <div
              key={`${label}-${i}`}
              className={`py-1 text-[11px] font-medium ${
                i === 0 ? 'font-semibold text-[#f28b82]' : 'text-[#9aa0a6]'
              }`}
            >
              {label}
            </div>
          ))}

          {miniDays.map((day) => {
            const dateStr = toDateStr(day)
            const isSunday = day.getDay() === 0
            const inCurrentMonth = day.getMonth() === miniMonth.getMonth()
            const isToday = dateStr === todayStr
            const isSelected = dateStr === selectedDate
            const hasEvent = eventDates.has(dateStr)
            const hasNote = noteDates.has(dateStr)
            const hasHoliday =
              showIndianHolidays && getIndianHolidaysForDate(dateStr).length > 0

            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => {
                  onSelectDate(dateStr)
                  onCloseMobile()
                }}
                className={`relative mx-auto flex h-7 w-7 flex-col items-center justify-center rounded-full text-xs transition ${
                  isToday
                    ? 'bg-[#8ab4f8] font-semibold text-[#131314]'
                    : isSelected
                      ? 'bg-[#8ab4f8]/20 font-medium text-[#8ab4f8] ring-1 ring-[#8ab4f8]/60'
                      : isSunday
                        ? inCurrentMonth
                          ? 'text-[#f28b82] hover:bg-rose-500/15'
                          : 'text-[#f28b82]/45 hover:bg-rose-500/10'
                        : inCurrentMonth
                          ? 'text-[#e3e3e3] hover:bg-[#282a2c]'
                          : 'text-[#6b7075] hover:bg-[#282a2c]/60'
                }`}
              >
                <span className="leading-none">{day.getDate()}</span>
                {(hasEvent || hasNote || hasHoliday) && !isToday && (
                  <span className="mt-0.5 flex gap-0.5">
                    {hasHoliday && (
                      <span className="h-1 w-1 rounded-full bg-emerald-400" />
                    )}
                    {hasEvent && (
                      <span className="h-1 w-1 rounded-full bg-[#8ab4f8]" />
                    )}
                    {hasNote && (
                      <span className="h-1 w-1 rounded-full bg-amber-300" />
                    )}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex-1 overflow-y-auto">
        <div className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-[#9aa0a6]">
          Calendars
        </div>
        <div className="space-y-1">
          {CATEGORIES.map((cat) => {
            const checked = visibleCategories[cat.name] !== false
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => onToggleCategory(cat.name)}
                className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm text-[#e3e3e3] transition hover:bg-[#282a2c]"
              >
                <span
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition"
                  style={{
                    borderColor: cat.color,
                    backgroundColor: checked ? cat.color : 'transparent',
                  }}
                >
                  {checked && (
                    <Check className="h-3 w-3 stroke-[3] text-[#131314]" />
                  )}
                </span>
                <span className={checked ? 'text-[#e3e3e3]' : 'text-[#80868b]'}>
                  {cat.name}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Compact Today Pulse Card */}
      <div className="mt-4 rounded-2xl border border-[#3c4043]/70 bg-[#131314] p-3">
        <div className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-[#9aa0a6]">
          Today at a glance
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl bg-[#1e1f20] px-2.5 py-2">
            <div className="text-[#9aa0a6]">Events</div>
            <div className="mt-0.5 text-base font-semibold text-[#8ab4f8]">
              {todaySummary.events}
            </div>
          </div>
          <div className="rounded-xl bg-[#1e1f20] px-2.5 py-2">
            <div className="text-[#9aa0a6]">Tasks</div>
            <div className="mt-0.5 text-base font-semibold text-[#81c995]">
              {todaySummary.tasksDone}/{todaySummary.tasksTotal}
            </div>
          </div>
        </div>
      </div>
    </aside>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <div
        className={`hidden h-full shrink-0 transition-all duration-200 md:block ${
          open ? 'w-64' : 'w-0 overflow-hidden'
        }`}
      >
        {content}
      </div>

      {/* Mobile slide-over sidebar */}
      {open && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs animate-fade-in"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  )
}
