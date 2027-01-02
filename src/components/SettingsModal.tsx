import { useRef, useState } from 'react'
import {
  CalendarHeart,
  Film,
  Globe,
  Image as ImageIcon,
  LogOut,
  Moon,
  RotateCcw,
  Sparkles,
  Upload,
  User,
  X,
} from 'lucide-react'
import { I18N, LANGUAGE_LIST } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import {
  formatFileSize,
  MAX_SCRIM_OPACITY,
  MIN_SCRIM_OPACITY,
  THEME_PRESETS,
} from '../lib/themeStorage'
import type { StoredCustomMedia, ThemePreset } from '../lib/themeStorage'
import type { LanguageCode } from '../types/mycal'

interface SettingsModalProps {
  open: boolean
  onClose: () => void
  userEmail: string | undefined
  language: LanguageCode
  onLanguageChange: (lang: LanguageCode) => void
  onOpenNightCheckin: () => void
  onTriggerAgniDance: () => void
  themePreset: ThemePreset
  onThemePresetChange: (preset: ThemePreset) => void
  scrimOpacity: number
  onScrimOpacityChange: (value: number) => void
  customMedia: StoredCustomMedia | null
  onUploadCustomMedia: (file: File) => Promise<void>
  onResetCustomMedia: () => Promise<void>
  mediaError: string | null
  hasMediaBackground: boolean
  showIndianHolidays: boolean
  onToggleIndianHolidays: (show: boolean) => void
}

const ACCEPTED_MEDIA =
  '.jpg,.jpeg,.png,.webp,.gif,.mp4,.webm,image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm'

export function SettingsModal({
  open,
  onClose,
  userEmail,
  language,
  onLanguageChange,
  onOpenNightCheckin,
  onTriggerAgniDance,
  themePreset,
  onThemePresetChange,
  scrimOpacity,
  onScrimOpacityChange,
  customMedia,
  onUploadCustomMedia,
  onResetCustomMedia,
  mediaError,
  hasMediaBackground,
  showIndianHolidays,
  onToggleIndianHolidays,
}: SettingsModalProps) {
  const [signingOut, setSigningOut] = useState(false)
  const [uploadingMedia, setUploadingMedia] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  if (!open) return null

  const handleSignOut = async () => {
    setSigningOut(true)
    await supabase.auth.signOut()
    setSigningOut(false)
    onClose()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadError(null)

    const lower = file.name.toLowerCase()
    const validMime =
      file.type.startsWith('image/jpeg') ||
      file.type.startsWith('image/png') ||
      file.type.startsWith('image/webp') ||
      file.type.startsWith('image/gif') ||
      file.type.startsWith('video/mp4') ||
      file.type.startsWith('video/webm')
    const validExt = /\.(jpe?g|png|webp|gif|mp4|webm)$/.test(lower)

    if (!validMime && !validExt) {
      setUploadError('Please pick a .jpg, .png, .webp, .gif, .mp4, or .webm file.')
      return
    }

    setUploadingMedia(true)
    try {
      await onUploadCustomMedia(file)
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Could not store custom media.',
      )
    } finally {
      setUploadingMedia(false)
    }
  }

  const customKindLabel = customMedia?.mimeType.startsWith('video/')
    ? 'Video'
    : customMedia?.mimeType === 'image/gif'
      ? 'GIF'
      : 'Photo'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`max-h-[92vh] w-full max-w-md animate-modal-in overflow-y-auto rounded-3xl border border-[#3c4043] p-5 shadow-2xl sm:p-6 ${
          hasMediaBackground
            ? 'bg-[#1e1f20]/85 backdrop-blur-md'
            : 'bg-[#1e1f20]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/icon-192.png"
              alt="MyCal"
              className="h-8 w-8 rounded-lg bg-black object-cover"
            />
            <div>
              <h3 className="text-base font-semibold text-[#e3e3e3]">Settings</h3>
              <p className="text-xs text-[#9aa0a6]">MyCal preferences & account</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-full p-1.5 text-[#9aa0a6] hover:bg-[#282a2c] hover:text-[#e3e3e3]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Account */}
        <div className="mb-5 rounded-2xl border border-[#3c4043]/80 bg-[#131314]/85 p-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#282a2c] text-[#8ab4f8]">
              <User className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs text-[#9aa0a6]">Signed in as</div>
              <div className="truncate text-sm font-medium text-[#e3e3e3]">
                {userEmail ?? 'Private User'}
              </div>
            </div>
          </div>
        </div>

        {/* Background & Theme */}
        <div className="mb-5 rounded-2xl border border-[#3c4043]/80 bg-[#131314]/75 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9aa0a6]">
              <ImageIcon className="h-3.5 w-3.5 text-[#8ab4f8]" />
              <span>Background &amp; Theme</span>
            </label>
            {themePreset !== 'default' && (
              <button
                type="button"
                onClick={() => void onResetCustomMedia()}
                className="inline-flex items-center gap-1 rounded-full border border-[#3c4043] bg-[#282a2c] px-2 py-0.5 text-[10px] font-medium text-[#c4c7c5] transition hover:border-[#8ab4f8]/50 hover:text-white"
              >
                <RotateCcw className="h-2.5 w-2.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {THEME_PRESETS.map((preset) => {
              const active = themePreset === preset.id
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onThemePresetChange(preset.id)
                    if (preset.id === 'custom' && !customMedia) {
                      fileInputRef.current?.click()
                    }
                  }}
                  className={`flex flex-col items-start rounded-xl border px-3 py-2.5 text-left transition ${
                    active
                      ? 'border-[#8ab4f8] bg-[#8ab4f8]/15 text-[#e3e3e3]'
                      : 'border-[#3c4043] bg-[#282a2c]/85 text-[#c4c7c5] hover:border-[#5f6368]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="truncate text-xs font-medium">{preset.label}</span>
                    {preset.mediaType === 'video' && (
                      <Film className="h-3 w-3 shrink-0 text-[#8ab4f8]" />
                    )}
                    {preset.mediaType === 'custom' && (
                      <Upload className="h-3 w-3 shrink-0 text-amber-300" />
                    )}
                  </div>
                  <span className="mt-0.5 text-[10px] text-[#9aa0a6]">
                    {preset.subtitle}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Custom Media Upload & Controls */}
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_MEDIA}
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
          />

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={uploadingMedia}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#3c4043] bg-[#282a2c] px-3 py-1.5 text-xs font-medium text-[#e3e3e3] transition hover:border-[#8ab4f8]/60 hover:bg-[#333639] disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5 text-[#8ab4f8]" />
              <span>
                {uploadingMedia
                  ? 'Saving locally…'
                  : customMedia
                    ? 'Change Media'
                    : 'Upload Photo / GIF / Video'}
              </span>
            </button>

            {(customMedia || themePreset !== 'default') && (
              <button
                type="button"
                onClick={() => void onResetCustomMedia()}
                className="inline-flex items-center gap-1 rounded-full border border-red-500/35 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 transition hover:bg-red-500/20"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Remove / Reset to Default</span>
              </button>
            )}
          </div>

          {customMedia && (
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-[#3c4043]/60 bg-[#1e1f20]/80 px-3 py-2 text-[11px]">
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium text-[#e3e3e3]">
                  {customMedia.name}
                </div>
                <div className="text-[10px] text-[#9aa0a6]">
                  Stored locally in IndexedDB • {formatFileSize(customMedia.size)}
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-[#8ab4f8]/15 px-2 py-0.5 text-[10px] font-medium text-[#8ab4f8]">
                {customKindLabel}
              </span>
            </div>
          )}

          {/* Overlay Darkness Slider */}
          {themePreset !== 'default' && (
            <div className="mt-3.5 border-t border-[#3c4043]/60 pt-3">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-[#c4c7c5]">Overlay Darkness</span>
                <span className="font-mono text-[11px] font-medium text-[#8ab4f8]">
                  {scrimOpacity}%
                </span>
              </div>
              <input
                type="range"
                min={MIN_SCRIM_OPACITY}
                max={MAX_SCRIM_OPACITY}
                step={1}
                value={scrimOpacity}
                onChange={(e) => onScrimOpacityChange(Number(e.target.value))}
                aria-label="Background overlay darkness"
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#3c4043] accent-[#8ab4f8]"
              />
              <div className="mt-1 flex justify-between text-[10px] text-[#80868b]">
                <span>{MIN_SCRIM_OPACITY}% (Brighter)</span>
                <span>{MAX_SCRIM_OPACITY}% (Darker)</span>
              </div>
            </div>
          )}

          {(uploadError || mediaError) && (
            <p className="mt-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
              {uploadError ?? mediaError}
            </p>
          )}
        </div>

        {/* Calendar Display (Indian Holidays toggle) */}
        <div className="mb-5 rounded-2xl border border-[#3c4043]/80 bg-[#131314]/75 p-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
                <CalendarHeart className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-medium text-[#e3e3e3]">
                  Show Indian Holidays &amp; Festivals
                </div>
                <div className="text-[10px] text-[#9aa0a6]">
                  Read-only national days &amp; 2026–2028 festivals
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showIndianHolidays}
              aria-label="Show Indian Holidays & Festivals"
              onClick={() => onToggleIndianHolidays(!showIndianHolidays)}
              className={`relative h-6 w-11 shrink-0 rounded-full border transition ${
                showIndianHolidays
                  ? 'border-emerald-400/60 bg-emerald-500/80'
                  : 'border-[#5f6368] bg-[#282a2c]'
              }`}
            >
              <span
                className={`absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-transform ${
                  showIndianHolidays ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Language */}
        <div className="mb-5">
          <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9aa0a6]">
            <Globe className="h-3.5 w-3.5" />
            <span>Language (Check-in & Agni)</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            {LANGUAGE_LIST.map((code) => {
              const info = I18N[code]
              const active = language === code
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onLanguageChange(code)}
                  className={`rounded-xl border px-2.5 py-2 text-left text-xs transition ${
                    active
                      ? 'border-[#8ab4f8] bg-[#8ab4f8]/15 text-[#8ab4f8]'
                      : 'border-[#3c4043] bg-[#282a2c] text-[#e3e3e3] hover:border-[#5f6368]'
                  }`}
                >
                  <div className="truncate font-medium">{info.nativeLabel}</div>
                  <div className="text-[10px] opacity-70">{info.label}</div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Quick actions */}
        <div className="mb-6 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose()
              onOpenNightCheckin()
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-indigo-400/35 bg-indigo-500/15 px-3 py-2.5 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/25"
          >
            <Moon className="h-4 w-4 text-amber-300" />
            <span>Night Check-in</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onTriggerAgniDance()
              onClose()
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-orange-400/35 bg-orange-500/15 px-3 py-2.5 text-xs font-medium text-orange-200 transition hover:bg-orange-500/25"
          >
            <Sparkles className="h-4 w-4 text-amber-300" />
            <span>Make Agni Dance</span>
          </button>
        </div>

        {/* Sign Out */}
        <div className="border-t border-[#3c4043]/70 pt-4">
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" />
            <span>{signingOut ? 'Signing out…' : 'Sign Out'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
