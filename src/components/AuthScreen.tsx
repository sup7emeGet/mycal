import { useState } from 'react'
import type { FormEvent } from 'react'
import { Eye, EyeOff, Loader2, Lock } from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

interface AuthScreenProps {
  onSignedIn?: () => void
}

export function AuthScreen({ onSignedIn }: AuthScreenProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }
    setError(null)
    setLoading(true)
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (signInError) {
        setError(signInError.message || 'Invalid credentials.')
      } else {
        onSignedIn?.()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in right now.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#131314] px-4 py-10 text-[#e3e3e3]">
      {/* Subtle ambient background glows */}
      <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#8ab4f8]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-orange-500/8 blur-3xl" />

      <div className="relative z-10 w-full max-w-sm animate-modal-in rounded-3xl border border-[#3c4043]/80 bg-[#1e1f20] p-8 shadow-2xl shadow-black/50">
        {/* Cat Logo */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-[#3c4043] bg-black p-1 shadow-lg shadow-black/40">
            <img
              src="/icon-192.png"
              alt="MyCal logo"
              className="h-full w-full rounded-xl object-cover"
            />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#e3e3e3]">
            MyCal
          </h1>
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#3c4043] bg-[#282a2c] px-3 py-1 text-xs font-medium text-[#9aa0a6]">
            <Lock className="h-3 w-3 text-[#8ab4f8]" />
            <span>Private Personal Workspace</span>
          </div>
        </div>

        {!isSupabaseConfigured && (
          <div className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
            Missing <code className="font-mono">VITE_SUPABASE_URL</code> or{' '}
            <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in your environment.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="mycal-email"
              className="mb-1.5 block text-xs font-medium text-[#9aa0a6]"
            >
              Email
            </label>
            <input
              id="mycal-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#3c4043] bg-[#131314] px-3.5 py-2.5 text-sm text-[#e3e3e3] placeholder-[#6b7075] outline-none transition focus:border-[#8ab4f8] focus:ring-2 focus:ring-[#8ab4f8]/25"
            />
          </div>

          <div>
            <label
              htmlFor="mycal-password"
              className="mb-1.5 block text-xs font-medium text-[#9aa0a6]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="mycal-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-[#3c4043] bg-[#131314] py-2.5 pl-3.5 pr-10 text-sm text-[#e3e3e3] placeholder-[#6b7075] outline-none transition focus:border-[#8ab4f8] focus:ring-2 focus:ring-[#8ab4f8]/25"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#9aa0a6] transition hover:bg-[#282a2c] hover:text-[#e3e3e3]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !isSupabaseConfigured}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#8ab4f8] px-4 py-2.5 text-sm font-semibold text-[#131314] transition hover:bg-[#aecbfa] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing in…</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-[11px] text-[#6b7075]">
          Only me • Public sign-ups are disabled
        </p>
      </div>
    </div>
  )
}
