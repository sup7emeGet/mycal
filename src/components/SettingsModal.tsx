import { useState } from 'react'
import { Globe, LogOut, Moon, Sparkles, User, X } from 'lucide-react'
import { I18N, LANGUAGE_LIST } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import type { LanguageCode } from '../types/mycal'

interface SettingsModalProps {
  open: boolean
  onClose: () => void
  userEmail: string | undefined
  language: LanguageCode
  onLanguageChange: (lang: LanguageCode) => void
  onOpenNightCheckin: () => void
  onTriggerAgniDance: () => void
}

export function SettingsModal({
  open,
  onClose,
  userEmail,
  language,
  onLanguageChange,
  onOpenNightCheckin,
  onTriggerAgniDance,
}: SettingsModalProps) {
  const [signingOut, setSigningOut] = useState(false)

  if (!open) return null

  const handleSignOut = async () => {
    setSigningOut(true)
    await supabase.auth.signOut()
    setSigningOut(false)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md animate-modal-in rounded-3xl border border-[#3c4043] bg-[#1e1f20] p-6 shadow-2xl"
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
        <div className="mb-5 rounded-2xl border border-[#3c4043]/80 bg-[#131314] p-4">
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
