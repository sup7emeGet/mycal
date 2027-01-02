import { useEffect, useRef, useState } from 'react'
import { Globe, Loader2, Mic, Moon, Sparkles, Trash2, X } from 'lucide-react'
import { MOOD_OPTIONS } from '../lib/constants'
import { formatDuration, formatFullDate } from '../lib/dates'
import { I18N, LANGUAGE_LIST } from '../lib/i18n'
import type { DailyNote, LanguageCode, MoodKey } from '../types/mycal'
import { VoiceRecorder } from './VoiceRecorder'

interface NightCheckinBannerProps {
  language: LanguageCode
  onStart: () => void
  onDismiss: () => void
}

export function NightCheckinBanner({
  language,
  onStart,
  onDismiss,
}: NightCheckinBannerProps) {
  const strings = I18N[language]

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-400/25 bg-gradient-to-r from-[#1e1b38] via-[#22203f] to-[#1e1f20] px-4 py-2.5 text-xs sm:text-sm">
      <div className="flex items-center gap-2.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-500/25 text-amber-300">
          <Moon className="h-4 w-4" />
        </span>
        <span className="font-medium text-indigo-100">
          {strings.nightBannerTitle}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onStart}
          className="inline-flex items-center gap-1.5 rounded-full bg-indigo-400 px-3.5 py-1.5 text-xs font-semibold text-[#131314] transition hover:bg-indigo-300"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{strings.nightBannerCta}</span>
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss banner"
          className="rounded-full p-1 text-indigo-200/70 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

interface NightCheckinModalProps {
  open: boolean
  dateStr: string
  language: LanguageCode
  onLanguageChange: (lang: LanguageCode) => void
  existingNote: DailyNote | undefined
  onClose: () => void
  onSave: (payload: {
    note_date: string
    mood: MoodKey | null
    night_reflection: string
    appendBodyLine: string
    audioBlob?: Blob | null
    audioDuration?: number
  }) => Promise<void>
  hasMediaBackground?: boolean
}

export function NightCheckinModal({
  open,
  dateStr,
  language,
  onLanguageChange,
  existingNote,
  onClose,
  onSave,
  hasMediaBackground = false,
}: NightCheckinModalProps) {
  const strings = I18N[language]

  const validExistingMood = MOOD_OPTIONS.find(
    (m) => m.key === existingNote?.mood,
  )?.key
  const [mood, setMood] = useState<MoodKey | null>(validExistingMood ?? 'good')
  const [reflection, setReflection] = useState(
    existingNote?.night_reflection ?? '',
  )
  const [pendingBlob, setPendingBlob] = useState<Blob | null>(null)
  const [pendingDuration, setPendingDuration] = useState(0)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const previewUrlRef = useRef<string | null>(null)

  const setAudioPreview = (blob: Blob | null, duration: number) => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }
    setPendingBlob(blob)
    setPendingDuration(duration)
    if (blob) {
      const nextUrl = URL.createObjectURL(blob)
      previewUrlRef.current = nextUrl
      setPreviewUrl(nextUrl)
    } else {
      setPreviewUrl(null)
    }
  }

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
        previewUrlRef.current = null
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

  const handleSave = async () => {
    if (!reflection.trim() && !pendingBlob) {
      setError('Write a short reflection or record a voice note before saving.')
      return
    }
    setError(null)
    setSaving(true)
    try {
      const moodLabel = mood ? strings.moods[mood] : ''
      const moodEmoji = mood ? MOOD_OPTIONS.find((m) => m.key === mood)?.emoji ?? '' : ''
      const stamp = new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      })
      const appendBodyLine = reflection.trim()
        ? `🌙 ${strings.nightButton} (${stamp}${moodLabel ? ` • ${moodEmoji} ${moodLabel}` : ''}):\n${reflection.trim()}`
        : `🌙 ${strings.nightButton} (${stamp}${moodLabel ? ` • ${moodEmoji} ${moodLabel}` : ''}) — Voice reflection attached`

      await onSave({
        note_date: dateStr,
        mood,
        night_reflection: reflection.trim(),
        appendBodyLine,
        audioBlob: pendingBlob,
        audioDuration: pendingDuration,
      })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save night check-in.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`relative max-h-[92vh] w-full max-w-lg animate-modal-in overflow-y-auto rounded-3xl border border-indigo-400/30 p-5 shadow-2xl shadow-black/60 sm:p-6 ${
          hasMediaBackground
            ? 'bg-gradient-to-b from-[#1f1e30]/85 to-[#191a1d]/85 backdrop-blur-md'
            : 'bg-gradient-to-b from-[#1f1e30] to-[#191a1d]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Row: Badge + Language Switcher + Close */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-[11px] font-medium text-indigo-200">
            <Moon className="h-3.5 w-3.5 text-amber-300" />
            <span>{strings.nightButton}</span>
            <span className="opacity-60">• {formatFullDate(dateStr)}</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex items-center">
              <Globe className="pointer-events-none absolute left-2 h-3.5 w-3.5 text-indigo-200/70" />
              <select
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                aria-label="Check-in language"
                className="h-7 cursor-pointer appearance-none rounded-full border border-indigo-400/30 bg-[#131314]/80 pl-7 pr-5 text-[11px] text-[#e3e3e3] outline-none focus:border-indigo-300"
              >
                {LANGUAGE_LIST.map((code) => (
                  <option key={code} value={code} className="bg-[#1e1f20]">
                    {I18N[code].nativeLabel}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close check-in"
              className="rounded-full p-1.5 text-[#9aa0a6] hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Big Question */}
        <div className="mb-5">
          <h2 className="text-2xl font-semibold tracking-tight text-white">
            {strings.nightQuestion}
          </h2>
          <p className="mt-1 text-xs text-indigo-100/70 sm:text-sm">
            {strings.nightSubtitle}
          </p>
        </div>

        {/* Mood Picker */}
        <div className="mb-5">
          <div className="mb-2 text-xs font-medium text-indigo-100/80">
            {strings.moodHeading}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {MOOD_OPTIONS.map((option) => {
              const selected = mood === option.key
              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setMood(option.key)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2.5 text-xs transition ${
                    selected
                      ? 'border-amber-300/70 bg-amber-300/15 text-amber-100 shadow-inner'
                      : 'border-[#3c4043]/80 bg-[#131314]/60 text-[#c4c7c5] hover:border-indigo-400/40 hover:bg-[#282a2c]'
                  }`}
                >
                  <span className="text-xl leading-none">{option.emoji}</span>
                  <span className="truncate font-medium">
                    {strings.moods[option.key]}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Reflection Textarea */}
        <div className="mb-5">
          <textarea
            rows={4}
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder={strings.nightPlaceholder}
            className="w-full resize-none rounded-2xl border border-[#3c4043] bg-[#131314]/85 px-4 py-3 text-sm leading-relaxed text-[#e3e3e3] placeholder-[#6b7075] outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
          />
        </div>

        {/* Optional Voice Note Recorder */}
        <div className="mb-5 rounded-2xl border border-[#3c4043]/70 bg-[#131314]/60 p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-indigo-100/80">
            <Mic className="h-3.5 w-3.5 text-[#f28b82]" />
            <span>{strings.voiceNotesHeading}</span>
          </div>
          <p className="mb-2.5 text-[11px] text-[#9aa0a6]">
            {strings.nightVoiceHint}
          </p>

          <VoiceRecorder
            compact
            recordLabel={strings.recordButton}
            stopLabel={strings.stopRecordingButton}
            uploadingLabel={strings.uploadingAudioLabel}
            onRecorded={(blob, duration) => {
              setAudioPreview(blob, duration)
            }}
          />

          {previewUrl && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-indigo-400/30 bg-[#1e1f20] p-2">
              <audio controls src={previewUrl} className="h-8 flex-1" />
              <span className="font-mono text-[10px] text-[#9aa0a6]">
                {formatDuration(pendingDuration)}
              </span>
              <button
                type="button"
                onClick={() => setAudioPreview(null, 0)}
                aria-label="Remove recorded audio"
                className="rounded-lg p-1 text-[#9aa0a6] hover:bg-red-500/15 hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </div>
        )}

        {/* Footer Buttons */}
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-4 py-2 text-xs font-medium text-[#c4c7c5] transition hover:bg-white/10 sm:text-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-400 to-amber-300 px-5 py-2 text-xs font-semibold text-[#131314] shadow-lg shadow-indigo-950/50 transition hover:brightness-110 disabled:opacity-50 sm:text-sm"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{strings.savingLabel}</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>{strings.nightSaveButton}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
