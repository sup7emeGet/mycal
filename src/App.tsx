import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { Loader2 } from 'lucide-react'
import { AgniAssistant } from './components/AgniAssistant'
import { AuthScreen } from './components/AuthScreen'
import { BackgroundLayer } from './components/BackgroundLayer'
import type { ActiveBackground } from './components/BackgroundLayer'
import { DateWorkspaceDrawer } from './components/DateWorkspaceDrawer'
import { EventModal } from './components/EventModal'
import { MonthView } from './components/MonthView'
import {
  NightCheckinBanner,
  NightCheckinModal,
} from './components/NightCheckinModal'
import { SettingsModal } from './components/SettingsModal'
import { Sidebar } from './components/Sidebar'
import { TimeGridView } from './components/TimeGridView'
import { TopBar } from './components/TopBar'
import type { AgniContext } from './lib/agniFallback'
import {
  CATEGORIES,
  CATEGORY_COLOR_MAP,
  STORAGE_KEYS,
  VOICE_BUCKET,
  VOICE_SIGNED_URL_TTL,
} from './lib/constants'
import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  expandEventsForRange,
  formatFullDate,
  formatMonthYear,
  formatWeekRange,
  groupOccurrencesByDate,
  isNightCheckinWindow,
  normalizeTime,
  startOfMonth,
  startOfWeek,
  todayDateStr,
  toDateStr,
} from './lib/dates'
import { I18N, LANGUAGE_LIST } from './lib/i18n'
import { supabase } from './lib/supabase'
import {
  clampScrimOpacity,
  DEFAULT_SCRIM_OPACITY,
  deleteCustomBackground,
  loadCustomBackground,
  saveCustomBackground,
  THEME_PRESETS,
} from './lib/themeStorage'
import type { StoredCustomMedia, ThemePreset } from './lib/themeStorage'
import type {
  AgniExpression,
  AgniReaction,
  CalendarEvent,
  CalendarEventOccurrence,
  DailyNote,
  EventDraft,
  LanguageCode,
  MoodKey,
  TaskItem,
  ViewMode,
  VoiceNote,
  VoiceNoteSource,
} from './types/mycal'

function loadInitialLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.language)
    if (saved && LANGUAGE_LIST.includes(saved as LanguageCode)) {
      return saved as LanguageCode
    }
  } catch {
    // ignore storage errors
  }
  return 'hinglish'
}

const VALID_PRESETS: ThemePreset[] = [
  'default',
  'anime-scenery',
  'clover-sky',
  'custom',
]

function loadInitialThemePreset(): ThemePreset {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.themePreset)
    if (saved && VALID_PRESETS.includes(saved as ThemePreset)) {
      return saved as ThemePreset
    }
  } catch {
    // ignore storage errors
  }
  return 'default'
}

function loadInitialScrimOpacity(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.themeScrim)
    if (raw !== null) return clampScrimOpacity(Number(raw))
  } catch {
    // ignore storage errors
  }
  return DEFAULT_SCRIM_OPACITY
}

function loadInitialShowHolidays(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.showIndianHolidays)
    return raw === null ? true : raw === 'true'
  } catch {
    return true
  }
}

function makeEmptyDraft(
  dateStr: string,
  startTime = '09:00',
  endTime = '10:00',
): EventDraft {
  return {
    title: '',
    description: '',
    event_date: dateStr,
    start_time: startTime,
    end_time: endTime,
    event_type: 'event',
    category: 'Personal',
    color: CATEGORY_COLOR_MAP.Personal,
    recurrence: 'none',
    remind_discord: false,
    remind_email: false,
  }
}

export function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(() =>
    window.location.hash.includes('type=recovery'),
  )
  const [authLoading, setAuthLoading] = useState(true)

  // Preferences & navigation
  const [language, setLanguage] = useState<LanguageCode>(loadInitialLanguage)
  const [themePreset, setThemePreset] = useState<ThemePreset>(
    loadInitialThemePreset,
  )
  const [scrimOpacity, setScrimOpacity] = useState<number>(
    loadInitialScrimOpacity,
  )
  const [showIndianHolidays, setShowIndianHolidays] = useState<boolean>(
    loadInitialShowHolidays,
  )
  const [customMedia, setCustomMedia] = useState<StoredCustomMedia | null>(null)
  const [customMediaUrl, setCustomMediaUrl] = useState<string | null>(null)
  const [mediaError, setMediaError] = useState<string | null>(null)
  const customMediaUrlRef = useRef<string | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('month')
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date())
  const [selectedDate, setSelectedDate] = useState<string>(() => todayDateStr())
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) return false
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.sidebarOpen)
      return saved === null ? true : saved === 'true'
    } catch {
      return true
    }
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [visibleCategories, setVisibleCategories] = useState<
    Record<string, boolean>
  >(() => Object.fromEntries(CATEGORIES.map((c) => [c.name, true])))

  // Data from Supabase
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [dailyNotes, setDailyNotes] = useState<DailyNote[]>([])
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [voiceNotes, setVoiceNotes] = useState<VoiceNote[]>([])
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null)
  const dataLoading = Boolean(session?.user?.id && loadedUserId !== session.user.id)

  // Overlays & modals
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [eventModalOpen, setEventModalOpen] = useState(false)
  const [eventDraft, setEventDraft] = useState<EventDraft>(() =>
    makeEmptyDraft(todayDateStr()),
  )
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [nightModalOpen, setNightModalOpen] = useState(false)
  const [nightBannerDismissed, setNightBannerDismissed] = useState(false)
  const [clockNow, setClockNow] = useState<Date>(() => new Date())

  // Agni reactions & toast
  const [agniReaction, setAgniReaction] = useState<AgniReaction | null>(null)
  const reactionCounterRef = useRef(0)
  const [toast, setToast] = useState<{
    message: string
    tone: 'info' | 'error'
  } | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  const triggerToast = useCallback(
    (message: string, tone: 'info' | 'error' = 'info') => {
      setToast({ message, tone })
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
      toastTimerRef.current = window.setTimeout(() => setToast(null), 3500)
    },
    [],
  )

  const fireAgni = useCallback(
    (expression: AgniExpression, message?: string, dance = false) => {
      reactionCounterRef.current += 1
      setAgniReaction({
        id: reactionCounterRef.current,
        expression,
        message,
        dance,
      })
    },
    [],
  )

  // Auth listener
  useEffect(() => {
    let mounted = true
    void supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session)
        setAuthLoading(false)
      }
    })
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true)
      }
      setSession(nextSession)
      if (!nextSession) {
        setIsPasswordRecovery(false)
        setEvents([])
        setDailyNotes([])
        setTasks([])
        setVoiceNotes([])
        setLoadedUserId(null)
        setDrawerOpen(false)
        setNightModalOpen(false)
        setSettingsOpen(false)
      }
    })
    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // Persist language
  const handleLanguageChange = useCallback((lang: LanguageCode) => {
    setLanguage(lang)
    try {
      localStorage.setItem(STORAGE_KEYS.language, lang)
    } catch {
      // ignore storage errors
    }
  }, [])

  // Load any saved custom background blob from IndexedDB on mount
  useEffect(() => {
    let active = true
    void loadCustomBackground().then((record) => {
      if (!active || !record) return
      if (customMediaUrlRef.current) {
        URL.revokeObjectURL(customMediaUrlRef.current)
      }
      const nextUrl = URL.createObjectURL(record.blob)
      customMediaUrlRef.current = nextUrl
      setCustomMedia(record)
      setCustomMediaUrl(nextUrl)
    })
    return () => {
      active = false
      if (customMediaUrlRef.current) {
        URL.revokeObjectURL(customMediaUrlRef.current)
        customMediaUrlRef.current = null
      }
    }
  }, [])

  const handleThemePresetChange = useCallback((preset: ThemePreset) => {
    setThemePreset(preset)
    setMediaError(null)
    try {
      localStorage.setItem(STORAGE_KEYS.themePreset, preset)
    } catch {
      // ignore storage errors
    }
  }, [])

  const handleScrimOpacityChange = useCallback((value: number) => {
    const clamped = clampScrimOpacity(value)
    setScrimOpacity(clamped)
    try {
      localStorage.setItem(STORAGE_KEYS.themeScrim, String(clamped))
    } catch {
      // ignore storage errors
    }
  }, [])

  const handleToggleIndianHolidays = useCallback((show: boolean) => {
    setShowIndianHolidays(show)
    try {
      localStorage.setItem(STORAGE_KEYS.showIndianHolidays, String(show))
    } catch {
      // ignore storage errors
    }
  }, [])

  const handleUploadCustomMedia = useCallback(async (file: File) => {
    const saved = await saveCustomBackground(file)
    if (customMediaUrlRef.current) {
      URL.revokeObjectURL(customMediaUrlRef.current)
    }
    const nextUrl = URL.createObjectURL(saved.blob)
    customMediaUrlRef.current = nextUrl
    setCustomMedia(saved)
    setCustomMediaUrl(nextUrl)
    setThemePreset('custom')
    setMediaError(null)
    try {
      localStorage.setItem(STORAGE_KEYS.themePreset, 'custom')
    } catch {
      // ignore storage errors
    }
    triggerToast('Custom background saved locally!')
  }, [triggerToast])

  const handleResetCustomMedia = useCallback(async () => {
    await deleteCustomBackground()
    if (customMediaUrlRef.current) {
      URL.revokeObjectURL(customMediaUrlRef.current)
      customMediaUrlRef.current = null
    }
    setCustomMedia(null)
    setCustomMediaUrl(null)
    setThemePreset('default')
    setMediaError(null)
    try {
      localStorage.setItem(STORAGE_KEYS.themePreset, 'default')
    } catch {
      // ignore storage errors
    }
    triggerToast('Background reset to Default Dark')
  }, [triggerToast])

  const activeBackground: ActiveBackground | null = useMemo(() => {
    if (themePreset === 'default') return null
    if (themePreset === 'custom') {
      if (!customMedia || !customMediaUrl) return null
      return {
        kind: customMedia.mimeType.startsWith('video/') ? 'video' : 'image',
        src: customMediaUrl,
      }
    }
    const found = THEME_PRESETS.find((p) => p.id === themePreset)
    if (found?.src && found.mediaType === 'video') {
      return { kind: 'video', src: found.src }
    }
    return null
  }, [themePreset, customMedia, customMediaUrl])

  const hasMediaBackground = Boolean(activeBackground)

  const handleBackgroundMediaError = useCallback(() => {
    if (themePreset === 'anime-scenery' || themePreset === 'clover-sky') {
      const preset = THEME_PRESETS.find((p) => p.id === themePreset)
      setMediaError(
        `Could not load ${preset?.src ?? 'preset video'}. Place the .mp4 inside public/themes/ or upload a Custom Media file.`,
      )
    } else if (themePreset === 'custom') {
      setMediaError(
        'Could not play this custom media file. Try another .jpg, .png, .webp, .gif, .mp4, or .webm.',
      )
    }
  }, [themePreset])

  // Persist sidebar toggle on desktop
  const handleToggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => {
      const next = !prev
      if (typeof window !== 'undefined' && window.innerWidth >= 768) {
        try {
          localStorage.setItem(STORAGE_KEYS.sidebarOpen, String(next))
        } catch {
          // ignore
        }
      }
      return next
    })
  }, [])

  // Keep local clock fresh for Night Check-in banner window (22:00–23:59)
  useEffect(() => {
    const id = window.setInterval(() => setClockNow(new Date()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  // Attach signed URLs to voice notes
  const hydrateVoiceSignedUrls = useCallback(
    async (rows: VoiceNote[]): Promise<VoiceNote[]> => {
      if (rows.length === 0) return []
      return Promise.all(
        rows.map(async (row) => {
          try {
            const { data } = await supabase.storage
              .from(VOICE_BUCKET)
              .createSignedUrl(row.storage_path, VOICE_SIGNED_URL_TTL)
            return { ...row, signed_url: data?.signedUrl }
          } catch {
            return row
          }
        }),
      )
    },
    [],
  )

  // Fetch all workspace data when signed in
  useEffect(() => {
    const userId = session?.user?.id
    if (!userId) return
    let cancelled = false

    void (async () => {
      try {
        const [evRes, noteRes, taskRes, voiceRes] = await Promise.all([
          supabase
            .from('events')
            .select(
              'id, user_id, title, description, event_date, start_time, end_time, event_type, category, color, recurrence, remind_discord, remind_email, reminded',
            )
            .eq('user_id', userId)
            .order('event_date', { ascending: true }),
          supabase
            .from('daily_notes')
            .select(
              'id, user_id, note_date, summary, title, body, mood, night_reflection, updated_at',
            )
            .eq('user_id', userId),
          supabase
            .from('tasks')
            .select('id, user_id, task_date, title, completed, category')
            .eq('user_id', userId),
          supabase
            .from('voice_notes')
            .select('id, user_id, note_date, storage_path, duration_seconds, source')
            .eq('user_id', userId),
        ])

        if (cancelled) return
        if (evRes.error) throw evRes.error
        if (noteRes.error) throw noteRes.error
        if (taskRes.error) throw taskRes.error
        if (voiceRes.error) throw voiceRes.error

        setEvents(
          (evRes.data ?? []).map((e) => ({
            ...(e as CalendarEvent),
            start_time: normalizeTime(e.start_time, '09:00'),
            end_time: normalizeTime(e.end_time, '10:00'),
            color: e.color || CATEGORY_COLOR_MAP[e.category] || '#8ab4f8',
            recurrence: e.recurrence || 'none',
            event_type: e.event_type || 'event',
          })),
        )
        setDailyNotes((noteRes.data ?? []) as DailyNote[])
        setTasks((taskRes.data ?? []) as TaskItem[])

        const hydratedVoice = await hydrateVoiceSignedUrls(
          (voiceRes.data ?? []) as VoiceNote[],
        )
        if (!cancelled) {
          setVoiceNotes(hydratedVoice)
        }
      } catch (err) {
        if (!cancelled) {
          triggerToast(
            err instanceof Error
              ? `Failed to sync data: ${err.message}`
              : 'Failed to load workspace data.',
            'error',
          )
        }
      } finally {
        if (!cancelled) {
          setLoadedUserId(userId)
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [hydrateVoiceSignedUrls, session, triggerToast])

  // Filtered events (category checkboxes + search query)
  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return events.filter((ev) => {
      if (ev.category in visibleCategories && !visibleCategories[ev.category]) {
        return false
      }
      if (!q) return true
      return (
        ev.title.toLowerCase().includes(q) ||
        (ev.description ?? '').toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q) ||
        ev.event_type.toLowerCase().includes(q)
      )
    })
  }, [events, visibleCategories, searchQuery])

  // Expand recurrences across visible range (plus padding for mini-calendar & drawer)
  const rangeBounds = useMemo(() => {
    const monthStart = startOfWeek(startOfMonth(currentDate))
    const monthEnd = endOfWeek(endOfMonth(currentDate))
    const paddedStart = addDays(monthStart, -7)
    const paddedEnd = addDays(monthEnd, 7)
    return {
      start: toDateStr(paddedStart),
      end: toDateStr(paddedEnd),
    }
  }, [currentDate])

  const occurrencesByDate = useMemo(() => {
    const expanded = expandEventsForRange(
      filteredEvents,
      rangeBounds.start,
      rangeBounds.end,
    )
    return groupOccurrencesByDate(expanded)
  }, [filteredEvents, rangeBounds])

  const todayStr = todayDateStr()

  // Dedicated expansion around today (for Agni & Today Pulse)
  const todayWindowByDate = useMemo(() => {
    const start = todayStr
    const end = toDateStr(addDays(new Date(), 7))
    return groupOccurrencesByDate(expandEventsForRange(events, start, end))
  }, [events, todayStr])

  const notesByDate = useMemo(() => {
    const map: Record<string, DailyNote> = {}
    for (const n of dailyNotes) {
      map[n.note_date] = n
    }
    return map
  }, [dailyNotes])

  const tasksByDate = useMemo(() => {
    const map: Record<string, TaskItem[]> = {}
    for (const t of tasks) {
      if (!map[t.task_date]) map[t.task_date] = []
      map[t.task_date].push(t)
    }
    return map
  }, [tasks])

  const voiceByDate = useMemo(() => {
    const map: Record<string, VoiceNote[]> = {}
    for (const v of voiceNotes) {
      if (!map[v.note_date]) map[v.note_date] = []
      map[v.note_date].push(v)
    }
    return map
  }, [voiceNotes])

  const eventDates = useMemo(
    () => new Set(Object.keys(occurrencesByDate)),
    [occurrencesByDate],
  )

  const noteDates = useMemo(() => {
    const set = new Set<string>()
    for (const n of dailyNotes) {
      if (
        n.summary?.trim() ||
        n.title?.trim() ||
        n.body?.trim() ||
        n.night_reflection?.trim() ||
        n.mood?.trim()
      ) {
        set.add(n.note_date)
      }
    }
    return set
  }, [dailyNotes])

  // Events for the currently open drawer date (expand accurately even outside current month)
  const drawerEvents = useMemo(() => {
    if (!drawerOpen) return []
    const expanded = expandEventsForRange(
      filteredEvents,
      selectedDate,
      selectedDate,
    )
    return expanded
  }, [drawerOpen, filteredEvents, selectedDate])

  // Night Check-in status
  const todayNote = notesByDate[todayStr]
  const nightCheckinDone = Boolean(todayNote?.night_reflection?.trim())
  const inNightWindow = isNightCheckinWindow(clockNow)
  const showNightBanner =
    inNightWindow && !nightCheckinDone && !nightBannerDismissed

  // Agni live context
  const todayEvents = useMemo(
    () => todayWindowByDate[todayStr] ?? [],
    [todayWindowByDate, todayStr],
  )
  const todayTasks = useMemo(
    () => tasksByDate[todayStr] ?? [],
    [tasksByDate, todayStr],
  )
  const todayPendingTasks = useMemo(
    () => todayTasks.filter((t) => !t.completed).map((t) => t.title),
    [todayTasks],
  )
  const todayCompletedTasks = useMemo(
    () => todayTasks.filter((t) => t.completed).map((t) => t.title),
    [todayTasks],
  )

  const agniContext: AgniContext = useMemo(() => {
    const upcoming: AgniContext['upcomingEvents'] = []
    for (let i = 1; i <= 6; i++) {
      const dStr = toDateStr(addDays(new Date(), i))
      const list = todayWindowByDate[dStr] ?? []
      for (const ev of list) {
        upcoming.push({
          title: ev.title,
          date: dStr,
          start_time: ev.start_time,
        })
      }
    }
    return {
      date: todayStr,
      time: clockNow.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      }),
      hour: clockNow.getHours(),
      events: todayEvents.map((e) => ({
        title: e.title,
        start_time: e.start_time,
        end_time: e.end_time,
        event_type: e.event_type,
        category: e.category,
      })),
      upcomingEvents: upcoming.slice(0, 6),
      pendingTasks: todayPendingTasks,
      completedTasks: todayCompletedTasks,
      mood: todayNote?.mood ?? null,
      daySummary: todayNote?.summary ?? null,
      hasNightReflection: nightCheckinDone,
    }
  }, [
    clockNow,
    nightCheckinDone,
    todayCompletedTasks,
    todayEvents,
    todayNote?.mood,
    todayNote?.summary,
    todayPendingTasks,
    todayStr,
    todayWindowByDate,
  ])

  // Header navigation title
  const headerTitle = useMemo(() => {
    if (viewMode === 'month') return formatMonthYear(currentDate)
    if (viewMode === 'week') return formatWeekRange(currentDate)
    return formatFullDate(toDateStr(currentDate))
  }, [currentDate, viewMode])

  // Navigation handlers
  const handleToday = () => {
    const now = new Date()
    setCurrentDate(now)
    setSelectedDate(toDateStr(now))
  }

  const handlePrev = () => {
    if (viewMode === 'month') setCurrentDate((d) => addMonths(d, -1))
    else if (viewMode === 'week') setCurrentDate((d) => addDays(d, -7))
    else setCurrentDate((d) => addDays(d, -1))
  }

  const handleNext = () => {
    if (viewMode === 'month') setCurrentDate((d) => addMonths(d, 1))
    else if (viewMode === 'week') setCurrentDate((d) => addDays(d, 7))
    else setCurrentDate((d) => addDays(d, 1))
  }

  const handleSelectDate = (dateStr: string) => {
    setSelectedDate(dateStr)
    const [y, m, d] = dateStr.split('-').map(Number)
    if (y && m && d) {
      setCurrentDate(new Date(y, m - 1, d))
    }
    setDrawerOpen(true)
  }

  const handleToggleCategory = (category: string) => {
    setVisibleCategories((prev) => ({
      ...prev,
      [category]: prev[category] === false,
    }))
  }

  // Event CRUD
  const openCreateEvent = (
    dateStr = selectedDate,
    startTime = '09:00',
    endTime = '10:00',
  ) => {
    setEventDraft(makeEmptyDraft(dateStr, startTime, endTime))
    setEventModalOpen(true)
  }

  const openEditEvent = (occ: CalendarEventOccurrence) => {
    setEventDraft({
      id: occ.id,
      title: occ.title,
      description: occ.description ?? '',
      event_date: occ.event_date,
      start_time: normalizeTime(occ.start_time, '09:00'),
      end_time: normalizeTime(occ.end_time, '10:00'),
      event_type: occ.event_type,
      category: occ.category,
      color: occ.color || CATEGORY_COLOR_MAP[occ.category] || '#8ab4f8',
      recurrence: occ.recurrence || 'none',
      remind_discord: Boolean(occ.remind_discord),
      remind_email: Boolean(occ.remind_email),
    })
    setEventModalOpen(true)
  }

  const handleSaveEvent = async (draft: EventDraft) => {
    const userId = session?.user?.id
    if (!userId) return

    const payload = {
      user_id: userId,
      title: draft.title,
      description: draft.description || null,
      event_date: draft.event_date,
      start_time: draft.start_time,
      end_time: draft.end_time,
      event_type: draft.event_type,
      category: draft.category,
      color: draft.color,
      recurrence: draft.recurrence,
      remind_discord: draft.remind_discord,
      remind_email: draft.remind_email,
    }

    if (draft.id) {
      const { data, error } = await supabase
        .from('events')
        .update(payload)
        .eq('id', draft.id)
        .eq('user_id', userId)
        .select()
        .single()
      if (error) throw error
      const updated: CalendarEvent = {
        ...(data as CalendarEvent),
        start_time: normalizeTime(data.start_time, draft.start_time),
        end_time: normalizeTime(data.end_time, draft.end_time),
      }
      setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)))
      triggerToast('Event updated')
      fireAgni('happy', `"${updated.title}" updated! ✨`)
    } else {
      const { data, error } = await supabase
        .from('events')
        .insert({ ...payload, reminded: false })
        .select()
        .single()
      if (error) throw error
      const created: CalendarEvent = {
        ...(data as CalendarEvent),
        start_time: normalizeTime(data.start_time, draft.start_time),
        end_time: normalizeTime(data.end_time, draft.end_time),
      }
      setEvents((prev) => [...prev, created])
      triggerToast('Event created')
      fireAgni('curious', `Added "${created.title}" to your calendar! 📅`)
    }
  }

  const handleDeleteEvent = async (eventId: string) => {
    const userId = session?.user?.id
    if (!userId) return
    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', eventId)
      .eq('user_id', userId)
    if (error) {
      triggerToast(`Failed to delete event: ${error.message}`, 'error')
      throw error
    }
    setEvents((prev) => prev.filter((e) => e.id !== eventId))
    triggerToast('Event deleted')
  }

  // Daily Note Upsert (always onConflict: 'user_id,note_date')
  const handleSaveNote = async (payload: {
    note_date: string
    summary: string
    title: string
    body: string
    mood: string | null
    night_reflection: string | null
  }) => {
    const userId = session?.user?.id
    if (!userId) return
    const { data, error } = await supabase
      .from('daily_notes')
      .upsert(
        {
          user_id: userId,
          note_date: payload.note_date,
          summary: payload.summary,
          title: payload.title,
          body: payload.body,
          mood: payload.mood,
          night_reflection: payload.night_reflection,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,note_date' },
      )
      .select()
      .single()
    if (error) throw error
    const saved = data as DailyNote
    setDailyNotes((prev) => {
      const idx = prev.findIndex((n) => n.note_date === saved.note_date)
      if (idx === -1) return [...prev, saved]
      const copy = [...prev]
      copy[idx] = saved
      return copy
    })
    fireAgni('happy')
  }

  // Tasks CRUD
  const handleAddTask = async (
    taskDate: string,
    title: string,
    category: string,
  ) => {
    const userId = session?.user?.id
    if (!userId) return
    const { data, error } = await supabase
      .from('tasks')
      .insert({
        user_id: userId,
        task_date: taskDate,
        title,
        completed: false,
        category,
      })
      .select()
      .single()
    if (error) {
      triggerToast(`Could not add task: ${error.message}`, 'error')
      return
    }
    setTasks((prev) => [...prev, data as TaskItem])
    fireAgni('curious')
  }

  const handleToggleTask = async (task: TaskItem) => {
    const userId = session?.user?.id
    if (!userId) return
    const nextCompleted = !task.completed
    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id ? { ...t, completed: nextCompleted } : t,
      ),
    )
    const { error } = await supabase
      .from('tasks')
      .update({ completed: nextCompleted })
      .eq('id', task.id)
      .eq('user_id', userId)
    if (error) {
      // revert
      setTasks((prev) =>
        prev.map((t) =>
          t.id === task.id ? { ...t, completed: task.completed } : t,
        ),
      )
      triggerToast(`Failed to update task: ${error.message}`, 'error')
      return
    }
    if (nextCompleted) {
      const remaining = (tasksByDate[task.task_date] ?? []).filter(
        (t) => t.id !== task.id && !t.completed,
      ).length
      if (remaining === 0) {
        fireAgni('hyped', I18N[language].agniBubbles.allTasksDone, true)
      } else {
        fireAgni('proud', `Nice! "${task.title}" done 🔥`)
      }
    }
  }

  const handleDeleteTask = async (taskId: string) => {
    const userId = session?.user?.id
    if (!userId) return
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId)
      .eq('user_id', userId)
    if (error) {
      triggerToast(`Failed to delete task: ${error.message}`, 'error')
      return
    }
    setTasks((prev) => prev.filter((t) => t.id !== taskId))
  }

  // Voice Note Upload (strict path `${user.id}/${note_date}/${Date.now()}.webm`)
  const handleUploadVoiceNote = async (
    noteDate: string,
    blob: Blob,
    durationSeconds: number,
    source: VoiceNoteSource,
  ) => {
    const userId = session?.user?.id
    if (!userId) return
    const storagePath = `${userId}/${noteDate}/${Date.now()}.webm`

    const { error: uploadError } = await supabase.storage
      .from(VOICE_BUCKET)
      .upload(storagePath, blob, {
        contentType: 'audio/webm',
        upsert: false,
      })

    if (uploadError) {
      triggerToast(`Voice upload failed: ${uploadError.message}`, 'error')
      throw uploadError
    }

    const { data: inserted, error: dbError } = await supabase
      .from('voice_notes')
      .insert({
        user_id: userId,
        note_date: noteDate,
        storage_path: storagePath,
        duration_seconds: durationSeconds,
        source,
      })
      .select()
      .single()

    if (dbError) {
      triggerToast(`Voice metadata save failed: ${dbError.message}`, 'error')
      throw dbError
    }

    const { data: signedData } = await supabase.storage
      .from(VOICE_BUCKET)
      .createSignedUrl(storagePath, VOICE_SIGNED_URL_TTL)

    const newVoice: VoiceNote = {
      ...(inserted as VoiceNote),
      signed_url: signedData?.signedUrl,
    }
    setVoiceNotes((prev) => [...prev, newVoice])
    triggerToast('Voice note saved!')
    fireAgni('hyped', 'Voice note captured! 🎙️🔥')
  }

  const handleDeleteVoiceNote = async (vn: VoiceNote) => {
    const userId = session?.user?.id
    if (!userId) return
    const { error: dbError } = await supabase
      .from('voice_notes')
      .delete()
      .eq('id', vn.id)
      .eq('user_id', userId)
    if (dbError) {
      triggerToast(`Could not delete voice note: ${dbError.message}`, 'error')
      return
    }
    await supabase.storage.from(VOICE_BUCKET).remove([vn.storage_path])
    setVoiceNotes((prev) => prev.filter((item) => item.id !== vn.id))
    triggerToast('Voice note deleted')
  }

  // Night Check-in Save (upserts mood + night_reflection + appends to body + optional audio)
  const handleSaveNightCheckin = async (payload: {
    note_date: string
    mood: MoodKey | null
    night_reflection: string
    appendBodyLine: string
    audioBlob?: Blob | null
    audioDuration?: number
  }) => {
    const userId = session?.user?.id
    if (!userId) return
    const existing = notesByDate[payload.note_date]
    const prevBody = existing?.body?.trim() ?? ''
    const nextBody = prevBody
      ? `${prevBody}\n\n${payload.appendBodyLine}`
      : payload.appendBodyLine

    const { data, error } = await supabase
      .from('daily_notes')
      .upsert(
        {
          user_id: userId,
          note_date: payload.note_date,
          summary: existing?.summary ?? '',
          title: existing?.title ?? '',
          body: nextBody,
          mood: payload.mood,
          night_reflection: payload.night_reflection || existing?.night_reflection || '',
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,note_date' },
      )
      .select()
      .single()

    if (error) throw error
    const saved = data as DailyNote
    setDailyNotes((prev) => {
      const idx = prev.findIndex((n) => n.note_date === saved.note_date)
      if (idx === -1) return [...prev, saved]
      const copy = [...prev]
      copy[idx] = saved
      return copy
    })

    if (payload.audioBlob && payload.audioBlob.size > 0) {
      await handleUploadVoiceNote(
        payload.note_date,
        payload.audioBlob,
        payload.audioDuration ?? 1,
        'night_checkin',
      )
    }

    setNightBannerDismissed(true)
    triggerToast(I18N[language].nightSavedToast)
    fireAgni('love', I18N[language].nightSavedToast)
  }

  // Loading state while checking auth
  if (authLoading) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-3 bg-[#131314] text-[#e3e3e3]">
        <img
          src="/icon-192.png"
          alt="MyCal"
          className="h-14 w-14 rounded-2xl border border-[#3c4043] bg-black object-cover"
        />
        <Loader2 className="h-5 w-5 animate-spin text-[#8ab4f8]" />
      </div>
    )
  }

  // Auth Gate (password recovery takes priority over active session)
  if (isPasswordRecovery) {
    return (
      <AuthScreen
        key="recovery"
        initialMode="recovery"
        onRecoveryDone={() => {
          setIsPasswordRecovery(false)
          window.history.replaceState(null, '', window.location.pathname)
        }}
      />
    )
  }

  if (!session) {
    return <AuthScreen key="auth" />
  }

  return (
    <div
      className={`relative flex h-screen w-full flex-col overflow-hidden text-[#e3e3e3] ${
        hasMediaBackground ? 'bg-transparent' : 'bg-[#131314]'
      }`}
    >
      {/* Optional full-screen Photo / GIF / Muted Looping Video Background */}
      <BackgroundLayer
        background={activeBackground}
        scrimOpacity={scrimOpacity}
        onMediaError={handleBackgroundMediaError}
      />

      <div className="relative z-10 flex h-full w-full flex-col overflow-hidden">
        <TopBar
          title={headerTitle}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onToday={handleToday}
          onPrev={handlePrev}
          onNext={handleNext}
          onToggleSidebar={handleToggleSidebar}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          language={language}
          onLanguageChange={handleLanguageChange}
          onOpenNightCheckin={() => setNightModalOpen(true)}
          nightCheckinPending={inNightWindow && !nightCheckinDone}
          onOpenSettings={() => setSettingsOpen(true)}
          hasMediaBackground={hasMediaBackground}
        />

        {/* Automatic 10 PM – 12 AM Night Check-in Banner */}
        {showNightBanner && (
          <NightCheckinBanner
            language={language}
            onStart={() => setNightModalOpen(true)}
            onDismiss={() => setNightBannerDismissed(true)}
          />
        )}

        {/* Main Workspace */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <Sidebar
            open={sidebarOpen}
            onCloseMobile={() => {
              if (window.innerWidth < 768) setSidebarOpen(false)
            }}
            selectedDate={selectedDate}
            onSelectDate={handleSelectDate}
            onCreateEvent={() => openCreateEvent(selectedDate)}
            visibleCategories={visibleCategories}
            onToggleCategory={handleToggleCategory}
            eventDates={eventDates}
            noteDates={noteDates}
            todaySummary={{
              events: todayEvents.length,
              tasksDone: todayCompletedTasks.length,
              tasksTotal: todayTasks.length,
            }}
            showIndianHolidays={showIndianHolidays}
            hasMediaBackground={hasMediaBackground}
          />

          <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            {dataLoading && events.length === 0 && dailyNotes.length === 0 && (
              <div className="pointer-events-none absolute right-4 top-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#3c4043] bg-[#1e1f20]/90 px-3 py-1 text-xs text-[#9aa0a6]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#8ab4f8]" />
                <span>Syncing…</span>
              </div>
            )}

            {viewMode === 'month' ? (
              <MonthView
                currentDate={currentDate}
                selectedDate={selectedDate}
                occurrencesByDate={occurrencesByDate}
                notesByDate={notesByDate}
                tasksByDate={tasksByDate}
                onSelectDate={handleSelectDate}
                onEditEvent={openEditEvent}
                showIndianHolidays={showIndianHolidays}
                hasMediaBackground={hasMediaBackground}
              />
            ) : (
              <TimeGridView
                mode={viewMode}
                currentDate={currentDate}
                selectedDate={selectedDate}
                occurrencesByDate={occurrencesByDate}
                notesByDate={notesByDate}
                tasksByDate={tasksByDate}
                onSelectDate={handleSelectDate}
                onSlotClick={(dateStr, startTime, endTime) =>
                  openCreateEvent(dateStr, startTime, endTime)
                }
                onEditEvent={openEditEvent}
                showIndianHolidays={showIndianHolidays}
                hasMediaBackground={hasMediaBackground}
              />
            )}
          </main>
        </div>
      </div>

      {/* Date Workspace Drawer (Calendar + Notes + Voice + Tasks) */}
      <DateWorkspaceDrawer
        open={drawerOpen}
        dateStr={selectedDate}
        language={language}
        note={notesByDate[selectedDate]}
        tasks={tasksByDate[selectedDate] ?? []}
        events={drawerEvents}
        voiceNotes={voiceByDate[selectedDate] ?? []}
        onClose={() => setDrawerOpen(false)}
        onSaveNote={handleSaveNote}
        onAddTask={handleAddTask}
        onToggleTask={handleToggleTask}
        onDeleteTask={handleDeleteTask}
        onUploadVoiceNote={handleUploadVoiceNote}
        onDeleteVoiceNote={handleDeleteVoiceNote}
        onAddEvent={(d) => openCreateEvent(d)}
        onEditEvent={openEditEvent}
        onDeleteEvent={handleDeleteEvent}
        onOpenNightCheckin={() => setNightModalOpen(true)}
        showIndianHolidays={showIndianHolidays}
        hasMediaBackground={hasMediaBackground}
      />

      {/* Create / Edit Event Modal */}
      {eventModalOpen && (
        <EventModal
          key={`${eventDraft.id ?? 'new'}-${eventDraft.event_date}-${eventDraft.start_time}`}
          open={eventModalOpen}
          initialDraft={eventDraft}
          onClose={() => setEventModalOpen(false)}
          onSave={handleSaveEvent}
          onDelete={handleDeleteEvent}
          hasMediaBackground={hasMediaBackground}
        />
      )}

      {/* Multi-Language Night Check-in Modal */}
      {nightModalOpen && (
        <NightCheckinModal
          key={`night-${todayStr}-${todayNote?.updated_at ?? 'fresh'}`}
          open={nightModalOpen}
          dateStr={todayStr}
          language={language}
          onLanguageChange={handleLanguageChange}
          existingNote={todayNote}
          onClose={() => setNightModalOpen(false)}
          onSave={handleSaveNightCheckin}
          hasMediaBackground={hasMediaBackground}
        />
      )}

      {/* Settings Modal (with Theme, Indian Holidays toggle & Sign Out) */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        userEmail={session.user.email}
        language={language}
        onLanguageChange={handleLanguageChange}
        onOpenNightCheckin={() => setNightModalOpen(true)}
        onTriggerAgniDance={() =>
          fireAgni('hyped', 'Dance time! 🎵🔥', true)
        }
        themePreset={themePreset}
        onThemePresetChange={handleThemePresetChange}
        scrimOpacity={scrimOpacity}
        onScrimOpacityChange={handleScrimOpacityChange}
        customMedia={customMedia}
        onUploadCustomMedia={handleUploadCustomMedia}
        onResetCustomMedia={handleResetCustomMedia}
        mediaError={mediaError}
        hasMediaBackground={hasMediaBackground}
        showIndianHolidays={showIndianHolidays}
        onToggleIndianHolidays={handleToggleIndianHolidays}
      />

      {/* Animated Fire-Cat AI Assistant ("Agni") */}
      <AgniAssistant
        language={language}
        context={agniContext}
        reaction={agniReaction}
      />

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 left-1/2 z-50 -translate-x-1/2 animate-modal-in rounded-full border px-4 py-2 text-xs font-medium shadow-xl backdrop-blur-md ${
            toast.tone === 'error'
              ? 'border-red-500/40 bg-[#2c1517]/95 text-red-200'
              : 'border-[#3c4043] bg-[#282a2c]/95 text-[#e3e3e3]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  )
}

export default App
