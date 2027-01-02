import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

type AuthMode = 'signin' | 'signup' | 'forgot' | 'recovery'

interface AuthScreenProps {
  onSignedIn?: () => void
  initialMode?: AuthMode
  onRecoveryDone?: () => void
}

const MIN_PASSWORD_LENGTH = 6

export function AuthScreen({
  onSignedIn,
  initialMode = 'signin',
  onRecoveryDone,
}: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    const id = window.setTimeout(() => {
      setMode(initialMode)
    }, 0)
    return () => window.clearTimeout(id)
  }, [initialMode])

  const switchMode = (nextMode: AuthMode, keepNotice = false) => {
    setMode(nextMode)
    setError(null)
    if (!keepNotice) setNotice(null)
    setPassword('')
    setConfirmPassword('')
    setShowPassword(false)
    setShowConfirmPassword(false)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)

    const trimmedEmail = email.trim()

    if (mode === 'signin') {
      if (!trimmedEmail || !password) {
        setError('Please enter your email and password.')
        return
      }
      setLoading(true)
      try {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        })
        if (signInError) {
          setError(signInError.message || 'Invalid email or password.')
        } else {
          onSignedIn?.()
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to sign in right now.')
      } finally {
        setLoading(false)
      }
      return
    }

    if (mode === 'signup') {
      if (!trimmedEmail || !password || !confirmPassword) {
        setError('Please fill in your email and both password fields.')
        return
      }
      if (password.length < MIN_PASSWORD_LENGTH) {
        setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`)
        return
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.')
        return
      }
      setLoading(true)
      try {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
        })
        if (signUpError) {
          setError(signUpError.message || 'Unable to create account.')
        } else if (data.session) {
          onSignedIn?.()
        } else {
          setNotice(
            'Account created! Check your email to verify your address, then sign in.',
          )
          switchMode('signin', true)
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to create account right now.',
        )
      } finally {
        setLoading(false)
      }
      return
    }

    if (mode === 'forgot') {
      if (!trimmedEmail) {
        setError('Please enter the email address for your account.')
        return
      }
      setLoading(true)
      try {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          trimmedEmail,
          { redirectTo: window.location.origin },
        )
        if (resetError) {
          setError(resetError.message || 'Unable to send password reset email.')
        } else {
          setNotice(
            'Password reset link sent! Check your inbox (and spam folder) to set a new password.',
          )
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to send reset email right now.',
        )
      } finally {
        setLoading(false)
      }
      return
    }

    if (mode === 'recovery') {
      if (!password || !confirmPassword) {
        setError('Please enter and confirm your new password.')
        return
      }
      if (password.length < MIN_PASSWORD_LENGTH) {
        setError(`New password must be at least ${MIN_PASSWORD_LENGTH} characters long.`)
        return
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.')
        return
      }
      setLoading(true)
      try {
        const { error: updateError } = await supabase.auth.updateUser({
          password,
        })
        if (updateError) {
          setError(updateError.message || 'Unable to update password.')
        } else if (onRecoveryDone) {
          onRecoveryDone()
        } else {
          onSignedIn?.()
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to update password right now.',
        )
      } finally {
        setLoading(false)
      }
    }
  }

  const showTabs = mode === 'signin' || mode === 'signup'
  const showEmailField = mode !== 'recovery'
  const showPasswordField = mode !== 'forgot'
  const showConfirmField = mode === 'signup' || mode === 'recovery'

  const submitLabel =
    mode === 'signin'
      ? 'Sign In'
      : mode === 'signup'
        ? 'Create Account'
        : mode === 'forgot'
          ? 'Send Reset Link'
          : 'Update Password'

  const loadingLabel =
    mode === 'signin'
      ? 'Signing in…'
      : mode === 'signup'
        ? 'Creating account…'
        : mode === 'forgot'
          ? 'Sending link…'
          : 'Updating password…'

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
            {mode === 'forgot' ? (
              <>
                <Mail className="h-3 w-3 text-[#8ab4f8]" />
                <span>Reset Your Password</span>
              </>
            ) : mode === 'recovery' ? (
              <>
                <KeyRound className="h-3 w-3 text-[#8ab4f8]" />
                <span>Set a New Password</span>
              </>
            ) : (
              <>
                <Lock className="h-3 w-3 text-[#8ab4f8]" />
                <span>Private Personal Workspace</span>
              </>
            )}
          </div>
        </div>

        {/* 2-tab switcher (Sign In / Create Account) */}
        {showTabs && (
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="mb-5 grid grid-cols-2 rounded-2xl border border-[#3c4043] bg-[#131314] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signin'}
              onClick={() => switchMode('signin')}
              className={`rounded-xl py-2 text-xs font-semibold transition ${
                mode === 'signin'
                  ? 'bg-[#282a2c] text-[#e3e3e3] shadow-sm'
                  : 'text-[#9aa0a6] hover:text-[#e3e3e3]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              onClick={() => switchMode('signup')}
              className={`rounded-xl py-2 text-xs font-semibold transition ${
                mode === 'signup'
                  ? 'bg-[#282a2c] text-[#e3e3e3] shadow-sm'
                  : 'text-[#9aa0a6] hover:text-[#e3e3e3]'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {!isSupabaseConfigured && (
          <div className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
            Missing <code className="font-mono">VITE_SUPABASE_URL</code> or{' '}
            <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in your environment.
          </div>
        )}

        {mode === 'forgot' && (
          <p className="mb-4 text-xs leading-relaxed text-[#9aa0a6]">
            Enter the email linked to your MyCal account and we&apos;ll send you a
            secure password reset link.
          </p>
        )}

        {mode === 'recovery' && (
          <p className="mb-4 text-xs leading-relaxed text-[#9aa0a6]">
            Choose a new custom MyCal password (at least {MIN_PASSWORD_LENGTH}{' '}
            characters).
          </p>
        )}

        <form onSubmit={handleSubmit} method="post" className="space-y-4">
          {showEmailField && (
            <div>
              <label
                htmlFor="mycal-email"
                className="mb-1.5 block text-xs font-medium text-[#9aa0a6]"
              >
                Email
              </label>
              <input
                id="mycal-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#3c4043] bg-[#131314] px-3.5 py-2.5 text-sm text-[#e3e3e3] placeholder-[#6b7075] outline-none transition focus:border-[#8ab4f8] focus:ring-2 focus:ring-[#8ab4f8]/25"
              />
            </div>
          )}

          {showPasswordField && (
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="mycal-password"
                  className="block text-xs font-medium text-[#9aa0a6]"
                >
                  {mode === 'recovery' ? 'New Password' : 'Password'}
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-[11px] font-medium text-[#8ab4f8] transition hover:text-[#aecbfa] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id="mycal-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={
                    mode === 'signin' ? 'current-password' : 'new-password'
                  }
                  minLength={mode === 'signin' ? undefined : MIN_PASSWORD_LENGTH}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    mode === 'signin'
                      ? 'Enter your password'
                      : `At least ${MIN_PASSWORD_LENGTH} characters`
                  }
                  className="w-full rounded-xl border border-[#3c4043] bg-[#131314] py-2.5 pl-3.5 pr-10 text-sm text-[#e3e3e3] placeholder-[#6b7075] outline-none transition focus:border-[#8ab4f8] focus:ring-2 focus:ring-[#8ab4f8]/25"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#9aa0a6] transition hover:bg-[#282a2c] hover:text-[#e3e3e3]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {mode === 'signup' && (
                <p className="mt-1.5 text-[11px] leading-snug text-[#80868b]">
                  Pick any custom password for MyCal — do not reuse your Gmail
                  password.
                </p>
              )}
            </div>
          )}

          {showConfirmField && (
            <div>
              <label
                htmlFor="mycal-confirm-password"
                className="mb-1.5 block text-xs font-medium text-[#9aa0a6]"
              >
                {mode === 'recovery' ? 'Confirm New Password' : 'Confirm Password'}
              </label>
              <div className="relative">
                <input
                  id="mycal-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={MIN_PASSWORD_LENGTH}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full rounded-xl border border-[#3c4043] bg-[#131314] py-2.5 pl-3.5 pr-10 text-sm text-[#e3e3e3] placeholder-[#6b7075] outline-none transition focus:border-[#8ab4f8] focus:ring-2 focus:ring-[#8ab4f8]/25"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#9aa0a6] transition hover:bg-[#282a2c] hover:text-[#e3e3e3]"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200"
            >
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{notice}</span>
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
                <span>{loadingLabel}</span>
              </>
            ) : (
              <span>{submitLabel}</span>
            )}
          </button>

          {mode === 'forgot' && (
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#3c4043] bg-transparent px-4 py-2 text-xs font-medium text-[#9aa0a6] transition hover:bg-[#282a2c] hover:text-[#e3e3e3]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Sign In</span>
            </button>
          )}
        </form>

        <p className="mt-6 text-center text-[11px] leading-snug text-[#6b7075]">
          Each account has its own private calendar, notes &amp; voice logs
        </p>
      </div>
    </div>
  )
}
