import {
  ChevronLeft,
  ChevronRight,
  Globe,
  Menu,
  Moon,
  Search,
  Settings,
  X,
} from 'lucide-react'
import { I18N, LANGUAGE_LIST } from '../lib/i18n'
import type { LanguageCode, ViewMode } from '../types/mycal'

interface TopBarProps {
  title: string
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
  onToday: () => void
  onPrev: () => void
  onNext: () => void
  onToggleSidebar: () => void
  searchQuery: string
  onSearchChange: (q: string) => void
  language: LanguageCode
  onLanguageChange: (lang: LanguageCode) => void
  onOpenNightCheckin: () => void
  nightCheckinPending: boolean
  onOpenSettings: () => void
  hasMediaBackground: boolean
}

export function TopBar({
  title,
  viewMode,
  onViewModeChange,
  onToday,
  onPrev,
  onNext,
  onToggleSidebar,
  searchQuery,
  onSearchChange,
  language,
  onLanguageChange,
  onOpenNightCheckin,
  nightCheckinPending,
  onOpenSettings,
  hasMediaBackground,
}: TopBarProps) {
  const strings = I18N[language]

  return (
    <header
      className={`sticky top-0 z-30 border-b border-[#3c4043]/70 backdrop-blur-md ${
        hasMediaBackground ? 'bg-[#1e1f20]/75' : 'bg-[#1e1f20]/95'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2 px-2.5 py-2 sm:px-4 md:flex-nowrap md:gap-3">
        {/* Left: Menu + Brand */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle sidebar"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#e3e3e3] transition hover:bg-[#282a2c]"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onToday}
            className="flex items-center gap-2 rounded-xl pr-1.5 transition hover:opacity-90"
          >
            <img
              src="/icon-192.png"
              alt="MyCal"
              className="h-8 w-8 rounded-lg border border-[#3c4043]/80 bg-black object-cover"
            />
            <span className="text-lg font-medium tracking-tight text-[#e3e3e3]">
              MyCal
            </span>
          </button>
        </div>

        {/* Navigation: Today, Prev/Next, Title */}
        <div className="flex items-center gap-1 sm:ml-2 sm:gap-2">
          <button
            type="button"
            onClick={onToday}
            className="rounded-full border border-[#3c4043] bg-transparent px-3 py-1.5 text-xs font-medium text-[#e3e3e3] transition hover:bg-[#282a2c] sm:px-4 sm:text-sm"
          >
            Today
          </button>

          <div className="flex items-center">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#e3e3e3] transition hover:bg-[#282a2c]"
            >
              <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#e3e3e3] transition hover:bg-[#282a2c]"
            >
              <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>

          <h2 className="truncate text-sm font-normal text-[#e3e3e3] sm:text-lg lg:text-xl">
            {title}
          </h2>
        </div>

        {/* Spacer */}
        <div className="hidden flex-1 md:block" />

        {/* Right controls */}
        <div className="flex w-full flex-wrap items-center justify-between gap-2 md:w-auto md:flex-nowrap md:justify-end">
          {/* Search */}
          <div className="relative min-w-[140px] flex-1 md:w-44 md:flex-none lg:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9aa0a6]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search events..."
              aria-label="Search events"
              className="w-full rounded-full border border-[#3c4043]/80 bg-[#131314] py-1.5 pl-8 pr-7 text-xs text-[#e3e3e3] placeholder-[#80868b] outline-none transition focus:border-[#8ab4f8] sm:text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#9aa0a6] hover:bg-[#282a2c] hover:text-[#e3e3e3]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Language Dropdown */}
          <div className="relative flex items-center">
            <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#9aa0a6]" />
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
              aria-label="Select language"
              className="h-8 cursor-pointer appearance-none rounded-full border border-[#3c4043]/80 bg-[#131314] pl-7 pr-6 text-xs text-[#e3e3e3] outline-none transition hover:bg-[#282a2c] focus:border-[#8ab4f8]"
            >
              {LANGUAGE_LIST.map((code) => (
                <option key={code} value={code} className="bg-[#1e1f20] text-[#e3e3e3]">
                  {I18N[code].nativeLabel}
                </option>
              ))}
            </select>
          </div>

          {/* Night Check-in Button */}
          <button
            type="button"
            onClick={onOpenNightCheckin}
            className="relative flex h-8 items-center gap-1.5 rounded-full border border-indigo-400/35 bg-indigo-500/15 px-3 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/25"
            title={strings.nightQuestion}
          >
            <Moon className="h-3.5 w-3.5 text-amber-300" />
            <span className="hidden sm:inline">{strings.nightButton}</span>
            <span className="sm:hidden">Night</span>
            {nightCheckinPending && (
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-[#1e1f20]" />
            )}
          </button>

          {/* View Switcher */}
          <div className="flex items-center rounded-full border border-[#3c4043]/80 bg-[#131314] p-0.5">
            {(['month', 'week', 'day'] as ViewMode[]).map((mode) => {
              const active = viewMode === mode
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onViewModeChange(mode)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize transition sm:px-3 ${
                    active
                      ? 'bg-[#8ab4f8] text-[#131314]'
                      : 'text-[#c4c7c5] hover:bg-[#282a2c] hover:text-[#e3e3e3]'
                  }`}
                >
                  {mode}
                </button>
              )
            })}
          </div>

          {/* Settings */}
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Settings"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#c4c7c5] transition hover:bg-[#282a2c] hover:text-[#e3e3e3]"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  )
}
