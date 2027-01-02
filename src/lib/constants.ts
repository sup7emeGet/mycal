import type { CategoryName, EventType, MoodKey, RecurrenceType } from '../types/mycal'

export const CATEGORIES: { name: CategoryName; color: string }[] = [
  { name: 'Personal', color: '#8ab4f8' },
  { name: 'Study', color: '#c58af9' },
  { name: 'Coding', color: '#81c995' },
  { name: 'Fitness', color: '#fcad70' },
  { name: 'Deadlines', color: '#f28b82' },
  { name: 'Reminders', color: '#fdd663' },
]

export const CATEGORY_COLOR_MAP: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.name, c.color]),
)

export const COLOR_SWATCHES = [
  '#8ab4f8', // Blue
  '#c58af9', // Purple
  '#81c995', // Mint
  '#fcad70', // Orange
  '#f28b82', // Red
  '#fdd663', // Amber
  '#78d9ec', // Cyan
  '#ff8bcb', // Pink
]

export const EVENT_TYPES: { value: EventType; label: string }[] = [
  { value: 'event', label: 'Event' },
  { value: 'deadline', label: 'Deadline' },
  { value: 'reminder', label: 'Reminder' },
]

export const RECURRENCE_OPTIONS: { value: RecurrenceType; label: string }[] = [
  { value: 'none', label: 'Does not repeat' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
]

export const MOOD_OPTIONS: { key: MoodKey; emoji: string }[] = [
  { key: 'amazing', emoji: '🔥' },
  { key: 'good', emoji: '😊' },
  { key: 'grateful', emoji: '🙏' },
  { key: 'okay', emoji: '😐' },
  { key: 'tired', emoji: '😴' },
  { key: 'stressed', emoji: '😵‍💫' },
]

export const MOOD_EMOJI_MAP: Record<string, string> = Object.fromEntries(
  MOOD_OPTIONS.map((m) => [m.key, m.emoji]),
)

export const STORAGE_KEYS = {
  language: 'mycal_language',
  agniPosition: 'mycal_agni_position',
  sidebarOpen: 'mycal_sidebar_open',
  themePreset: 'mycal_theme_preset',
  themeScrim: 'mycal_theme_scrim',
  showIndianHolidays: 'mycal_show_indian_holidays',
}

export const VOICE_BUCKET = 'voice-notes'
export const VOICE_SIGNED_URL_TTL = 3600
