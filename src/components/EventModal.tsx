import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Bell,
  Calendar,
  Clock,
  Mail,
  MessageSquare,
  Repeat,
  Tag,
  Trash2,
  X,
} from 'lucide-react'
import {
  CATEGORIES,
  CATEGORY_COLOR_MAP,
  COLOR_SWATCHES,
  EVENT_TYPES,
  RECURRENCE_OPTIONS,
} from '../lib/constants'
import type { EventDraft, EventType, RecurrenceType } from '../types/mycal'

interface EventModalProps {
  open: boolean
  initialDraft: EventDraft
  onClose: () => void
  onSave: (draft: EventDraft) => Promise<void>
  onDelete?: (eventId: string) => Promise<void>
  hasMediaBackground?: boolean
}

export function EventModal({
  open,
  initialDraft,
  onClose,
  onSave,
  onDelete,
  hasMediaBackground = false,
}: EventModalProps) {
  const [draft, setDraft] = useState<EventDraft>(initialDraft)
  const [customColorTouched, setCustomColorTouched] = useState(Boolean(initialDraft.id))
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const isEditing = Boolean(draft.id)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!draft.title.trim()) {
      setError('Please enter a title.')
      return
    }
    setError(null)
    setSaving(true)
    try {
      await onSave({
        ...draft,
        title: draft.title.trim(),
        description: draft.description.trim(),
      })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save event.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!draft.id || !onDelete) return
    setDeleting(true)
    setError(null)
    try {
      await onDelete(draft.id)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete event.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`max-h-[92vh] w-full max-w-lg animate-modal-in overflow-y-auto rounded-3xl border border-[#3c4043] p-5 shadow-2xl sm:p-6 ${
          hasMediaBackground
            ? 'bg-[#1e1f20]/85 backdrop-blur-md'
            : 'bg-[#1e1f20]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-medium text-[#e3e3e3]">
            {isEditing ? 'Edit Event' : 'Create Event'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-[#9aa0a6] hover:bg-[#282a2c] hover:text-[#e3e3e3]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <input
              type="text"
              autoFocus
              required
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="Add title"
              className="w-full border-b-2 border-[#3c4043] bg-transparent pb-2 text-xl font-medium text-[#e3e3e3] placeholder-[#80868b] outline-none transition focus:border-[#8ab4f8]"
            />
          </div>

          {/* Type switcher */}
          <div className="flex flex-wrap gap-2">
            {EVENT_TYPES.map((t) => {
              const active = draft.event_type === t.value
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => {
                    const nextType: EventType = t.value
                    setDraft((prev) => {
                      let nextCat = prev.category
                      let nextColor = prev.color
                      if (!isEditing && !customColorTouched) {
                        if (nextType === 'deadline') {
                          nextCat = 'Deadlines'
                          nextColor = CATEGORY_COLOR_MAP.Deadlines
                        } else if (nextType === 'reminder') {
                          nextCat = 'Reminders'
                          nextColor = CATEGORY_COLOR_MAP.Reminders
                        }
                      }
                      return {
                        ...prev,
                        event_type: nextType,
                        category: nextCat,
                        color: nextColor,
                      }
                    })
                  }}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'border-[#8ab4f8] bg-[#8ab4f8]/20 text-[#8ab4f8]'
                      : 'border-[#3c4043] bg-[#282a2c] text-[#c4c7c5] hover:border-[#5f6368]'
                  }`}
                >
                  {t.label}
                </button>
              )
            })}
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs text-[#9aa0a6]">
                <Calendar className="h-3.5 w-3.5" /> Date
              </label>
              <input
                type="date"
                required
                value={draft.event_date}
                onChange={(e) => setDraft({ ...draft, event_date: e.target.value })}
                className="w-full rounded-xl border border-[#3c4043] bg-[#131314] px-3 py-2 text-sm text-[#e3e3e3] outline-none focus:border-[#8ab4f8]"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs text-[#9aa0a6]">
                <Clock className="h-3.5 w-3.5" /> Start
              </label>
              <input
                type="time"
                required
                value={draft.start_time}
                onChange={(e) => setDraft({ ...draft, start_time: e.target.value })}
                className="w-full rounded-xl border border-[#3c4043] bg-[#131314] px-3 py-2 text-sm text-[#e3e3e3] outline-none focus:border-[#8ab4f8]"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs text-[#9aa0a6]">
                <Clock className="h-3.5 w-3.5" /> End
              </label>
              <input
                type="time"
                required
                value={draft.end_time}
                onChange={(e) => setDraft({ ...draft, end_time: e.target.value })}
                className="w-full rounded-xl border border-[#3c4043] bg-[#131314] px-3 py-2 text-sm text-[#e3e3e3] outline-none focus:border-[#8ab4f8]"
              />
            </div>
          </div>

          {/* Category & Recurrence */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs text-[#9aa0a6]">
                <Tag className="h-3.5 w-3.5" /> Category
              </label>
              <select
                value={draft.category}
                onChange={(e) => {
                  const category = e.target.value
                  setDraft((prev) => ({
                    ...prev,
                    category,
                    color: customColorTouched
                      ? prev.color
                      : (CATEGORY_COLOR_MAP[category] ?? prev.color),
                  }))
                }}
                className="w-full rounded-xl border border-[#3c4043] bg-[#131314] px-3 py-2 text-sm text-[#e3e3e3] outline-none focus:border-[#8ab4f8]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name} className="bg-[#1e1f20]">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs text-[#9aa0a6]">
                <Repeat className="h-3.5 w-3.5" /> Recurrence
              </label>
              <select
                value={draft.recurrence}
                onChange={(e) =>
                  setDraft({ ...draft, recurrence: e.target.value as RecurrenceType })
                }
                className="w-full rounded-xl border border-[#3c4043] bg-[#131314] px-3 py-2 text-sm text-[#e3e3e3] outline-none focus:border-[#8ab4f8]"
              >
                {RECURRENCE_OPTIONS.map((r) => (
                  <option key={r.value} value={r.value} className="bg-[#1e1f20]">
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Color picker */}
          <div>
            <div className="mb-1.5 text-xs text-[#9aa0a6]">Color</div>
            <div className="flex flex-wrap items-center gap-2">
              {COLOR_SWATCHES.map((hex) => {
                const selected = draft.color.toLowerCase() === hex.toLowerCase()
                return (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Select color ${hex}`}
                    onClick={() => {
                      setCustomColorTouched(true)
                      setDraft({ ...draft, color: hex })
                    }}
                    className={`h-7 w-7 rounded-full transition ${
                      selected
                        ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#1e1f20]'
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                )
              })}
              <input
                type="color"
                value={draft.color}
                aria-label="Custom color"
                onChange={(e) => {
                  setCustomColorTouched(true)
                  setDraft({ ...draft, color: e.target.value })
                }}
                className="h-7 w-7 cursor-pointer overflow-hidden rounded-full border border-[#3c4043] bg-transparent"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-1 block text-xs text-[#9aa0a6]">Description</label>
            <textarea
              rows={3}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              placeholder="Add notes, links, or details..."
              className="w-full resize-none rounded-xl border border-[#3c4043] bg-[#131314] px-3 py-2 text-sm text-[#e3e3e3] placeholder-[#6b7075] outline-none focus:border-[#8ab4f8]"
            />
          </div>

          {/* Reminder Toggles */}
          <div className="rounded-2xl border border-[#3c4043]/80 bg-[#131314] p-3">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[#9aa0a6]">
              <Bell className="h-3.5 w-3.5 text-[#8ab4f8]" />
              <span>Reminders</span>
            </div>
            <div className="flex flex-wrap gap-3">
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#3c4043] bg-[#1e1f20] px-3 py-2 text-xs text-[#e3e3e3] transition hover:bg-[#282a2c]">
                <input
                  type="checkbox"
                  checked={draft.remind_discord}
                  onChange={(e) =>
                    setDraft({ ...draft, remind_discord: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#8ab4f8]"
                />
                <MessageSquare className="h-3.5 w-3.5 text-indigo-300" />
                <span>Discord reminder</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#3c4043] bg-[#1e1f20] px-3 py-2 text-xs text-[#e3e3e3] transition hover:bg-[#282a2c]">
                <input
                  type="checkbox"
                  checked={draft.remind_email}
                  onChange={(e) =>
                    setDraft({ ...draft, remind_email: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#8ab4f8]"
                />
                <Mail className="h-3.5 w-3.5 text-amber-300" />
                <span>Email reminder</span>
              </label>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between pt-2">
            <div>
              {isEditing && onDelete && (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{deleting ? 'Deleting…' : 'Delete'}</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full px-4 py-2 text-xs font-medium text-[#c4c7c5] transition hover:bg-[#282a2c] sm:text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-[#8ab4f8] px-5 py-2 text-xs font-semibold text-[#131314] transition hover:bg-[#aecbfa] disabled:opacity-50 sm:text-sm"
              >
                {saving ? 'Saving…' : isEditing ? 'Update' : 'Save'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
