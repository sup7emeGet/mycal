import { formatTime12h } from './dates'
import type { AgniExpression, LanguageCode } from '../types/mycal'

export interface AgniContext {
  date: string
  time: string
  hour: number
  events: {
    title: string
    start_time: string
    end_time: string
    event_type: string
    category: string
  }[]
  upcomingEvents: {
    title: string
    date: string
    start_time: string
  }[]
  pendingTasks: string[]
  completedTasks: string[]
  mood: string | null
  daySummary: string | null
  hasNightReflection: boolean
}

export interface LocalReply {
  text: string
  expression: AgniExpression
  dance?: boolean
}

export function generateLocalAgniReply(
  userMessage: string,
  language: LanguageCode,
  ctx: AgniContext,
): LocalReply {
  const q = userMessage.toLowerCase().trim()
  const pendingCount = ctx.pendingTasks.length
  const doneCount = ctx.completedTasks.length
  const eventCount = ctx.events.length
  const nextEvent = ctx.events[0]

  // Dance request
  if (/(dance|naach|nach|party|vibe|music|song|bailar|ダンス)/.test(q)) {
    const danceReplies: Record<LanguageCode, string> = {
      hinglish: 'Yayyy! Beats drop karo, Agni ka fire-dance shuru! 🎵🔥',
      hi: 'वाह! चलो संगीत चलाओ, अग्नि का डांस शुरू! 🎵🔥',
      en: 'Paw-ty time! Cue the beats — watch these flame moves! 🎵🔥',
      pa: 'ਬੱਲੇ ਬੱਲੇ! ਅਗਨੀ ਦਾ ਫਾਇਰ ਡਾਂਸ ਸ਼ੁਰੂ! 🎵🔥',
      bn: 'দারুণ! চলো মিউজিক চালাও, অগ্নির ডান্স শুরু! 🎵🔥',
      mr: 'मस्त! म्युझिक लावा, अग्नीचा डान्स सुरू! 🎵🔥',
      ta: 'செம! இசையை போடுங்க, அக்னி நடனம் ஆரம்பம்! 🎵🔥',
      ja: 'やったー！ミュージックスタート、アグニの炎ダンスだよ！🎵🔥',
      es: '¡A bailar! ¡Sube la música que empieza el baile de fuego! 🎵🔥',
    }
    return { text: danceReplies[language], expression: 'hyped', dance: true }
  }

  // Asking about tasks
  if (/(task|todo|kaam|work|pending|done|list|tarea|タスク|कार्य|काम|কাজ|ਕੰਮ|பணி)/.test(q)) {
    if (pendingCount === 0 && doneCount === 0) {
      return {
        expression: 'chill',
        text:
          language === 'hinglish'
            ? 'Aaj abhi koi task add nahi hai! Chaho toh Date Drawer se ek quick task daal lo ✨'
            : language === 'hi'
              ? 'आज अभी कोई कार्य नहीं जोड़ा गया है। डेट ड्रॉअर से एक नया कार्य जोड़ सकते हैं! ✨'
              : language === 'es'
                ? 'Aún no tienes tareas para hoy. ¡Añade una desde el panel del día! ✨'
                : language === 'ja'
                  ? '今日のタスクはまだ登録されていません。日別のパネルから追加できますよ！✨'
                  : 'No tasks added for today yet! Open any date drawer to drop one in. ✨',
      }
    }
    if (pendingCount === 0) {
      return {
        expression: 'proud',
        text:
          language === 'hinglish'
            ? `Boom! Saare ${doneCount} tasks complete hain aaj! Agni ko tum pe proud hai 🏆`
            : language === 'hi'
              ? `शानदार! आज के सभी ${doneCount} कार्य पूरे हो चुके हैं! 🏆`
              : language === 'es'
                ? `¡Boom! Completaste las ${doneCount} tareas de hoy. ¡Qué orgullo! 🏆`
                : language === 'ja'
                  ? `すごい！今日のタスク（${doneCount}件）は全部完了だよ！🏆`
                  : `All ${doneCount} tasks for today are checked off! Super proud of you 🏆`,
      }
    }
    const sample = ctx.pendingTasks.slice(0, 3).join(', ')
    return {
      expression: 'curious',
      text:
        language === 'hinglish'
          ? `Aaj ${pendingCount} task pending hain (${doneCount} done). Top list: ${sample}. Ek pehle niptayein? 🔥`
          : language === 'hi'
            ? `आज ${pendingCount} कार्य बाकी हैं (${doneCount} पूरे): ${sample}। पहले कौन-सा पूरा करें? 🔥`
            : language === 'es'
              ? `Tienes ${pendingCount} tarea(s) pendiente(s) (${doneCount} lista(s)): ${sample}. ¿Cuál atacamos primero? 🔥`
              : language === 'ja'
                ? `残りのタスクは${pendingCount}件（完了${doneCount}件）：${sample}。どれから片付ける？🔥`
                : `You have ${pendingCount} pending task${pendingCount === 1 ? '' : 's'} (${doneCount} done): ${sample}. Want to tackle the first one? 🔥`,
    }
  }

  // Asking about events / schedule / calendar
  if (/(event|schedule|plan|meeting|deadline|reminder|calendar|aaj|today|agenda|予定|evento)/.test(q)) {
    if (eventCount === 0) {
      const up = ctx.upcomingEvents[0]
      const upHint = up ? ` Next up: "${up.title}" on ${up.date} at ${formatTime12h(up.start_time)}.` : ''
      return {
        expression: 'chill',
        text:
          language === 'hinglish'
            ? `Aaj koi event scheduled nahi hai — free & focused din!${up ? ` Agla event: "${up.title}" (${up.date}, ${formatTime12h(up.start_time)}).` : ''}`
            : language === 'hi'
              ? `आज कोई इवेंट नहीं है।${up ? ` अगला इवेंट: "${up.title}" (${up.date}, ${formatTime12h(up.start_time)})।` : ''}`
              : language === 'es'
                ? `Hoy tienes el calendario despejado.${up ? ` Próximo: "${up.title}" (${up.date}, ${formatTime12h(up.start_time)}).` : ''}`
                : language === 'ja'
                  ? `今日の予定はありません。${up ? `次は「${up.title}」（${up.date} ${formatTime12h(up.start_time)}）だよ。` : ''}`
                  : `Your calendar is clear today!${upHint}`,
      }
    }
    const listText = ctx.events
      .slice(0, 3)
      .map((e) => `"${e.title}" (${formatTime12h(e.start_time)})`)
      .join(', ')
    return {
      expression: 'happy',
      text:
        language === 'hinglish'
          ? `Aaj ${eventCount} event(s) hain: ${listText}. Sab smoothly ho jayega! 🔥`
          : language === 'hi'
            ? `आज ${eventCount} इवेंट हैं: ${listText}। शुभकामनाएँ! 🔥`
            : language === 'es'
              ? `Hoy tienes ${eventCount} evento(s): ${listText}. ¡Tú puedes! 🔥`
              : language === 'ja'
                ? `今日は${eventCount}件の予定があるよ：${listText}。🔥`
                : `You have ${eventCount} event${eventCount === 1 ? '' : 's'} today: ${listText}. 🔥`,
    }
  }

  // Night check-in / sleep / tired
  if (/(night|sleep|tired|neend|raat|thak|check-in|checkin|noche|夜|眠)/.test(q)) {
    return {
      expression: 'sleepy',
      text:
        language === 'hinglish'
          ? ctx.hasNightReflection
            ? 'Aaj ka night check-in already save hai! Ab araam se so jao, shubh ratri 🌙'
            : 'Neend aa rahi hai? Upar "Night Check-in" button daba ke aaj ka reflection save kar lo! 🌙'
          : language === 'hi'
            ? ctx.hasNightReflection
              ? 'आज का रात्रि चेक-इन सहेजा जा चुका है। शुभ रात्रि! 🌙'
              : 'ऊपर "रात्रि चेक-इन" बटन दबाकर आज का दिन रिकॉर्ड कर लें! 🌙'
            : language === 'es'
              ? ctx.hasNightReflection
                ? '¡Tu check-in nocturno ya está guardado! Descansa bien 🌙'
                : 'Pulsa el botón "Check-in Nocturno" arriba para cerrar el día 🌙'
              : language === 'ja'
                ? ctx.hasNightReflection
                  ? '今日のナイトチェックインは保存済みだよ！ゆっくり休んでね 🌙'
                  : '上の「ナイトチェックイン」ボタンから今日の振り返りを残そう！🌙'
                : ctx.hasNightReflection
                  ? 'Tonight’s check-in is already saved! Rest well 🌙'
                  : 'Tap "Night Check-in" in the top bar to log your reflection before bed 🌙',
    }
  }

  // Greeting
  if (/(hi|hello|hey|namaste|meow|sup|yo|hola|こんにちは)/.test(q)) {
    return {
      expression: 'happy',
      text:
        language === 'hinglish'
          ? `Meow! Hey! Aaj ${eventCount} event aur ${pendingCount} pending task hain. Kya plan banayein? 🔥`
          : language === 'hi'
            ? `म्याऊ! आज ${eventCount} इवेंट और ${pendingCount} बाकी कार्य हैं। कैसे मदद करूँ? 🔥`
            : language === 'es'
              ? `¡Miau! Hoy tienes ${eventCount} evento(s) y ${pendingCount} tarea(s) pendiente(s). ¿En qué te ayudo? 🔥`
              : language === 'ja'
                ? `にゃー！今日は予定${eventCount}件・残りタスク${pendingCount}件だよ。何からお手伝いしよう？🔥`
                : `Meow! Today you have ${eventCount} event${eventCount === 1 ? '' : 's'} and ${pendingCount} pending task${pendingCount === 1 ? '' : 's'}. What’s on your mind? 🔥`,
    }
  }

  // Default smart contextual reply
  if (ctx.hour >= 22 && !ctx.hasNightReflection) {
    return {
      expression: 'love',
      text:
        language === 'hinglish'
          ? '10 PM+ ho gaye! Pehle Night Check-in karke aaj ka din wrap up karein? Main yahin hoon 🌙🔥'
          : language === 'hi'
            ? 'रात के 10 बज चुके हैं! आज का रात्रि चेक-इन कर लें? मैं यहीं हूँ 🌙🔥'
            : language === 'es'
              ? 'Ya pasaron las 10 PM. ¿Cerramos el día con tu check-in nocturno? 🌙🔥'
              : language === 'ja'
                ? '22時を過ぎたよ！今日のナイトチェックインをしておこう 🌙🔥'
                : 'It’s past 10 PM — want to wrap up today with your Night Check-in? 🌙🔥',
    }
  }

  return {
    expression: nextEvent ? 'curious' : 'love',
    text:
      language === 'hinglish'
        ? `Main sun raha hoon! Abhi ${eventCount} event aur ${pendingCount} pending task track ho rahe hain${nextEvent ? ` (next: "${nextEvent.title}" at ${formatTime12h(nextEvent.start_time)})` : ''}. Pucho "tasks", "schedule", ya bolo "dance"! 🔥`
        : language === 'hi'
          ? `मैं सुन रहा हूँ! आज ${eventCount} इवेंट और ${pendingCount} बाकी कार्य हैं। "tasks", "schedule" या "dance" पूछ सकते हैं! 🔥`
          : language === 'es'
            ? `¡Te escucho! Hoy llevas ${eventCount} evento(s) y ${pendingCount} tarea(s) pendiente(s). Pregúntame por tus "tareas", "agenda" o dime "¡baila!" 🔥`
            : language === 'ja'
              ? `聞いてるよ！今は予定${eventCount}件・残りタスク${pendingCount}件だよ。「タスク」「予定」「ダンス」って聞いてみてね！🔥`
              : `Got you! I’m tracking ${eventCount} event${eventCount === 1 ? '' : 's'} and ${pendingCount} pending task${pendingCount === 1 ? '' : 's'} today${nextEvent ? ` (next: "${nextEvent.title}" at ${formatTime12h(nextEvent.start_time)})` : ''}. Try asking about "tasks", "schedule", or tell me to "dance"! 🔥`,
  }
}
