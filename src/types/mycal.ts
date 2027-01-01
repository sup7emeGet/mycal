export type EventType = 'event' | 'deadline' | 'reminder'

export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly'

export type CategoryName =
  | 'Personal'
  | 'Study'
  | 'Coding'
  | 'Fitness'
  | 'Deadlines'
  | 'Reminders'

export type VoiceNoteSource = 'daily_note' | 'night_checkin'

export type ViewMode = 'month' | 'week' | 'day'

export type LanguageCode =
  | 'hinglish'
  | 'hi'
  | 'en'
  | 'pa'
  | 'bn'
  | 'mr'
  | 'ta'
  | 'ja'
  | 'es'

export type MoodKey =
  | 'amazing'
  | 'good'
  | 'okay'
  | 'tired'
  | 'stressed'
  | 'grateful'

export type AgniExpression =
  | 'happy'
  | 'curious'
  | 'sleepy'
  | 'hyped'
  | 'proud'
  | 'thinking'
  | 'love'
  | 'chill'

export interface CalendarEvent {
  id: string
  user_id: string
  title: string
  description: string | null
  event_date: string // YYYY-MM-DD
  start_time: string // HH:MM
  end_time: string // HH:MM
  event_type: EventType
  category: string
  color: string
  recurrence: RecurrenceType
  remind_discord: boolean
  remind_email: boolean
  reminded: boolean
}

export interface CalendarEventOccurrence extends CalendarEvent {
  occurrence_date: string // YYYY-MM-DD
  is_recurring_instance: boolean
}

export interface EventDraft {
  id?: string
  title: string
  description: string
  event_date: string
  start_time: string
  end_time: string
  event_type: EventType
  category: string
  color: string
  recurrence: RecurrenceType
  remind_discord: boolean
  remind_email: boolean
}

export interface DailyNote {
  id: string
  user_id: string
  note_date: string // YYYY-MM-DD
  summary: string | null
  title: string | null
  body: string | null
  mood: string | null
  night_reflection: string | null
  updated_at: string | null
}

export interface TaskItem {
  id: string
  user_id: string
  task_date: string // YYYY-MM-DD
  title: string
  completed: boolean
  category: string
}

export interface VoiceNote {
  id: string
  user_id: string
  note_date: string // YYYY-MM-DD
  storage_path: string
  duration_seconds: number
  source: VoiceNoteSource
  signed_url?: string
}

export interface AgniReaction {
  id: number
  expression: AgniExpression
  dance?: boolean
  message?: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  source?: 'gemini' | 'local'
}
