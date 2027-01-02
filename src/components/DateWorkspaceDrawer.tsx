import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  AlertCircle,
  Bell,
  Calendar,
  Check,
  CheckSquare,
  CloudCheck,
  Edit3,
  FileText,
  Loader2,
  Mic,
  Moon,
  Plus,
  Repeat,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import {
  getHolidayCardClasses,
  getIndianHolidaysForDate,
} from '../data/indianHolidays'
import { CATEGORIES, MOOD_EMOJI_MAP } from '../lib/constants'
import {
  formatDuration,
  formatFullDate,
  formatTime12h,
  hexToRgba,
} from '../lib/dates'
import { I18N } from '../lib/i18n'
import type {
  CalendarEventOccurrence,
  DailyNote,
  LanguageCode,
  MoodKey,
  TaskItem,
  VoiceNote,
} from '../types/mycal'
import { VoiceRecorder } from './VoiceRecorder'

interface DateWorkspaceDrawerProps {
  open: boolean
  dateStr: string
  language: LanguageCode
  note: DailyNote | undefined
  tasks: TaskItem[]
  events: CalendarEventOccurrence[]
  voiceNotes: VoiceNote[]
  onClose: () => void
  onSaveNote: (payload: {
    note_date: string
    summary: string
    title: string
    body: string
    mood: string | null
    night_reflection: string | null
  }) => Promise<void>
  onAddTask: (taskDate: string, title: string, category: string) => Promise<void>
  onToggleTask: (task: TaskItem) => Promise<void>
  onDeleteTask: (taskId: string) => Promise<void>
  onUploadVoiceNote: (
    noteDate: string,
    blob: Blob,
    durationSeconds: number,
    source: 'daily_note' | 'night_checkin',
  ) => Promise<void>
  onDeleteVoiceNote: (voiceNote: VoiceNote) => Promise<void>
  onAddEvent: (dateStr: string) => void
  onEditEvent: (occ: CalendarEventOccurrence) => void
  onDeleteEvent: (eventId: string) => Promise<void>
  onOpenNightCheckin: () => void
  showIndianHolidays: boolean
  hasMediaBackground: boolean
}

export function DateWorkspaceDrawer({
  open,
  dateStr,
  language,
  note,
  tasks,
  events,
  voiceNotes,
  onClose,
  onSaveNote,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onUploadVoiceNote,
  onDeleteVoiceNote,
  onAddEvent,
  onEditEvent,
  onDeleteEvent,
  onOpenNightCheckin,
  showIndianHolidays,
  hasMediaBackground,
}: DateWorkspaceDrawerProps) {
  const strings = I18N[language]

  const [summary, setSummary] = useState('')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'unsaved'>('saved')
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskCategory, setNewTaskCategory] = useState('Personal')
  const [addingTask, setAddingTask] = useState(false)
  const [uploadingVoice, setUploadingVoice] = useState(false)
  const [noteError, setNoteError] = useState<string | null>(null)

  const loadedDateRef = useRef<string>('')
  const dirtyRef = useRef(false)
  const autosaveTimerRef = useRef<number | null>(null)

  // Hydrate fields whenever switching to a different date (or opening drawer)
  useEffect(() => {
    if (!open) return
    if (loadedDateRef.current !== dateStr) {
      loadedDateRef.current = dateStr
      dirtyRef.current = false
      setSummary(note?.summary ?? '')
      setTitle(note?.title ?? '')
      setBody(note?.body ?? '')
      setSaveState('saved')
      setNoteError(null)
    } else if (!dirtyRef.current) {
      setSummary(note?.summary ?? '')
      setTitle(note?.title ?? '')
      setBody(note?.body ?? '')
    }
  }, [open, dateStr, note])

  useEffect(() => {
    if (!open) {
      loadedDateRef.current = ''
      dirtyRef.current = false
      if (autosaveTimerRef.current !== null) {
        window.clearTimeout(autosaveTimerRef.current)
        autosaveTimerRef.current = null
      }
    }
  }, [open])

  const persistNote = useCallback(
    async (nextSummary: string, nextTitle: string, nextBody: string) => {
      setSaveState('saving')
      setNoteError(null)
      try {
        await onSaveNote({
          note_date: dateStr,
          summary: nextSummary,
          title: nextTitle,
          body: nextBody,
          mood: note?.mood ?? null,
          night_reflection: note?.night_reflection ?? null,
        })
        dirtyRef.current = false
        setSaveState('saved')
      } catch (err) {
        setSaveState('unsaved')
        setNoteError(err instanceof Error ? err.message : 'Failed to save note.')
      }
    },
    [dateStr, note, onSaveNote],
  )

  const scheduleAutosave = (
    nextSummary: string,
    nextTitle: string,
    nextBody: string,
  ) => {
    dirtyRef.current = true
    setSaveState('unsaved')
    if (autosaveTimerRef.current !== null) {
      window.clearTimeout(autosaveTimerRef.current)
    }
    autosaveTimerRef.current = window.setTimeout(() => {
      void persistNote(nextSummary, nextTitle, nextBody)
    }, 950)
  }

  useEffect(() => {
    return () => {
      if (autosaveTimerRef.current !== null) {
        window.clearTimeout(autosaveTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const doneTasks = tasks.filter((t) => t.completed).length
  const holidays = showIndianHolidays ? getIndianHolidaysForDate(dateStr) : []
  const moodKey = note?.mood as MoodKey | undefined
  const moodLabel =
    moodKey && strings.moods[moodKey] ? strings.moods[moodKey] : note?.mood

  const handleTaskSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!newTaskTitle.trim()) return
    setAddingTask(true)
    try {
      await onAddTask(dateStr, newTaskTitle.trim(), newTaskCategory)
      setNewTaskTitle('')
    } finally {
      setAddingTask(false)
    }
  }

  const handleVoiceRecorded = async (blob: Blob, duration: number) => {
    setUploadingVoice(true)
    try {
      await onUploadVoiceNote(dateStr, blob, duration, 'daily_note')
    } finally {
      setUploadingVoice(false)
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-[1px] animate-fade-in"
        onClick={onClose}
      />

      {/* Slide-over panel */}
      <aside
        className={`relative z-10 flex h-full w-full max-w-[520px] animate-drawer-in flex-col border-l border-[#3c4043] text-[#e3e3e3] shadow-2xl ${
          hasMediaBackground
            ? 'bg-[#1e1f20]/82 backdrop-blur-md'
            : 'bg-[#1e1f20]'
        }`}
      >
        {/* 1. Top Header — Pure Din Ki Summary */}
        <div className="border-b border-[#3c4043]/80 bg-[#131314]/80 px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#8ab4f8]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#8ab4f8]">
                  <Sparkles className="h-3 w-3" />
                  {strings.daySummaryHeader}
                </span>
                {note?.mood && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[11px] font-medium text-indigo-200">
                    <span>{MOOD_EMOJI_MAP[note.mood] ?? '✨'}</span>
                    <span>{moodLabel}</span>
                  </span>
                )}
              </div>
              <h2 className="truncate text-lg font-semibold text-[#e3e3e3]">
                {formatFullDate(dateStr)}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close workspace drawer"
              className="rounded-full p-1.5 text-[#9aa0a6] transition hover:bg-[#282a2c] hover:text-[#e3e3e3]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Live counts row */}
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-[#3c4043]/60 bg-[#1e1f20] px-3 py-2">
              <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#9aa0a6]">
                <Calendar className="h-3 w-3 text-[#8ab4f8]" />
                {strings.eventsCountLabel}
              </div>
              <div className="mt-0.5 text-base font-semibold text-[#e3e3e3]">
                {events.length}
              </div>
            </div>
            <div className="rounded-xl border border-[#3c4043]/60 bg-[#1e1f20] px-3 py-2">
              <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#9aa0a6]">
                <CheckSquare className="h-3 w-3 text-[#81c995]" />
                {strings.tasksCountLabel}
              </div>
              <div className="mt-0.5 text-base font-semibold text-[#e3e3e3]">
                {doneTasks}/{tasks.length}
              </div>
            </div>
            <div className="rounded-xl border border-[#3c4043]/60 bg-[#1e1f20] px-3 py-2">
              <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#9aa0a6]">
                <Mic className="h-3 w-3 text-[#f28b82]" />
                {strings.voiceCountLabel}
              </div>
              <div className="mt-0.5 text-base font-semibold text-[#e3e3e3]">
                {voiceNotes.length}
              </div>
            </div>
          </div>

          {/* Editable one-line day summary */}
          <div className="mt-3">
            <input
              type="text"
              value={summary}
              onChange={(e) => {
                const next = e.target.value
                setSummary(next)
                scheduleAutosave(next, title, body)
              }}
              placeholder={strings.daySummaryPlaceholder}
              className="w-full rounded-xl border border-[#3c4043] bg-[#1e1f20] px-3 py-2 text-xs text-[#e3e3e3] placeholder-[#6b7075] outline-none transition focus:border-[#8ab4f8]"
            />
          </div>
        </div>

        {/* Scrollable Sections */}
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Read-only Indian Holidays / Festivals / Observances */}
          {holidays.length > 0 && (
            <section className="space-y-2">
              {holidays.map((h) => (
                <div
                  key={`drawer-h-${h.date}-${h.name}`}
                  className={`rounded-2xl border p-3.5 ${getHolidayCardClasses(h.kind)}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <span className="text-base leading-none">{h.emoji}</span>
                      <span>{h.name}</span>
                    </div>
                    <span className="rounded-full bg-black/25 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide opacity-90">
                      {h.badge}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed opacity-85">
                    {h.description}
                  </p>
                  <p className="mt-1 text-[10px] opacity-60">
                    Standard Indian Calendar • Read-only (no reminders sent)
                  </p>
                </div>
              ))}
            </section>
          )}

          {/* 2. Daily Notes */}
          <section className="rounded-2xl border border-[#3c4043]/70 bg-[#131314]/70 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-[#e3e3e3]">
                <FileText className="h-4 w-4 text-amber-300" />
                <span>{strings.dailyNotesHeading}</span>
              </h3>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] text-[#9aa0a6]">
                  {saveState === 'saving' && (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin text-[#8ab4f8]" />
                      {strings.savingLabel}
                    </>
                  )}
                  {saveState === 'saved' && (
                    <>
                      <CloudCheck className="h-3.5 w-3.5 text-[#81c995]" />
                      {strings.savedLabel}
                    </>
                  )}
                  {saveState === 'unsaved' && (
                    <span className="text-amber-300">{strings.unsavedLabel}</span>
                  )}
                </span>
                <button
                  type="button"
                  disabled={saveState === 'saving'}
                  onClick={() => {
                    if (autosaveTimerRef.current !== null) {
                      window.clearTimeout(autosaveTimerRef.current)
                    }
                    void persistNote(summary, title, body)
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[#8ab4f8]/20 px-2.5 py-1 text-[11px] font-medium text-[#8ab4f8] transition hover:bg-[#8ab4f8]/30 disabled:opacity-50"
                >
                  <Save className="h-3 w-3" />
                  <span>{strings.saveNoteButton}</span>
                </button>
              </div>
            </div>

            <input
              type="text"
              value={title}
              onChange={(e) => {
                const next = e.target.value
                setTitle(next)
                scheduleAutosave(summary, next, body)
              }}
              placeholder={strings.noteTitlePlaceholder}
              className="mb-2.5 w-full rounded-xl border border-[#3c4043] bg-[#1e1f20] px-3 py-2 text-sm font-medium text-[#e3e3e3] placeholder-[#6b7075] outline-none transition focus:border-[#8ab4f8]"
            />

            <textarea
              rows={5}
              value={body}
              onChange={(e) => {
                const next = e.target.value
                setBody(next)
                scheduleAutosave(summary, title, next)
              }}
              placeholder={strings.noteBodyPlaceholder}
              className="w-full resize-y rounded-xl border border-[#3c4043] bg-[#1e1f20] px-3 py-2.5 text-sm leading-relaxed text-[#e3e3e3] placeholder-[#6b7075] outline-none transition focus:border-[#8ab4f8]"
            />

            {noteError && (
              <p className="mt-1.5 text-[11px] text-red-300">{noteError}</p>
            )}

            {note?.night_reflection && (
              <div className="mt-3 rounded-xl border border-indigo-400/25 bg-indigo-500/10 p-3">
                <div className="mb-1 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-indigo-200">
                    <Moon className="h-3 w-3 text-amber-300" />
                    Night Check-in
                  </span>
                  <button
                    type="button"
                    onClick={onOpenNightCheckin}
                    className="text-[11px] text-indigo-300 hover:underline"
                  >
                    Edit
                  </button>
                </div>
                <p className="whitespace-pre-wrap text-xs text-[#d6d9e0]">
                  {note.night_reflection}
                </p>
              </div>
            )}
          </section>

          {/* 3. Voice Notes */}
          <section className="rounded-2xl border border-[#3c4043]/70 bg-[#131314]/70 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-[#e3e3e3]">
                <Mic className="h-4 w-4 text-[#f28b82]" />
                <span>{strings.voiceNotesHeading}</span>
              </h3>
              <VoiceRecorder
                compact
                recordLabel={strings.recordButton}
                stopLabel={strings.stopRecordingButton}
                uploadingLabel={strings.uploadingAudioLabel}
                uploading={uploadingVoice}
                onRecorded={handleVoiceRecorded}
              />
            </div>

            {voiceNotes.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#3c4043] px-3 py-4 text-center text-xs text-[#80868b]">
                {strings.noVoiceNotes}
              </p>
            ) : (
              <div className="space-y-2.5">
                {voiceNotes.map((vn) => (
                  <div
                    key={vn.id}
                    className="rounded-xl border border-[#3c4043]/80 bg-[#1e1f20] p-3"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                            vn.source === 'night_checkin'
                              ? 'bg-indigo-500/20 text-indigo-200'
                              : 'bg-[#8ab4f8]/15 text-[#8ab4f8]'
                          }`}
                        >
                          {vn.source === 'night_checkin'
                            ? strings.voiceNightTag
                            : strings.voiceDailyTag}
                        </span>
                        <span className="font-mono text-[11px] text-[#9aa0a6]">
                          {formatDuration(vn.duration_seconds)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onDeleteVoiceNote(vn)}
                        aria-label="Delete voice note"
                        className="rounded-lg p-1 text-[#9aa0a6] transition hover:bg-red-500/15 hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {vn.signed_url ? (
                      <audio
                        controls
                        preload="metadata"
                        src={vn.signed_url}
                        className="h-9 w-full"
                      />
                    ) : (
                      <div className="text-[11px] text-[#80868b]">
                        Audio preview unavailable.
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 4. Daily Tasks Checklist */}
          <section className="rounded-2xl border border-[#3c4043]/70 bg-[#131314]/70 p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#e3e3e3]">
              <CheckSquare className="h-4 w-4 text-[#81c995]" />
              <span>{strings.tasksHeading}</span>
              <span className="ml-auto text-xs font-normal text-[#9aa0a6]">
                {doneTasks}/{tasks.length}
              </span>
            </h3>

            <form onSubmit={handleTaskSubmit} className="mb-3 flex gap-2">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder={strings.taskPlaceholder}
                className="min-w-0 flex-1 rounded-xl border border-[#3c4043] bg-[#1e1f20] px-3 py-2 text-xs text-[#e3e3e3] placeholder-[#6b7075] outline-none focus:border-[#8ab4f8]"
              />
              <select
                value={newTaskCategory}
                onChange={(e) => setNewTaskCategory(e.target.value)}
                aria-label="Task category"
                className="hidden rounded-xl border border-[#3c4043] bg-[#1e1f20] px-2 text-[11px] text-[#c4c7c5] outline-none sm:block"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name} className="bg-[#1e1f20]">
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={addingTask || !newTaskTitle.trim()}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#8ab4f8] px-3 py-2 text-xs font-semibold text-[#131314] transition hover:bg-[#aecbfa] disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{strings.addTaskButton}</span>
              </button>
            </form>

            {tasks.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#3c4043] px-3 py-3 text-center text-xs text-[#80868b]">
                {strings.noTasks}
              </p>
            ) : (
              <ul className="space-y-1.5">
                {tasks.map((task) => (
                  <li
                    key={task.id}
                    className="group flex items-center gap-2.5 rounded-xl border border-[#3c4043]/50 bg-[#1e1f20] px-3 py-2 transition hover:border-[#3c4043]"
                  >
                    <button
                      type="button"
                      onClick={() => void onToggleTask(task)}
                      aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border transition ${
                        task.completed
                          ? 'border-[#81c995] bg-[#81c995] text-[#131314]'
                          : 'border-[#5f6368] hover:border-[#8ab4f8]'
                      }`}
                    >
                      {task.completed && <Check className="h-3 w-3 stroke-[3]" />}
                    </button>
                    <span
                      className={`min-w-0 flex-1 truncate text-xs ${
                        task.completed
                          ? 'text-[#80868b] line-through'
                          : 'text-[#e3e3e3]'
                      }`}
                    >
                      {task.title}
                    </span>
                    <span className="hidden rounded-full bg-[#282a2c] px-2 py-0.5 text-[10px] text-[#9aa0a6] sm:inline">
                      {task.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => void onDeleteTask(task.id)}
                      aria-label="Delete task"
                      className="rounded-lg p-1 text-[#80868b] opacity-80 transition hover:bg-red-500/15 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 5. Day's Events & Reminders */}
          <section className="rounded-2xl border border-[#3c4043]/70 bg-[#131314]/70 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-[#e3e3e3]">
                <Calendar className="h-4 w-4 text-[#8ab4f8]" />
                <span>{strings.dayEventsHeading}</span>
              </h3>
              <button
                type="button"
                onClick={() => onAddEvent(dateStr)}
                className="rounded-full border border-[#3c4043] bg-[#282a2c] px-3 py-1 text-[11px] font-medium text-[#8ab4f8] transition hover:bg-[#333639]"
              >
                {strings.addEventButton}
              </button>
            </div>

            {events.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#3c4043] px-3 py-3 text-center text-xs text-[#80868b]">
                {strings.noEventsDay}
              </p>
            ) : (
              <div className="space-y-2">
                {events.map((ev) => {
                  const color = ev.color || '#8ab4f8'
                  return (
                    <div
                      key={`${ev.id}-${ev.occurrence_date}`}
                      className="flex items-start gap-3 rounded-xl border border-[#3c4043]/60 bg-[#1e1f20] p-3"
                      style={{ borderLeft: `3px solid ${color}` }}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {ev.event_type === 'deadline' && (
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" style={{ color }} />
                          )}
                          {ev.event_type === 'reminder' && (
                            <Bell className="h-3.5 w-3.5 shrink-0" style={{ color }} />
                          )}
                          <span className="truncate text-sm font-medium text-[#e3e3e3]">
                            {ev.title}
                          </span>
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                            style={{
                              backgroundColor: hexToRgba(color, 0.18),
                              color,
                            }}
                          >
                            {ev.category}
                          </span>
                          {ev.recurrence !== 'none' && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] text-[#9aa0a6]">
                              <Repeat className="h-3 w-3" />
                              {ev.recurrence}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-[11px] text-[#9aa0a6]">
                          {formatTime12h(ev.start_time)} – {formatTime12h(ev.end_time)}
                        </div>
                        {ev.description && (
                          <p className="mt-1 line-clamp-2 text-xs text-[#c4c7c5]">
                            {ev.description}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditEvent(ev)}
                          aria-label="Edit event"
                          className="rounded-lg p-1.5 text-[#9aa0a6] hover:bg-[#282a2c] hover:text-[#8ab4f8]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteEvent(ev.id)}
                          aria-label="Delete event"
                          className="rounded-lg p-1.5 text-[#9aa0a6] hover:bg-red-500/15 hover:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </aside>
    </div>
  )
}
