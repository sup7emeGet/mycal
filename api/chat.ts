interface VercelReq {
  method?: string
  body?: unknown
}

interface VercelRes {
  status: (code: number) => VercelRes
  json: (data: unknown) => void
  setHeader: (name: string, value: string) => void
}

interface ChatContextPayload {
  date?: string
  time?: string
  events?: { title: string; start_time: string; end_time: string; event_type?: string; category?: string }[]
  upcomingEvents?: { title: string; date: string; start_time: string }[]
  pendingTasks?: string[]
  completedTasks?: string[]
  mood?: string | null
  daySummary?: string | null
  hasNightReflection?: boolean
}

interface ChatRequestBody {
  message?: string
  language?: string
  history?: { role: 'user' | 'assistant'; content: string }[]
  context?: ChatContextPayload
}

const LANGUAGE_LABELS: Record<string, string> = {
  hinglish: 'Hinglish (natural Hindi written in Latin script, warm and friendly)',
  hi: 'Hindi (Devanagari script)',
  en: 'English',
  pa: 'Punjabi (Gurmukhi script)',
  bn: 'Bengali (Bengali script)',
  mr: 'Marathi (Devanagari script)',
  ta: 'Tamil (Tamil script)',
  ja: 'Japanese',
  es: 'Spanish',
}

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Content-Type', 'application/json')

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    res.status(503).json({ error: 'GEMINI_API_KEY is not configured' })
    return
  }

  try {
    const rawBody =
      typeof req.body === 'string' ? JSON.parse(req.body) : (req.body ?? {})
    const body = rawBody as ChatRequestBody
    const message = (body.message ?? '').trim()

    if (!message) {
      res.status(400).json({ error: 'Message is required' })
      return
    }

    const langKey = body.language ?? 'hinglish'
    const langInstruction = LANGUAGE_LABELS[langKey] ?? LANGUAGE_LABELS.hinglish
    const ctx = body.context ?? {}

    const eventsText =
      ctx.events && ctx.events.length > 0
        ? ctx.events
            .map((e) => `- ${e.start_time}–${e.end_time}: ${e.title} (${e.event_type ?? 'event'}, ${e.category ?? 'General'})`)
            .join('\n')
        : 'None scheduled today.'

    const upcomingText =
      ctx.upcomingEvents && ctx.upcomingEvents.length > 0
        ? ctx.upcomingEvents
            .map((e) => `- ${e.date} ${e.start_time}: ${e.title}`)
            .join('\n')
        : 'None.'

    const pendingText =
      ctx.pendingTasks && ctx.pendingTasks.length > 0
        ? ctx.pendingTasks.map((t) => `- [ ] ${t}`).join('\n')
        : 'None.'

    const completedText =
      ctx.completedTasks && ctx.completedTasks.length > 0
        ? ctx.completedTasks.map((t) => `- [x] ${t}`).join('\n')
        : 'None.'

    const systemInstruction = [
      'You are Agni, a cute, witty, supportive animated fire-cat AI companion living inside the user’s personal MyCal Calendar & Daily Notes app.',
      `Always reply in ${langInstruction}.`,
      'Keep replies concise (2–4 short sentences), warm, actionable, and lightly playful (occasional 🔥, 🐾, or 🌙 emoji, never spammy).',
      'Use the user’s live calendar context accurately—never invent fake events or tasks.',
      '',
      `Today: ${ctx.date ?? 'unknown'} | Current local time: ${ctx.time ?? 'unknown'}`,
      `Mood today: ${ctx.mood ?? 'not set'} | Summary: ${ctx.daySummary ?? 'empty'} | Night Check-in done: ${ctx.hasNightReflection ? 'Yes' : 'No'}`,
      '',
      "Today's Events:",
      eventsText,
      '',
      'Pending Tasks:',
      pendingText,
      '',
      'Completed Tasks:',
      completedText,
      '',
      'Upcoming Events (next few days):',
      upcomingText,
    ].join('\n')

    const contents = [
      ...(body.history ?? []).slice(-8).map((item) => ({
        role: item.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: item.content }],
      })),
      {
        role: 'user',
        parts: [{ text: message }],
      },
    ]

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`
    const response = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemInstruction }],
        },
        contents,
        generationConfig: {
          temperature: 0.75,
          maxOutputTokens: 320,
        },
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      res.status(502).json({ error: 'Gemini API request failed', detail: errText.slice(0, 200) })
      return
    }

    const data = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[]
    }
    const reply =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('')
        .trim() ?? ''

    if (!reply) {
      res.status(502).json({ error: 'Empty response from Gemini' })
      return
    }

    res.status(200).json({ reply, model: 'gemini-3.5-flash-lite' })
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Unexpected server error',
    })
  }
}
