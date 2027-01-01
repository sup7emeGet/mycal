import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Loader2, Music, Send, Trash2, X } from 'lucide-react'
import { generateLocalAgniReply } from '../lib/agniFallback'
import type { AgniContext } from '../lib/agniFallback'
import { STORAGE_KEYS } from '../lib/constants'
import { formatTime12h } from '../lib/dates'
import { I18N } from '../lib/i18n'
import type {
  AgniExpression,
  AgniReaction,
  ChatMessage,
  LanguageCode,
} from '../types/mycal'
import { AgniSvg } from './AgniSvg'

interface AgniAssistantProps {
  language: LanguageCode
  context: AgniContext
  reaction: AgniReaction | null
}

const EXPRESSIONS: AgniExpression[] = [
  'happy',
  'curious',
  'sleepy',
  'hyped',
  'proud',
  'thinking',
  'love',
  'chill',
]

const WIDGET_SIZE = 96

function clampPosition(x: number, y: number): { x: number; y: number } {
  if (typeof window === 'undefined') return { x: 0, y: 0 }
  const margin = 12
  const maxX = Math.max(margin, window.innerWidth - WIDGET_SIZE - margin)
  const maxY = Math.max(margin, window.innerHeight - WIDGET_SIZE - margin)
  return {
    x: Math.min(maxX, Math.max(margin, x)),
    y: Math.min(maxY, Math.max(margin, y)),
  }
}

export function AgniAssistant({
  language,
  context,
  reaction,
}: AgniAssistantProps) {
  const strings = I18N[language]

  const [position, setPosition] = useState<{ x: number; y: number }>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.agniPosition)
      if (saved) {
        const parsed = JSON.parse(saved) as { x: number; y: number }
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          return clampPosition(parsed.x, parsed.y)
        }
      }
    } catch {
      // ignore storage errors
    }
    return clampPosition(
      typeof window !== 'undefined' ? window.innerWidth - WIDGET_SIZE - 22 : 800,
      typeof window !== 'undefined' ? window.innerHeight - WIDGET_SIZE - 22 : 600,
    )
  })

  const [expression, setExpression] = useState<AgniExpression>('happy')
  const [dancing, setDancing] = useState(false)
  const [bubble, setBubble] = useState<string | null>(null)
  const [chatOpen, setChatOpen] = useState(false)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      content: I18N[language].agniGreeting,
      timestamp: new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      }),
    },
  ])

  const dragRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    origX: number
    origY: number
    moved: boolean
  } | null>(null)
  const danceTimerRef = useRef<number | null>(null)
  const bubbleTimerRef = useRef<number | null>(null)
  const chatEndRef = useRef<HTMLDivElement | null>(null)
  const lastReactionIdRef = useRef<number>(0)

  const triggerDance = useCallback((durationMs = 4200) => {
    setDancing(true)
    setExpression('hyped')
    if (danceTimerRef.current !== null) {
      window.clearTimeout(danceTimerRef.current)
    }
    danceTimerRef.current = window.setTimeout(() => {
      setDancing(false)
      setExpression('happy')
    }, durationMs)
  }, [])

  const showBubble = useCallback((text: string, durationMs = 7000) => {
    setBubble(text)
    if (bubbleTimerRef.current !== null) {
      window.clearTimeout(bubbleTimerRef.current)
    }
    bubbleTimerRef.current = window.setTimeout(() => {
      setBubble(null)
    }, durationMs)
  }, [])

  // Handle external reactions (task completed, note saved, night check-in, etc.)
  useEffect(() => {
    if (!reaction || reaction.id === lastReactionIdRef.current) return
    lastReactionIdRef.current = reaction.id
    const t = window.setTimeout(() => {
      setExpression(reaction.expression)
      if (reaction.dance) {
        triggerDance(4000)
      }
      if (reaction.message) {
        showBubble(reaction.message, 5500)
      }
    }, 0)
    return () => window.clearTimeout(t)
  }, [reaction, showBubble, triggerDance])

  // Cycle expressions automatically
  useEffect(() => {
    const id = window.setInterval(() => {
      if (dancing || sending) return
      const hour = new Date().getHours()
      if ((hour >= 23 || hour < 5) && Math.random() < 0.45) {
        setExpression('sleepy')
        return
      }
      setExpression((prev) => {
        const choices = EXPRESSIONS.filter((e) => e !== prev)
        return choices[Math.floor(Math.random() * choices.length)]
      })
    }, 18_000)
    return () => window.clearInterval(id)
  }, [dancing, sending])

  // Spontaneous dance occasionally
  useEffect(() => {
    const id = window.setInterval(() => {
      if (!chatOpen && !dancing) {
        triggerDance(3600)
      }
    }, 58_000)
    return () => window.clearInterval(id)
  }, [chatOpen, dancing, triggerDance])

  // Periodic contextual speech bubbles in selected language
  const contextRef = useRef(context)
  const stringsRef = useRef(strings)
  useEffect(() => {
    contextRef.current = context
    stringsRef.current = strings
  }, [context, strings])

  useEffect(() => {
    const pickBubble = () => {
      const ctx = contextRef.current
      const s = stringsRef.current
      const candidates: string[] = []

      if (ctx.hour >= 22 && !ctx.hasNightReflection) {
        candidates.push(s.agniBubbles.nightCheckin)
      }
      if (ctx.pendingTasks.length > 0) {
        candidates.push(s.agniBubbles.pendingTasks(ctx.pendingTasks.length))
      } else if (ctx.completedTasks.length > 0) {
        candidates.push(s.agniBubbles.allTasksDone)
      }
      if (ctx.events.length > 0) {
        const ev = ctx.events[0]
        candidates.push(
          s.agniBubbles.upcomingEvent(ev.title, formatTime12h(ev.start_time)),
        )
      }
      if (ctx.hour < 12) candidates.push(s.agniBubbles.morning)
      else if (ctx.hour < 17) candidates.push(s.agniBubbles.afternoon)
      else if (ctx.hour < 22) candidates.push(s.agniBubbles.evening)

      if (candidates.length === 0) return
      const chosen = candidates[Math.floor(Math.random() * candidates.length)]
      showBubble(chosen, 6800)
    }

    const firstId = window.setTimeout(pickBubble, 5000)
    const intervalId = window.setInterval(() => {
      if (!chatOpen) pickBubble()
    }, 42_000)

    return () => {
      window.clearTimeout(firstId)
      window.clearInterval(intervalId)
    }
  }, [chatOpen, language, showBubble])

  // Keep inside viewport on resize
  useEffect(() => {
    const onResize = () => {
      setPosition((prev) => clampPosition(prev.x, prev.y))
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    return () => {
      if (danceTimerRef.current !== null) window.clearTimeout(danceTimerRef.current)
      if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current)
    }
  }, [])

  // Auto-scroll chat
  useEffect(() => {
    if (chatOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, chatOpen, sending])

  // Dragging handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: position.x,
      origY: position.y,
      moved: false,
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current
    if (!state || state.pointerId !== e.pointerId) return
    const dx = e.clientX - state.startX
    const dy = e.clientY - state.startY
    if (Math.hypot(dx, dy) > 5) {
      state.moved = true
    }
    if (state.moved) {
      setPosition(clampPosition(state.origX + dx, state.origY + dy))
    }
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current
    if (!state || state.pointerId !== e.pointerId) return
    e.currentTarget.releasePointerCapture(e.pointerId)
    dragRef.current = null
    if (state.moved) {
      try {
        localStorage.setItem(STORAGE_KEYS.agniPosition, JSON.stringify(position))
      } catch {
        // ignore storage errors
      }
    } else {
      setChatOpen((prev) => !prev)
      setBubble(null)
    }
  }

  const handleSend = async (e: FormEvent) => {
    e.preventDefault()
    const trimmed = input.trim()
    if (!trimmed || sending) return

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      }),
    }
    const nextHistory = [...messages, userMsg]
    setMessages(nextHistory)
    setInput('')
    setSending(true)
    setExpression('thinking')

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          language,
          history: nextHistory.slice(-8).map((m) => ({
            role: m.role,
            content: m.content,
          })),
          context,
        }),
      })

      const contentType = res.headers.get('content-type') ?? ''
      if (res.ok && contentType.includes('application/json')) {
        const data = (await res.json()) as { reply?: string }
        if (data.reply) {
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: 'assistant',
              content: data.reply!,
              timestamp: new Date().toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
              }),
              source: 'gemini',
            },
          ])
          setExpression('happy')
          return
        }
      }
      throw new Error('Fallback to local Agni')
    } catch {
      const fallback = generateLocalAgniReply(trimmed, language, context)
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: fallback.text,
          timestamp: new Date().toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
          }),
          source: 'local',
        },
      ])
      if (fallback.dance) {
        triggerDance(4000)
      } else {
        setExpression(fallback.expression)
      }
    } finally {
      setSending(false)
    }
  }

  // Decide chat popover placement relative to widget position
  const openOnLeft =
    typeof window !== 'undefined' ? position.x > window.innerWidth / 2 : true
  const openAbove =
    typeof window !== 'undefined' ? position.y > window.innerHeight / 2 : true

  return (
    <div
      className="fixed z-30"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${WIDGET_SIZE}px`,
        height: `${WIDGET_SIZE}px`,
        touchAction: 'none',
      }}
    >
      {/* Speech Bubble */}
      {bubble && !chatOpen && (
        <div
          className={`animate-bubble-pop absolute bottom-[102%] z-20 w-56 max-w-[70vw] rounded-2xl border border-orange-400/35 bg-[#1e1f20]/95 px-3 py-2 text-xs leading-snug text-[#f1f3f4] shadow-xl backdrop-blur-md ${
            openOnLeft ? 'right-0 rounded-br-sm' : 'left-0 rounded-bl-sm'
          }`}
        >
          <button
            type="button"
            onClick={() => setBubble(null)}
            aria-label="Dismiss message"
            className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#3c4043] bg-[#282a2c] text-[#9aa0a6] hover:text-white"
          >
            <X className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => {
              setBubble(null)
              setChatOpen(true)
            }}
            className="text-left"
          >
            {bubble}
          </button>
        </div>
      )}

      {/* Compact Chat Popover */}
      {chatOpen && (
        <div
          className={`animate-modal-in absolute z-40 flex h-[390px] w-[320px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-3xl border border-orange-400/30 bg-[#1e1f20]/98 shadow-2xl shadow-black/70 backdrop-blur-md ${
            openOnLeft ? 'right-0' : 'left-0'
          } ${openAbove ? 'bottom-[104%]' : 'top-[104%]'}`}
        >
          {/* Chat Header */}
          <div className="flex items-center justify-between border-b border-[#3c4043]/80 bg-gradient-to-r from-[#2c1d18] to-[#1e1f20] px-3.5 py-2.5">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-500/20 text-sm">
                🔥
              </span>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#f1f3f4]">
                  <span>Agni</span>
                  <span className="rounded-full bg-orange-500/20 px-1.5 py-0.5 text-[9px] font-medium capitalize text-orange-200">
                    {expression}
                  </span>
                </div>
                <div className="text-[10px] text-[#9aa0a6]">
                  Fire-Cat Companion
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => triggerDance(4200)}
                title={strings.agniDanceLabel}
                className="inline-flex items-center gap-1 rounded-full border border-orange-400/35 bg-orange-500/15 px-2.5 py-1 text-[10px] font-medium text-orange-200 transition hover:bg-orange-500/25"
              >
                <Music className="h-3 w-3" />
                <span>{strings.agniDanceLabel}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setMessages([
                    {
                      id: `welcome-${Date.now()}`,
                      role: 'assistant',
                      content: strings.agniGreeting,
                      timestamp: new Date().toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                      }),
                    },
                  ])
                }
                aria-label="Clear chat"
                className="rounded-full p-1 text-[#9aa0a6] hover:bg-[#282a2c] hover:text-[#e3e3e3]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Close Agni chat"
                className="rounded-full p-1 text-[#9aa0a6] hover:bg-[#282a2c] hover:text-[#e3e3e3]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-3 py-3">
            {messages.map((msg) => {
              const isUser = msg.role === 'user'
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                      isUser
                        ? 'rounded-br-sm bg-[#8ab4f8] text-[#131314]'
                        : 'rounded-bl-sm border border-[#3c4043]/80 bg-[#282a2c] text-[#e3e3e3]'
                    }`}
                  >
                    {msg.content}
                  </div>
                  <span className="mt-0.5 px-1 text-[9px] text-[#80868b]">
                    {msg.timestamp}
                    {msg.source === 'gemini' ? ' • Gemini' : ''}
                  </span>
                </div>
              )
            })}
            {sending && (
              <div className="flex items-center gap-2 text-xs text-[#9aa0a6]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-orange-300" />
                <span>Agni is thinking…</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-[#3c4043]/80 bg-[#131314] p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={strings.agniPlaceholder}
              className="min-w-0 flex-1 rounded-full border border-[#3c4043] bg-[#1e1f20] px-3 py-1.5 text-xs text-[#e3e3e3] placeholder-[#6b7075] outline-none focus:border-orange-400"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-orange-500 to-amber-300 text-[#131314] transition hover:brightness-110 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Hover mini Dance button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          triggerDance(4200)
        }}
        title={strings.agniDanceLabel}
        aria-label={strings.agniDanceLabel}
        className="absolute -left-2 bottom-1 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-orange-400/50 bg-[#1e1f20]/95 text-amber-300 shadow-lg transition hover:scale-110 hover:bg-orange-500/20"
      >
        <Music className="h-3.5 w-3.5" />
      </button>

      {/* Draggable Agni Avatar */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Open Agni AI assistant"
        title="Click to chat • Drag to move"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setChatOpen((prev) => !prev)
          }
        }}
        className="flex h-full w-full cursor-grab items-center justify-center active:cursor-grabbing"
      >
        <AgniSvg expression={expression} dancing={dancing} size={WIDGET_SIZE} />
      </div>
    </div>
  )
}
